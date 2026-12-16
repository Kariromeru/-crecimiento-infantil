# Evidencia de validación técnica — 0.5.1 (16/12/2026)
**Validación clínica independiente no completada.** Es una herramienta de apoyo y no debe emplearse para decisiones asistenciales hasta finalizar la revisión profesional. La interfaz y el PDF incluyen esta advertencia. No se declara certificación clínica.

## Comprobaciones ejecutadas
- 45 pruebas automatizadas del motor: aprobadas. Incluyen puntos de corte OMS/MINSAL, ambos sexos, extremos, condición al nacimiento, corrección de edad, cambio AP→OMS en 40+0, límites nacionales, tramos publicados y peso al nacer PEG/AEG/GEG. Ver RESULTADOS-PRUEBAS.txt.
- 228 valores percentilares nacionales (19 semanas × 12 percentiles): idénticos a la extracción de tablas 2–4 del artículo original de Milad et al. 2010 (pág. 268–269); revisión visual de las páginas y extracción contrastada con el motor. AP-PERCENTILES-2010.json contiene los valores recuperados de la publicación. No es un conjunto de casos de pacientes.
- Seis tablas LMS OMS originales: hashes Git coincidentes con los publicados; 17.020 filas. La edición 0.4.0 tuvo 72 comparaciones numéricas a dos decimales correctas frente a una implementación aritmética separada que usa las mismas tablas y ecuaciones. No equivale a la ejecución oficial de WHO Anthro. El cálculo OMS no se modifica en 0.5.0.
- Simulación DOM con tablas reales: siete escenarios aprobados, incluyendo el flujo AP y borrado al salir. Canvas y descarga sustituidos en la simulación.
- Dos PDF locales generados y abiertos con 5 gráficas OMS y 3 gráficas AP, inspección visual de gráfica de peso AP, extracción de texto del PDF AP. No se usan servicios externos.
- Simulación Service Worker: 18 recursos estáticos precargados, manifest y comprobación de iconos, respuestas sin red y sin cachear datos. Las tablas AP están incluidas en engine.js y por tanto funcionan con el mismo caché.
- Prueba real Chromium: se intentó lanzar el ejecutable disponible, pero su binario interno no está instalado en el entorno. No se verificó instalación Android ni diseño en tablet física de esta edición. Script de reproducción test-browser.js y resultado resumido en RESULTADOS-NAVEGADOR.txt.

## Antes de autorizar uso asistencial
1. Contrastar con WHO Anthro oficial en Windows o paquete oficial R ejecutado independientemente, incluidos valores límite y alertas, usando casos ficticios. El protocolo HTML anterior de 0.4.0 debe adaptar el caso anterior a 40 semanas, que actualmente sí es evaluable para PMA ≥24 semanas.
2. Comparar los resultados nacionales con las tablas originales (incluidos P10/P90 exactos, tramos y ambos extremos), verificar semanas completas, el cambio de 39+6 a 40+0 y los períodos de corrección.
3. Confirmar los criterios MINSAL vigentes y revisar diferencias entre edad exacta en días y aproximación mensual de gráficos nacionales; confirmar el tratamiento de 1.500 g exactos en edad gestacional 32–33+6 y el ajuste específico de PCe alto por talla.
4. Revisar exclusiones y ausencia de verificación de edema; el peso dependiente de líquidos no debe interpretarse. Revisar las explicaciones familiares y el informe con profesionales clínicos.
5. Probar en Android y tablet físicos: instalación como PWA, modo avión y PDF. Confirmar que no se persistan evaluaciones ni se envíen datos; comprobar borrado y salida.
6. Registrar evidencia, discrepancias resueltas y firma de revisión clínica independiente antes de utilizarla con pacientes.

La información numérica de referencia y sus fuentes están documentadas en REFERENCIAS.txt. El alcance OMS se limita a los días 0–1826 incluidos y AP a 24–42 semanas tabuladas, usando AP para seguimiento del prematuro únicamente antes de 40 semanas postmenstruales. 

## Actualización 0.5.1
Simulación DOM de la clasificación al nacimiento en tiempo real: comprobaciones aprobadas para PEG, AEG, GEG, gestación pretérmino y de término, ausencia de datos, valores inválidos, edad fuera de rango y reinicio. Se reutiliza birthAdequacy sin modificar las fórmulas ni las tablas. El cálculo del motor y las cinco comprobaciones estáticas PWA se volvieron a ejecutar satisfactoriamente. No se realizó una prueba clínica o física de Android nueva.
