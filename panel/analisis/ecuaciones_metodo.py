"""Ecuaciones de los desplegables técnicos de Metodología (#76), de TeX a MathML.

La página funciona sin conexión y no trae un motor de TeX, así que las ecuaciones se convierten aquí, una vez,
y se guardan en fuentes/ecuaciones.js (window.__ECUACIONES). Cada <math> conserva su TeX como anotación,
igual que las ecuaciones de la plantilla. Los textos que las rodean están en fuentes/tecnico.js.

    uv run --with latex2mathml python panel/analisis/ecuaciones_metodo.py

Las ecuaciones siguen el código: riosim/red.py (_nucleo), riosim/evento.py (fuentes_descarga, observable),
riosim/objetivo.py (log_l_sigma), scripts/calibrar_nautilus.py, scripts/calibrar.py (representativo) y, en la
rama fuente-inversa, riosim/inversa.py.
"""
import json
import re
from pathlib import Path

from latex2mathml.converter import convert

DESTINO = Path(__file__).resolve().parents[1] / 'fuentes' / 'ecuaciones.js'

TEX = {
    # 04 · descarga paramétrica
    'd_masa': r's_e(t)=Q(t)\,\bigl(c_e(t)-c_{e,\mathrm{SF}}\bigr)',
    'd_param': r'Q(t)=f\,Q_{\mathrm{N}}(t)+f_{\mathrm{PLS}}\,Q_{\mathrm{PLS}}(t)+Q_{\mathrm{reb}}\,\mathbb{1}_{[t_r,\,t_r+d_r)}(t)'
               r'+Q_{\mathrm{ni}}\,\mathbb{1}_{[t_r+d_r,\,t_{27})}(t)+Q_{\mathrm{res}}(t)',
    'd_res': r'Q_{\mathrm{res}}(t)=Q_0\,m_{d(t)}\,e^{-(t-t_0)/\tau},\qquad t\geq t_0',
    'd_cierre': r'Q_{\mathrm{sup}}(t)=f\,Q_s\left[1-\left(1-f_c\right)\frac{t-a}{b-a}\right],\qquad a\leq t<b',
    'd_hid': r'F_d(t)=q(t)\,c_d(t)+\bigl(Q_{\mathrm{hid}}-q(t)\bigr)\,c_{\mathrm{nodo}}(t)',
    # 04 · problema inverso
    'i_lin': r'c_e(p,t)=c_{0,e}(p,t)+\sum_{k}G_{ek}(p,t)\,x_k',
    'i_agua': r's_e(h)=\sum_{\tau\in\{\mathrm{N},\,\mathrm{PLS}\}}\Delta c_{\tau e}(h)\,q_\tau(h),\qquad'
              r'\Delta c_{\tau e}=c_{\tau e}-c_{e,\mathrm{SF}}',
    'i_obj': r'\hat{x}=\mathrm{arg\,min}_{x\geq 0}\;\Bigl[-\log\,L(x)+\lambda\sum_{r}\mathrm{TV}_{\varepsilon}\!\left(x_r/s_r\right)\Bigr]',
    'i_tv': r'\mathrm{TV}_{\varepsilon}(z)=\sum_{k}\left(\sqrt{(z_{k+1}-z_k)^2+\varepsilon^2}-\varepsilon\right),\qquad\varepsilon=10^{-3}',
    'i_cv': r'\mathrm{CV}_g(\lambda)=\sum_{j}\sum_{i\in g}\frac{e_{ij}^2\bigl(\hat{x}_{-g}(\lambda)\bigr)}{2\,\sigma_j^2}',
    'i_1se': r'\lambda^{*}=\max\left\{\lambda:\ \overline{\mathrm{CV}}(\lambda)\leq\overline{\mathrm{CV}}(\lambda_{\min})'
             r'+\frac{s_{\mathrm{CV}}(\lambda_{\min})}{\sqrt{5}}\right\}',
    # 05 · discretización
    'n_r': r'r_j=\frac{c_j-c_{j-1}}{c_{j+1}-c_j},\qquad\phi(r)=\frac{r+|r|}{1+|r|}',
    'n_cara': r'c_{j+1/2}=c_j+\frac{1}{2}\left(1-\frac{U\,\Delta t}{\Delta x}\right)\phi(r_j)\,\left(c_{j+1}-c_j\right)',
    'n_flujo': r'F_{j+1/2}=U\,c_{j+1/2}-K\,\frac{c_{j+1}-c_j}{\Delta x},\qquad F_{1/2}=\frac{1}{A}\Bigl(\sum_u Q_u\,c_u+Q_a\,c_a+F_d\Bigr)',
    'n_paso': r'c_j^{*}=c_j^{n}-\frac{\Delta t}{\Delta x}\left(F_{j+1/2}-F_{j-1/2}\right)',
    'n_dec': r'c_j^{n+1}=c_{0,j}+\left(c_j^{*}-c_{0,j}\right)e^{-k\,\Delta t}',
    'n_sub': r'n_{\mathrm{sub}}=\left\lceil\frac{\Delta t_{\mathrm{salida}}}{\Delta t_{\max}}\right\rceil,\qquad\Delta t=\frac{\Delta t_{\mathrm{salida}}}{n_{\mathrm{sub}}}',
    'n_jm': r'\hat{C}_{\mathrm{RM\text{-}LA}}=C_{\mathrm{mezcla}}+\beta\,\bigl(C_{\mathrm{brazo}}-C_{\mathrm{mezcla}}\bigr),\qquad\beta=0.244',
    # 06 · funciones objetivo
    'o_gauss': r'e_{ij}=\log_{10}\frac{\hat{C}_{ij}(\theta)}{C_{ij}},\qquad e_{ij}\sim\mathcal{N}\left(0,\sigma_j^2\right)',
    'o_jeff': r'L_j(\theta)=\int_0^{\infty}\prod_{i=1}^{m_j}\frac{1}{\sqrt{2\pi}\,\sigma}\,e^{-e_{ij}^2/2\sigma^2}\,\frac{d\sigma}{\sigma}'
              r'\;\propto\;\Bigl(\sum_i e_{ij}^2\Bigr)^{-m_j/2}',
    'o_carga': r'\hat{M}_r=\sum_{t\in r}Q_t\,\max\left(\hat{C}_t-0.6,\,0\right),\qquad e_r=\log_{10}\frac{\hat{M}_r}{M_r}',
    'o_prensa': r'e_d=\log_{10}\frac{\mathrm{med}_{t\in[08{:}00,\,18{:}00]}\hat{C}(t)}{C_d}',
    'o_pend': r'-\frac{1}{2}\,\mathbf{e}_p^{\top}\,C_p^{-1}\,\mathbf{e}_p',
    # 06 · Bayes y nautilus
    'b_bayes': r'p(\theta\mid D)=\frac{L(\theta)\,\pi(\theta)}{Z},\qquad Z=\int L(\theta)\,\pi(\theta)\,d\theta',
    'b_prior': r'\pi(\theta_k)=\frac{1}{b_k-a_k},\qquad\pi(\theta_k)=\frac{1}{\theta_k\,\ln(b_k/a_k)}',
    'ns_x': r'X(\ell)=\int_{L(\theta)>\ell}\pi(\theta)\,d\theta,\qquad Z=\int_0^1 L(X)\,dX',
    'ns_w': r'\hat{Z}=\frac{1}{N}\sum_{i=1}^{N}\frac{L(\theta_i)\,\pi(\theta_i)}{g(\theta_i)},\qquad p_i\propto\frac{L(\theta_i)\,\pi(\theta_i)}{g(\theta_i)}',
    'ns_neff': r'N_{\mathrm{ef}}=\frac{\left(\sum_i p_i\right)^2}{\sum_i p_i^2}',
    'ns_dz': r'\ln B_{12}=\log\,Z_1-\log\,Z_2',
    'rep': r'm^{*}=\mathrm{arg\,min}_{m}\;\frac{1}{PT}\sum_{p,t}\left|\log_{10}C_m(p,t)-\mathrm{med}_{m^\prime}\log_{10}C_{m^\prime}(p,t)\right|',
}


def mathml(tex: str) -> str:
    m = convert(tex, display='block')
    cuerpo = re.sub(r'^<math[^>]*>|</math>$', '', m)
    tex_esc = tex.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    return ('<math xmlns="http://www.w3.org/1998/Math/MathML" display="block"><semantics>' + cuerpo
            + f'<annotation encoding="application/x-tex">{tex_esc}</annotation></semantics></math>')


if __name__ == '__main__':
    eq = {k: mathml(v) for k, v in TEX.items()}
    malos = [k for k, v in eq.items() if '\\' in re.sub(r'<annotation.*?</annotation>', '', v)]
    assert not malos, f'TeX sin convertir en {malos}'
    DESTINO.write_text('// Generado por panel/analisis/ecuaciones_metodo.py: no editar a mano.\n'
                       'window.__ECUACIONES = ' + json.dumps(eq, ensure_ascii=False, separators=(',', ':')) + ';\n',
                       encoding='utf-8')
    print('Listo', DESTINO, len(eq), 'ecuaciones')
