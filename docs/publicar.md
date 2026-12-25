# Versiones, releases, PyPI y Zenodo

## La versión

Hay **una sola versión** para el paquete `riosim`, la página y el release: CalVer `AAAA.M.D.N`.

- La fecha es la de Chile continental.
- N cuenta las versiones del día y parte en 1.
- Se escribe en la forma canónica de PEP 440, sin ceros a la izquierda: `2027.1.5.1`, no `2027.01.05.1`.
- La fuente es `pyproject.toml`. `scripts/version.py` la cambia también en `uv.lock` y en el encabezado del
  README, y `panel/generar.py` la pone en la página: en `<meta name="version">`, en el título y en el pie, con
  su fecha.
- Nada se escribe a mano. `tests/test_version.py` lo comprueba.

**Cuándo sacar una versión:** cuando lo que está en `master` vale la pena citarlo o instalarlo. Por ejemplo, datos
nuevos integrados, una recalibración o un cambio del modelo. No hace falta una por cada PR. La página se publica
igual en cada push a `master` y muestra la última versión.

## Cómo se hace un release

1. En una rama, sacar la versión:
   ```bash
   python scripts/version.py              # actual y siguiente
   python scripts/version.py --escribir   # escribe la siguiente en pyproject.toml, uv.lock y README.md
   ```
2. Abrir el PR «versión X» contra `master`. El mantenedor lo revisa y lo mergea.
3. El mantenedor crea el tag sobre `master` y lo sube:
   ```bash
   git fetch origin
   git tag -a vX origin/master -m "vX"
   git push origin vX
   ```
4. El workflow `publicar` (`.github/workflows/publicar.yml`):
   1. comprueba que el tag es `v` + la versión de `pyproject.toml` y que está en `master`;
   2. corre los tests;
   3. construye el paquete (sdist y wheel) y la página;
   4. publica en PyPI;
   5. crea el release de GitHub.
5. Zenodo archiva el release y le asigna un DOI. Hay un DOI por versión y otro «concepto» que apunta siempre a
   la última.

**Archivos de cada release:**

| Archivo | Contenido |
|---|---|
| `riosim-X.tar.gz`, `riosim-X-py3-none-any.whl` | el paquete, el mismo que se sube a PyPI |
| `pagina-X.html` | la página completa, en un solo archivo que se abre sin conexión |
| `datos-web-X.json` | `web/datos.json`, los datos con que se armó la página |
| `calibracion-X.json` | la calibración publicada |
| `datos-X.zip` | la carpeta `data/` completa, con el README y la licencia |
| `SHA256SUMS-X.txt` | las huellas de todos los anteriores |

Las notas salen de los PR mergeados desde el release anterior. Se agrupan por etiqueta según
`.github/release.yml`: Correcciones (`bug`), Novedades (`enhancement`), Documentación (`documentation`) y
Otros cambios.

**Si algo falla:**
- Si falla antes de PyPI, borrar el tag (`git push --delete origin vX && git tag -d vX`), arreglar en un PR y
  volver a etiquetar.
- Si ya se publicó en PyPI, esa versión no se puede volver a subir, ni siquiera borrándola. Se saca la siguiente
  (`X.N+1`).

## Usar `riosim` instalado desde PyPI

```bash
pip install riosim
```

El paquete trae el código: transporte (`riosim.red`), química, normas y lectores. Los datos del evento no van en
el paquete. Para usar `Evento`:

1. bajar `datos-X.zip` del release de la misma versión;
2. descomprimirlo;
3. dar la carpeta con `Evento(raiz="riosim-datos-X")`, o con la variable `RIOSIM_RAIZ`.

Sin los datos, `Evento` lo avisa con este mismo mensaje.

## Configuración, una sola vez (mantenedor)

- **PyPI (Trusted Publishing).**
  1. En https://pypi.org/manage/account/publishing/, agregar un «pending publisher» con el proyecto `riosim`,
     el dueño `miguelcarcamov`, el repositorio `mapocho_sim`, el workflow `publicar.yml` y el entorno `pypi`.
  2. No se guarda ningún token en GitHub.
- **GitHub, entorno `pypi`.** En Settings → Environments, crear `pypi`. Opcional: exigir la aprobación de un
  revisor antes de publicar, y limitarlo a tags `v*`.
- **Zenodo.** En https://zenodo.org/account/settings/github/, iniciar sesión con GitHub y activar
  `miguelcarcamov/mapocho_sim`. Desde el siguiente release, el DOI aparece en Zenodo.
  - Los metadatos salen de `.zenodo.json`: autores, licencia y descripción.
  - `CITATION.cff` da el botón «Cite this repository» de GitHub.
  - Si se quiere, se agregan los ORCID de los autores en los dos archivos.

## Agentes

Los agentes pueden preparar el PR «versión X». **Nunca crean ni suben tags, nunca crean releases y nunca
publican en PyPI.** Eso lo hace el mantenedor, porque un tag publica de forma irreversible.
