# Los Bronces · versión local 2026.12.24.6

La interfaz se actualizó el 24 de diciembre de 2026 a las 22:10 de Santiago. Las fuentes conservan el corte de las 21:47 y la simulación del Mapocho llega a las 21:00. El inventario, las fuentes y los pasos para regenerar el proyecto se detallan en ACTUALIZACION_24_5.md.

## Descarga en un río

En Simulador, abrir Chile, elegir el río y tocar la línea azul para fijar el punto de descarga. También se puede usar una estación o un punto del selector. Sin relave es la selección inicial. Simular inicia la reproducción, salvo si se ha pedido reducir el movimiento en el navegador. Se puede pausar, volver al inicio o arrastrar el reloj. Los tiempos indican horas, minutos y segundos desde la descarga.

- La ubicación de la descarga se identifica con un pin morado. Una diana azul indica una estación. El símbolo escalonado identifica un depósito y su color indica su estado en el catastro.
- Los depósitos se ordenan por su menor distancia horizontal aproximada al trazado completo, con un radio inicial de 25 km. En estaciones aisladas se usa la distancia al punto. Al escribir un río libre se mantiene el inventario sin distancia automática. La posición del depósito no modifica el caudal ni presupone que el soluto llegue desde él hasta el río.
- La concentración adicional se representa en mg/L. La escala comienza en cero y termina en el incremento tras la mezcla inicial. La línea y la franja usan la misma función de transporte. El valor al lado del reloj corresponde a la distancia seleccionada, inicialmente 10 km. Puede seguir en cero mientras el pulso viaja. El color no representa un umbral sanitario.
- El mapa recorre aristas contiguas del mismo curso hasta 1,5 veces la distancia de evaluación o hasta el extremo de la línea disponible. El modelo no salta por huecos ni distribuye masa en brazos separados. La franja muestra toda la longitud hipotética, incluso si termina el trazado. Sin geometría se usa solo la franja.
- En el escenario nacional se usa un sentido supuesto. La referencia inicial se orienta hacia el extremo occidental alcanzable entre los extremos distintos del origen. En una red sin esos extremos se usa el nodo occidental alcanzable. Se puede invertir hacia otro recorrido cuando existe otra salida. Las distancias se acumulan sobre el trayecto más corto de la red simplificada. No se ha validado la dirección ni la conectividad hidráulica local. En particular, el oeste puede no corresponder al sentido real del flujo. El cálculo de concentración a la distancia ingresada es el de un tramo uniforme. El archivo CSV incorpora la longitud y el extremo del trazado mostrado.

## Agua subterránea en el Mapocho

Se eliminó el plazo independiente de los marcadores. Tanto Resumen como el simulador de Los Bronces evalúan la respuesta de cada pozo a la hora del reloj de su propia vista. La entrada es el exceso fluvial respecto al inicio de la serie en el kilómetro asociado. La ficha mantiene la curva del pozo y su máximo como contexto. El grupo usa el mayor incremento entre sus integrantes a la hora mostrada.

Los parámetros iniciales dan 1 m/día de velocidad advectiva. La distancia más corta de la base es 79 m. La dispersión permite alguna respuesta antes del tiempo advectivo. Muchos puntos no presentan cambios perceptibles durante el episodio. Estos resultados son hipotéticos y no acreditan calidad química del agua ni una conexión real entre el río y la captación. La capa de pozos sigue acotada a la cuenca del Mapocho y Maipo.

## Comprobaciones

El proyecto incluye pruebas de geometría, distancias a depósitos, rutas sin saltos y cálculo de transporte en tests/test_chile.py. La verificación de puntos iniciales recorre los 1.505 grupos cartográficos. También se ensayaron en Chromium sin conexión la selección por ratón y tacto emulado, la pausa, el reinicio, el cambio de velocidad, la inversión, el CSV y escenarios sin relave o sin geometría. Se comprobó el retorno al valor inicial y la repetibilidad al avanzar y retroceder en ambos relojes del Mapocho. No hubo un estudio con participantes.

Para regenerar la interfaz y ejecutar la batería del proyecto desde la carpeta de código, con los requisitos y Node disponibles

    python panel/generar.py
    python -m pytest -q
