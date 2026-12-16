# Validación, 16/12/2026 — actualización 0.4.0
## Resultados ejecutados
- 35 pruebas automatizadas del motor, incluidas cuatro comprobaciones de valores/casos publicados en los tests oficiales de WHO anthro, ambos sexos, edades variadas, límites, prolongación lineal, mediana, prematuridad, edema y ausencia de datos: aprobadas. Ver RESULTADOS-PRUEBAS.txt.
- Comprobación de igualdad por hash Git de las 6 tablas originales: aprobada.
- Verificación de iconos, manifest relativo a la subcarpeta GitHub Pages y precarga de los recursos: aprobada. Simulación del Service Worker y respuestas sin conexión sobre archivos locales: aprobada (no equivale a una prueba real de navegador). Ver RESULTADOS-PWA.txt.
- Prueba de generación de cinco gráficas y PDF, caso ficticio: aprobada mediante canvas compatible con Node. PDF de 4 páginas A4: abierto, extraído el texto y revisado visualmente. Ver RESULTADOS-PDF.txt.
- Prueba de navegador automatizada: no ejecutada por ausencia del binario Chromium en este entorno. Script reproducible en test-browser.js (requiere Playwright, Chromium y Python). Instalar esos programas en un entorno de prueba y ejecutar `node test-browser.js` desde la raíz. Ver RESULTADOS-NAVEGADOR.txt.

## Pendientes antes de uso en consulta
- Publicar en la URL real HTTPS, probar instalación en Chrome Android y tablet, verificar que app instalada abra en modo independiente, guardar PDF en Android y realizar una evaluación de prueba en modo avión.
- Verificar pruebas independientes con WHO Anthro de escritorio (múltiples casos de ambos sexos: nacimiento, 6, 12, 24 y 59 meses, límites ±1/2/3 Z, talla/longitud, días 730 y 731, y extremos de las referencias). Comparar puntajes Z a 2 decimales, percentiles, redondeos y alertas. Completar matriz de validación clínica con la matrona y revisión independiente.
- Confirmar normativa MINSAL vigente y criterios limítrofes; no se automatiza la corrección de PCe alto por talla.
- Obtener los datos originales oficiales de las curvas intrauterinas nacionales Alarcón–Pittaluga y verificar su método antes de integrar.
- No cubre edades >=60 meses. No se valida diagnóstico integrado ni historias clínicas especiales.
- Revisar seguridad, prueba de salida/retroceso del navegador, permisos y manejo de informes bajo control del usuario.

**Estado: desarrollo y pruebas técnicas parciales. No afirmar validación clínica ni instalación física verificada.**

## Actualización v0.3.0
Se añadieron pruebas de límites MINSAL/OMS, derivación automática de la condición gestacional (36+6, 37+0, 41+6, 42+0), PCe, IMC, requisito de edad gestacional, ausencia de selector de edema y generación PDF con ambas interpretaciones. El contraste clínico independiente y las pruebas físicas Android siguen pendientes.

## Actualización v0.4.0
Se añadieron pruebas de fechas, lenguaje del resumen, prematuridad y evaluación incompleta. Se probó la navegación de manera simulada en Node, así como la generación del PDF. El test completo de navegador y la revisión en tablet física deben ejecutarse después de publicar.

La simulación DOM de `test-ui.js` usa las tablas reales y verifica seis escenarios de navegación, cálculo, invalidación de resultados, validación, fecha probable de parto y limpieza al salir. Los canvas y la descarga se sustituyen en dicha prueba; no verifica el renderizado físico ni la instalación. Ver `RESULTADOS-UI.txt`.
