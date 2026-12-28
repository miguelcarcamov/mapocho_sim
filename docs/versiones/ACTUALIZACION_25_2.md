# Los Bronces · versión local 2026.12.25.2

Edición del 25 de diciembre de 2026 a las 00:18 de Santiago. Se conservan los cálculos, los datos y los supuestos de [la edición anterior](ACTUALIZACION_25_1.md). La reconstrucción llega al 24 de diciembre a las 21:00.

## Colores del agua subterránea

Activa Agua subterránea en el mapa o en el simulador del Mapocho. La escala muestra el incremento simulado respecto del fondo. Para manganeso, los pozos por debajo de +0,005 mg/L se muestran en tonos de verde y pueden agruparse. En esta franja el color usa una progresión logarítmica para distinguir aumentos pequeños. Los números indican cuántos códigos contiene el grupo. Su color refleja el mayor incremento del grupo.

A partir de +0,005 mg/L cada pozo se dibuja por separado con un aro amarillo, naranja desde +0,020 mg/L o rojo desde +0,050 mg/L. Los símbolos pueden desplazarse unos píxeles para evitar solapamientos. Las coordenadas del cálculo y de la ficha permanecen intactas. Cobre y sulfato conservan sus propios cortes. El gris indica que no hay simulación disponible o que se está calculando. Los cortes son gráficos y no establecen la calidad sanitaria del agua. Se representan puntos de pozos, sin inferir una superficie continua de contaminación de la napa.

## Control visual reproducible

Con el HTML generado, Playwright para Python y Chromium instalado, ejecutar desde la raíz del código

    python scripts/verificar_colores_pozos.py

La variable CHROMIUM permite indicar la ruta al ejecutable. La prueba recorre ambos relojes en anchos de 360, 390 y 1350 píxeles, comprueba el color renderizado y abre la ficha desde un marcador. Al volver al inicio desaparecen los aros. Al final, para los parámetros iniciales aparecen en amarillo el código 05730025 y en rojo los códigos 05730019 y 05730040.
