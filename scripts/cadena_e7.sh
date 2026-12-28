#!/usr/bin/env bash
# Cadena de recalibración con la ventana al 27-12 (docs/agents/calibration-pipeline.md, fila «a longer window»).
#
#   bash scripts/cadena_e7.sh p2      # P2: nautilus, experimento E7_ventana_27dic (horas; E5 tardó 106.214 s)
#   ... P3: promover E7 a data/calibracion.json (decisión de quien mantiene el modelo; este script no lo hace) ...
#   bash scripts/cadena_e7.sh resto   # P4, P5, P6, contrastes, página, pruebas y auditoría de cifras
#
# Una etapa pesada a la vez (AGENTS.md, regla 7): cada paso espera al anterior y la cadena se corta al primer error.
# No incluye P7 (deriva en el mar, entorno environment-mar.yml). La ventana creció un día: si el forzamiento del mar
# no cubre el 27-12, hay que bajar ese día y correr scripts/mar/deriva.py antes de publicar. P6 ya vuelve a ponderar
# data/mar/campos.json con la respuesta que exista.
#
# Sin uv:  PY="$HOME/.local/share/micromamba/envs/mapocho_sim/bin/python" PYTHONNOUSERSITE=1 bash scripts/cadena_e7.sh p2
set -euo pipefail
cd "$(dirname "$0")/.."

E7="data/experimentos/E7_ventana_27dic"
REG="data/experimentos/cadena_e7.log"
paso() { echo "== $(date '+%F %T') $*" | tee -a "$REG"; }
if [ -n "${PY:-}" ]; then
  py() { shift_grupos "$@"; }
  shift_grupos() { while [ "${1:-}" = "--group" ]; do shift 2; done; "$PY" "$@"; }
else
  py() { local g=(); while [ "${1:-}" = "--group" ]; do g+=(--group "$2"); shift 2; done; uv run "${g[@]}" python "$@"; }
fi

case "${1:-}" in
  p2)
    [ -e "$E7.json" ] && { echo "$E7.json ya existe: los números de experimento no se reutilizan."; exit 1; }
    paso "P2 nautilus -> $E7.json"
    RIOSIM_SALIDA="$E7.json" py --group calibracion scripts/calibrar_nautilus.py 2>&1 | tee "$E7.log"
    paso "P2 listo. Falta P3: promover E7 a data/calibracion.json; después, bash scripts/cadena_e7.sh resto"
    ;;
  resto)
    [ -e "$E7.json" ] || { echo "Falta $E7.json: primero bash scripts/cadena_e7.sh p2"; exit 1; }
    paso "P4a ajuste_cierre --aplicar";  py scripts/ajuste_cierre.py --aplicar
    paso "P4b ajuste_abajo --aplicar";   py scripts/ajuste_abajo.py --aplicar
    paso "P5 fuente inversa (cerca de una hora)"
    py --group inversa --group graficos scripts/fuente_inversa.py --agua --miembros 200 --lambda-por-miembro 20 \
      --referencia "$E7.json" \
      --salida data/experimentos/inversa_mn_cu_so4_agua.json --figura data/experimentos/graficos/inversa_mn_cu_so4_agua.png
    py panel/analisis/descarga_reconstruida.py
    paso "P6 bandas y masa al mar";      py scripts/calibrar.py --rehacer-bandas
    paso "P8 contrastes"
    for c in verificacion_numerica terceros_abajo canales_dga caudal_rinconada; do py "scripts/contraste/$c.py"; done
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
