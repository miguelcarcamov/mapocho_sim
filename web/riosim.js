/* riosim.js — mismo algoritmo que riosim/red.py y riosim/quimica.py.
 * tests/test_js.py corre ambos con el mismo modelo y compara los resultados.
 * Funciona en el navegador (window.riosim) y en Node (require).
 */
(function (raiz) {
  "use strict";
  const ESPECIES = ["alk", "dic", "mn", "cu", "so4", "so4d"];   // so4d: el SO₄ que trajo la descarga
  const NS = ESPECIES.length;
  const GEOM = { aW: 4.5, bW: 0.5, ah: 0.3, bh: 0.35 };

  // ---------- química de carbonatos (Plummer & Busenberg 1982; Kw Harned & Owen)
  function constantes(Tc) {
    const T = Tc + 273.15, l10 = Math.log10;
    const logK1 = -356.3094 - 0.06091964 * T + 21834.37 / T + 126.8339 * l10(T) - 1684915 / (T * T);
    const logK2 = -107.8871 - 0.03252849 * T + 5151.79 / T + 38.92561 * l10(T) - 563713.9 / (T * T);
    const logKw = -4470.99 / T + 6.0875 - 0.01706 * T;
    return [10 ** logK1, 10 ** logK2, 10 ** logKw];
  }
  function alcalinidad(h, dic, K1, K2, Kw) {
    return dic * (h * K1 + 2 * K1 * K2) / (h * h + h * K1 + K1 * K2) + Kw / h - h;
  }
  function phDesdeAlkDic(alkMeq, dicMmol, Tc = 15, iters = 60) {
    const [K1, K2, Kw] = constantes(Tc), alk = alkMeq * 1e-3, dic = dicMmol * 1e-3;
    let lo = 0, hi = 14;
    for (let i = 0; i < iters; i++) {
      const mid = 0.5 * (lo + hi);
      if (alcalinidad(10 ** -mid, dic, K1, K2, Kw) - alk < 0) lo = mid; else hi = mid;
    }
    return 0.5 * (lo + hi);
  }
  function dicDesdePhAlk(ph, alkMeq, Tc = 15) {
    const [K1, K2, Kw] = constantes(Tc), h = 10 ** -ph, alk = alkMeq * 1e-3;
    const frac = (h * K1 + 2 * K1 * K2) / (h * h + h * K1 + K1 * K2);
    return (alk - Kw / h + h) / frac * 1e3;
  }

  // ---------- acidez mineral (igual que alk_mineral y ph_mineral en riosim/quimica.py, #31)
  const METALES = {
    al: [26.982, 3, [-5.00, -10.1, -16.9, -22.7], 10.8],
    fe: [55.845, 3, [-2.19, -5.67, -12.56, -21.6], 4.891],
    cu: [63.546, 2, [-8.0, -13.68, -26.9, -39.6], 8.674],
  };
  const LOG_K_HSO4 = 1.988, M_SO4 = 96.06;
  const gamma = (z, I) => { const r = Math.sqrt(I); return 10 ** (-0.51 * z * z * (r / (1 + r) - 0.3 * I)); };
  const fuerzaIonica = so4 => Math.min(0.002 + 4 * so4 / M_SO4 * 1e-3, 0.5);
  function ohUnidos(h, total, metal, I) {
    const [, z, logb, logks] = METALES[metal], gz = gamma(z, I);
    let suma = 1, oh = 0;
    logb.forEach((lb, j) => { const b = 10 ** lb * gz / (gamma(z - j - 1, I) * h ** (j + 1)); suma += b; oh += (j + 1) * b; });
    const libre = Math.min(total / suma, 10 ** logks * h ** z / gz);
    return libre * oh + z * Math.max(total - libre * suma, 0);
  }
  function alkMineral(h, dic, cu, so4, al, fe, Tc) {
    const [K1, K2, Kw] = constantes(Tc), I = fuerzaIonica(so4), g1 = gamma(1, I), g2 = gamma(2, I);
    const co2 = dic / (1 + K1 / (h * g1) + K1 * K2 / (h * h * g2));
    let a = co2 * (K1 / (h * g1) + 2 * K1 * K2 / (h * h * g2)) + Kw / (h * g1) - h / g1;
    const r = 10 ** LOG_K_HSO4 * g2 * h / g1;
    a -= so4 / M_SO4 * 1e-3 * r / (1 + r);
    for (const [met, c] of [['al', al], ['fe', fe], ['cu', cu]]) if (c > 0) a += ohUnidos(h, c / METALES[met][0] * 1e-3, met, I);
    return a;
  }
  // Alk* [meq/L] de un agua con pH medido (DIC en mmol/L; metales y SO₄ en mg/L)
  const alkMineralMeq = (ph, dicMmol, cu = 0, so4 = 0, al = 0, fe = 0, Tc = 15) =>
    alkMineral(10 ** -ph, dicMmol * 1e-3, cu, so4, al, fe, Tc) * 1e3;
  function phMineral(alkMeq, dicMmol, cu = 0, so4 = 0, al = 0, fe = 0, Tc = 15, iters = 60) {
    const alk = alkMeq * 1e-3, dic = dicMmol * 1e-3;
    let lo = 0, hi = 14;
    for (let i = 0; i < iters; i++) {
      const mid = 0.5 * (lo + hi);
      if (alkMineral(10 ** -mid, dic, cu, so4, al, fe, Tc) - alk < 0) lo = mid; else hi = mid;
    }
    return 0.5 * (lo + hi);
  }
  // pH de un estado [alk, dic, mn, cu, so4, so4d] del modelo m: con m.quimica (razones Al y Fe a SO₄ de la
  // descarga), con acidez mineral; sin ella, solo carbonatos. Igual que Evento.ph.
  function phEstado(m, alk, dic, cu, so4, so4d) {
    const q = m.quimica;
    return q ? phMineral(alk, dic, cu, so4, q.al * so4d, q.fe * so4d, m.temperatura_c) : phDesdeAlkDic(alk, dic, m.temperatura_c);
  }

  // ---------- red
  const vanLeer = r => (r + Math.abs(r)) / (1 + Math.abs(r));
  const comp = c => ESPECIES.map(s => (c && c[s] != null ? c[s] : 0));

  // Igual que serie_descarga en riosim/red.py
  function serieDescarga(d) {
    const s = (d.serie ? d.serie.slice() : [{ inicio_h: d.inicio_h, fin_h: d.inicio_h + d.duracion_h, Q: d.Q, comp: d.comp }])
      .sort((a, b) => a.inicio_h - b.inicio_h);
    for (let i = 1; i < s.length; i++) if (s[i].inicio_h < s[i - 1].fin_h - 1e-9) throw new Error(`la serie de descarga se traslapa en t = ${s[i].inicio_h} h`);
    const qHid = d.Q_hid != null ? d.Q_hid : Math.max(d.Q || 0, ...s.map(x => x.Q));
    if (s.some(x => x.Q > qHid + 1e-12)) throw new Error("Q_hid debe ser mayor o igual que todos los caudales de la serie");
    const f = d.factor != null ? d.factor : 1;
    // Q_hid escalonado (opcional): [[desde_h, Q_hid], ...]; cada régimen usa el vigente a su inicio
    const qHidT = (d.Q_hid_t || []).map(([h, q]) => [+h, q * f]);
    return { s: s.map(x => ({ t0: x.inicio_h, t1: x.fin_h, Q: x.Q * f, c: comp(x.comp) })), qHid: qHid * f, qHidT };
  }

  function preparar(m) {
    const llegan = {};
    for (const n in m.nodos) llegan[n] = [];
    const sale = {};
    for (const t of m.tramos) {
      if (!(t.de in m.nodos) || !(t.a in m.nodos)) throw new Error(`tramo ${t.id}: nodo inexistente`);
      if (sale[t.de]) throw new Error(`el nodo ${t.de} tiene dos tramos de salida`);
      sale[t.de] = t; llegan[t.a].push(t);
    }
    const hecho = new Set(), orden = [], pend = m.tramos.slice();
    while (pend.length) {
      const listos = pend.filter(t => llegan[t.de].every(u => hecho.has(u.id)));
      if (!listos.length) throw new Error("la red tiene un ciclo");
      for (const t of listos) { orden.push(t); hecho.add(t.id); pend.splice(pend.indexOf(t), 1); }
    }
    const g = Object.assign({}, GEOM, m.geom || {}), ap = m.aportes || {}, d = m.descarga;
    const sd = d ? serieDescarga(d) : null, fK = g.fK != null ? g.fK : 1;
    // regímenes de caudal: un aporte con Q_t ([[desde_h, Q], ...]) cambia de caudal en el tiempo;
    // la hidráulica se recalcula en cada cambio y las concentraciones se conservan (cuasi permanente)
    const cortes = [...new Set(Object.values(ap).flatMap(a => (a.Q_t || []).map(x => +x[0]))
      .concat(sd ? sd.qHidT.map(x => x[0]) : [], m.tramos.map(t => +t.f_vel_desde || 0)).filter(x => x > 0))].sort((a, b) => a - b);
    const regIni = [0, ...cortes], regQ = regIni.map(t0 => {
      const q = {};
      for (const n in ap) { q[n] = ap[n].Q; for (const [d_h, qq] of ap[n].Q_t || []) if (+d_h <= t0) q[n] = qq; }
      return q;
    });
    const regQh = regIni.map(t0 => { let q = sd ? sd.qHid : 0; if (sd) for (const [h, qq] of sd.qHidT) if (h <= t0) q = qq; return q; });
    const regH = regQ.map((q, i) => hidraulica(q, regQh[i], regIni[i]));
    return { llegan, orden, h: regH[0], apQ: regQ[0], qh: regQh[0], regIni, regQ, regQh, regH, sd };

    function hidraulica(apQ, qh, t0) {
    const h = {};
    for (const t of orden) {
      let Q = llegan[t.de].reduce((s, u) => s + h[u.id].Q, 0) + (t.de in apQ ? apQ[t.de] : 0);
      if (d && d.nodo === t.de) Q += qh;
      if (!(Q > 0)) throw new Error(`tramo ${t.id}: caudal nulo`);
      const L = t.largo_m, nx = Math.max(4, Math.round(L / (m.dx || 200))), dx = L / nx;
      const S = t.pendiente;
      const W = g.aW * Q ** g.bW, hh = g.ah * Q ** g.bh, A = W * hh, U = Q / A;
      const K = fK * 0.011 * U * U * W * W / (hh * Math.sqrt(9.81 * hh * S));
      const fv = t.f_vel != null && t0 >= (t.f_vel_desde || 0) ? t.f_vel : 1;   // después de K: la dispersión la ajusta fK
      h[t.id] = { Q, L, nx, dx, S, W, h: hh / fv, A: A / fv, U: U * fv, K };
    }
    return h;
    }
  }

  function entrada(m, R, t, c, seg, F, Fd, fondo = false) {
    const n = t.de, ap = (m.aportes || {})[n], d = m.descarga;
    F.fill(0); Fd.fill(0);
    let Qm = 0;
    for (const u of R.llegan[n]) {
      const Qu = R.h[u.id].Q, cu = c[u.id], nxu = R.h[u.id].nx;
      for (let s = 0; s < NS; s++) F[s] += Qu * cu[s * nxu + nxu - 1];
      Qm += Qu;
    }
    if (ap) {     // fondo: un aporte `carga` diluye con la mezcla y no agrega masa (la pérdida actúa sobre su carga)
      const q = R.apQ[n];
      if (fondo && ap.carga) { for (let s = 0; s < NS; s++) F[s] += Qm > 0 ? q * F[s] / Qm : 0; }
      else { const ca = comp(ap.comp); for (let s = 0; s < NS; s++) F[s] += q * ca[s]; }
      Qm += q;
    }
    if (d && d.nodo === n) {
      const mezcla = F.map(v => (Qm > 0 ? v / Qm : 0)), qh = R.qh;
      if (seg >= 0) { const x = R.sd.s[seg]; for (let s = 0; s < NS; s++) Fd[s] = x.Q * x.c[s] + (qh - x.Q) * mezcla[s]; }
      else for (let s = 0; s < NS; s++) Fd[s] = qh * mezcla[s];
    }
    for (let s = 0; s < NS; s++) F[s] += Fd[s];
  }

  /* Devuelve {t_h: [...], c: {tramo: Float64Array(nt*NS*nx)}, h, dt}.
   * c[tramo][(k*NS + s)*nx + i] = concentración de la especie s en la celda i al tiempo k. */
  function simular(m) {
    const R = preparar(m), cfl = m.cfl || 0.8;
    const dtOut = (m.salida_min || 10) * 60, nOut = Math.round(m.horas * 3600 / dtOut);
    let dt = Infinity;
    for (const H of R.regH) for (const id in H) { const h = H[id]; dt = Math.min(dt, cfl / (h.U / h.dx + 2 * h.K / (h.dx * h.dx))); }
    const nSub = Math.max(1, Math.ceil(dtOut / dt)); dt = dtOut / nSub;
    const F = new Array(NS).fill(0), Fd = new Array(NS).fill(0);

    const regimen = i => { R.h = R.regH[i]; R.apQ = R.regQ[i]; R.qh = R.regQh[i]; };
    // fondo (régimen permanente sin descarga) de cada régimen: la pérdida de primer orden actúa sobre el exceso
    const fondos = R.regIni.map((_, i) => {
      regimen(i);
      const f = {};
      for (const t of R.orden) {
        entrada(m, R, t, f, -1, F, Fd, true);
        const h = R.h[t.id], a = new Float64Array(NS * h.nx), kf = t.decaimiento_fondo || {};
        for (let s = 0; s < NS; s++) {
          a.fill(F[s] / h.Q, s * h.nx, (s + 1) * h.nx);
          // el fondo mismo se pierde a lo largo del tramo (#84): c(x) = c_entrada·exp(−k·x/U), como en riosim/red.py
          const k = (kf[ESPECIES[s]] || 0) / 3600;
          if (k > 0) for (let i = 0; i < h.nx; i++) a[s * h.nx + i] *= Math.exp(-k * (i + 0.5) * h.dx / h.U);
        }
        f[t.id] = a;
      }
      return f;
    });
    regimen(0);
    let reg = 0, fondo = fondos[0], c = {};
    for (const id in fondo) c[id] = Float64Array.from(fondo[id]);
    const salida = {};
    for (const t of R.orden) { const h = R.h[t.id]; salida[t.id] = new Float64Array((nOut + 1) * NS * h.nx); salida[t.id].set(c[t.id], 0); }

    // decaimiento general; un tramo puede traer el suyo, que reemplaza al general en las especies que define (#9),
    // igual que en riosim/red.py
    const dec = m.decaimiento || {}, decae = {};
    for (const t of R.orden) { const dt_ = t.decaimiento || {}; decae[t.id] = ESPECIES.map(s => Math.exp(-((s in dt_ ? dt_[s] : dec[s]) || 0) / 3600 * dt)); }
    // sumidero del fondo (#84): −k_f·c_fondo, que mantiene el fondo que decae a lo largo del tramo
    const kfondo = {};
    for (const t of R.orden) { const kf = t.decaimiento_fondo || {}; kfondo[t.id] = ESPECIES.map(s => (kf[s] || 0) / 3600); }
    const segmento = th => { if (R.sd) for (let i = 0; i < R.sd.s.length; i++) if (R.sd.s[i].t0 <= th && th < R.sd.s[i].t1) return i; return -1; };
    const buf = {};
    for (const t of R.orden) {
      const nx = R.h[t.id].nx;
      buf[t.id] = { g: new Float64Array(nx + 4), fl: new Float64Array(nx + 1), nuevo: new Float64Array(NS * nx) };
    }
    for (let k = 0; k < nOut * nSub; k++) {
      const seg = segmento(k * dt / 3600);
      while (reg + 1 < R.regIni.length && k * dt / 3600 >= R.regIni[reg + 1]) { reg += 1; regimen(reg); fondo = fondos[reg]; }
      for (const t of R.orden) {
        const h = R.h[t.id], nx = h.nx, cc = c[t.id], b = buf[t.id], g = b.g, fl = b.fl;
        entrada(m, R, t, c, seg, F, Fd);
        const nu = 0.5 * (1 - h.U * dt / h.dx);
        for (let s = 0; s < NS; s++) {
          const o = s * nx, cg = F[s] / h.Q;
          g[0] = cg; g[1] = cg;
          for (let i = 0; i < nx; i++) g[i + 2] = cc[o + i];
          g[nx + 2] = cc[o + nx - 1]; g[nx + 3] = cc[o + nx - 1];
          for (let j = 0; j <= nx; j++) {          // cara j: entre g[j+1] y g[j+2]
            const dj = g[j + 2] - g[j + 1], djm = g[j + 1] - g[j];
            const r = Math.abs(dj) <= 1e-15 ? 0 : djm / dj;
            const cara = g[j + 1] + nu * vanLeer(r) * dj;
            fl[j] = h.U * cara - h.K * dj / h.dx;
          }
          fl[0] = F[s] / h.A;                        // entrada exacta (unión conservativa)
          const f0 = fondo[t.id], ds = decae[t.id][s], kf = kfondo[t.id][s];
          for (let i = 0; i < nx; i++) {
            const v = cc[o + i] - dt / h.dx * (fl[i + 1] - fl[i]);
            b.nuevo[o + i] = (ds === 1 ? v : f0[o + i] + (v - f0[o + i]) * ds) - (kf > 0 ? dt * kf * f0[o + i] : 0);
          }
        }
      }
      for (const t of R.orden) { const tmp = c[t.id]; c[t.id] = buf[t.id].nuevo; buf[t.id].nuevo = tmp; }
      if ((k + 1) % nSub === 0) {
        const ko = (k + 1) / nSub;
        for (const t of R.orden) salida[t.id].set(c[t.id], ko * NS * R.h[t.id].nx);
      }
    }
    const t_h = Array.from({ length: nOut + 1 }, (_, i) => i * dtOut / 3600);
    // caudal de un tramo en el instante t (h): el del régimen vigente. `h` es solo el último régimen.
    const caudal = (id, t) => { let i = 0; while (i + 1 < R.regIni.length && t + 1e-9 >= R.regIni[i + 1]) i++; return R.regH[i][id].Q; };
    return { t_h, c: salida, h: R.h, dt, orden: R.orden.map(t => t.id), caudal };
  }

  // El mismo río, con los mismos caudales, sin la masa que trajo la descarga (igual que modelo_sin_descarga en
  // scripts/calibrar.py). El fondo cambia con el caudal, así que el exceso se mide contra esta corrida.
  function sinDescarga(m) {
    if (!m.descarga) return m;
    const d = Object.assign({}, m.descarga, { serie: serieDescarga(m.descarga).s.map(x => ({ inicio_h: x.t0, fin_h: x.t1, Q: 0, comp: {} })) });
    if (d.Q_hid == null) d.Q_hid = serieDescarga(m.descarga).qHid / (m.descarga.factor != null ? m.descarga.factor : 1);
    return Object.assign({}, m, { descarga: d });
  }

  // Igual que comp_descarga en riosim/red.py
  function compDescarga(ph, mn = 0, cu = 0, so4 = 0, acidezExtra = 0, alk = null) {
    const a = alk == null ? -(10 ** -ph) * 1e3 : alk;
    return { alk: a - acidezExtra, dic: 0, mn, cu, so4, so4d: so4 };
  }

  const api = { ESPECIES, simular, sinDescarga, serieDescarga, phDesdeAlkDic, dicDesdePhAlk, constantes, compDescarga, alkMineralMeq, phMineral, phEstado };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else raiz.riosim = api;
})(typeof window !== "undefined" ? window : globalThis);
