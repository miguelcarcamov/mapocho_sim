#!/usr/bin/env bash
# Cadena de E10 (#173): E9 (#170) con el caudal natural del San Francisco variable en el tiempo. Sigue la serie DGA
# diaria menos la descarga informada (Evento.caudal_sf_diario) × escala_Q_SF, en vez del Q_SF constante. Todo lo
# demás como E9: residual post-cese (#166), tolerancia de hora ±2 h (#167), sin residual_m05–m17, escape de CO₂ aguas
# abajo en equilibrio (fijos.k_co2_abajo). 17 parámetros libres. Se compara con E9 en días fuera
# (scripts/comparar_calibraciones.py, #172), no por log Z.
#
#   bash scripts/cadena_e10.sh p2      # P2: nautilus, experimento E10_qsf_variable (horas; E5 tardó 106.214 s)
#   ... P3: promover E10 a data/calibracion.json (decisión de quien mantiene el modelo; este script no lo hace) ...
#   bash scripts/cadena_e10.sh resto   # P4, P5, P6, contrastes, página, pruebas y auditoría de cifras
#
# Una etapa pesada a la vez (AGENTS.md, regla 7): cada paso espera al anterior y la cadena se corta al primer error.
# No incluye P7 (deriva en el mar, entorno environment-mar.yml). La ventana creció un día: si el forzamiento del mar
# no cubre el 28-12, hay que bajar ese día y correr scripts/mar/deriva.py antes de publicar. P6 ya vuelve a ponderar
# data/mar/campos.json con la respuesta que exista.
#
# Sin uv:  PY="$HOME/.local/share/micromamba/envs/mapocho_sim/bin/python" PYTHONNOUSERSITE=1 bash scripts/cadena_e10.sh p2
set -euo pipefail
cd "$(dirname "$0")/.."

E10="data/experimentos/E10_qsf_variable"
REG="data/experimentos/cadena_e10.log"
paso() { echo "== $(date '+%F %T') $*" | tee -a "$REG"; }
if [ -n "${PY:-}" ]; then
  py() { shift_grupos "$@"; }
  shift_grupos() { while [ "${1:-}" = "--group" ]; do shift 2; done; "$PY" "$@"; }
else
  py() { local g=(); while [ "${1:-}" = "--group" ]; do g+=(--group "$2"); shift 2; done; uv run "${g[@]}" python "$@"; }
fi

case "${1:-}" in
  p2)
    [ -e "$E10.json" ] && { echo "$E10.json ya existe: los números de experimento no se reutilizan."; exit 1; }
    # punto de control (#100): si la corrida se corta, el mismo comando retoma desde $E10.h5
    paso "P2 nautilus -> $E10.json (punto de control $E10.h5)"
    RIOSIM_RESIDUAL_DIAS=0 RIOSIM_TOL_H=2 RIOSIM_SALIDA="$E10.json" RIOSIM_CONTROL="$E10.h5" py --group calibracion scripts/calibrar_nautilus.py 2>&1 | tee -a "$E10.log"
    paso "P2 listo. Falta P3: promover E10 a data/calibracion.json; después, bash scripts/cadena_e10.sh resto"
    ;;
  resto)
    [ -e "$E10.json" ] || { echo "Falta $E10.json: primero bash scripts/cadena_e10.sh p2"; exit 1; }
    # P2 también muestrea cierre_m y cierre_tau_h (RIOSIM_CIERRE=1), pero con ellos el modelo se pasa en el estero el
    # 21-12 y baja más rápido que la SISS. P4a los vuelve a ajustar con el conjunto fijo y agrega el aporte sostenido.
    paso "P4a ajuste_cierre --sostenido --aplicar";  py scripts/ajuste_cierre.py --sostenido --aplicar
    paso "P4b ajuste_abajo --aplicar";   py scripts/ajuste_abajo.py --aplicar
    paso "P5 fuente inversa (cerca de una hora)"
    py --group inversa --group graficos scripts/fuente_inversa.py --agua --miembros 200 --lambda-por-miembro 20 \
      --referencia "$E10.json" \
      --salida data/experimentos/inversa_mn_cu_so4_agua.json --figura data/experimentos/graficos/inversa_mn_cu_so4_agua.png
    py panel/analisis/descarga_reconstruida.py data/experimentos/inversa_mn_cu_so4_agua.json
    paso "P6 bandas y masa al mar";      py scripts/calibrar.py --rehacer-bandas
    paso "P8 contrastes"
    py scripts/contraste/verificacion_numerica.py
    for c in aguas_abajo canales_dga caudal_rinconada terceros_abajo; do py "scripts/contraste/$c.py" --guardar; done   # terceros_abajo: --antes <calibración sin ajuste_abajo> para la columna sin ajuste
    paso "P8 página"
    py scripts/build.py
    py scripts/panel_datos.py
    (cd panel/analisis && if [ -n "${PY:-}" ]; then "$PY" -X utf8 recalcular.py; else uv run --group panel python -X utf8 recalcular.py; fi)
    (cd panel && if [ -n "${PY:-}" ]; then "$PY" generar.py; else uv run python generar.py; fi)
    paso "pruebas";                      py --group dev -m pytest -q
    paso "auditoría de cifras (revisar cada aviso; no corta la cadena)"
    py scripts/auditar_cifras.py --copias || true
    py scripts/auditar_cifras.py --modelo || true
    paso "resto listo: revisar panel/index.html en es/en/pt, P7 si corresponde, y la tabla antes → después del PR"
    ;;
  *)
    sed -n 2,13p "$0"; exit 2 ;;
esac
