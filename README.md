# Crecimiento Infantil | Matrona Karina Romero — 0.5.1
Herramienta de apoyo antropométrico infantil en HTML, CSS y JavaScript, sin dependencias externas. **No validada clínicamente.**

## Publicar en tu repositorio actual (GitHub Pages)
1. Descomprime el ZIP.
2. Abre https://github.com/Kariromeru/-crecimiento-infantil.
3. En la rama main, haz Add file > Upload files. Arrastra el contenido de la carpeta (index.html, app.js, engine.js, charts.js, report.js, manifest.webmanifest, styles.css, sw.js, iconos PNG, seis tablas TXT, referencias y pruebas); no subas el ZIP ni una carpeta contenedora extra.
4. Confirma Commit changes. Autoriza el reemplazo de los archivos existentes. Esta edición tiene TODOS los archivos en la raíz: no se necesita subir carpetas.
5. En Settings > Pages verifica Deploy from a branch / main / root, si ya está configurado no es necesario cambiarlo. Espera que termine el despliegue. Abre https://kariromeru.github.io/-crecimiento-infantil/ y comprueba que aparezcan “Referencias disponibles” y “Disponible sin conexión”.
6. Si la versión anterior permanece en caché, recarga la página con conexión a internet. Si persiste, borra solo los datos del sitio en Chrome y abre nuevamente. La nueva versión elimina el caché anterior conocido.

## Instalar en Android
1. En Chrome actualizado, abre directamente la URL HTTPS anterior (no dentro de WhatsApp u otro navegador integrado).
2. Espera que todos los archivos se carguen y el indicador confirme el modo sin conexión; si pide recargar, hazlo.
3. Pulsa Instalar app dentro de la página cuando Chrome ofrezca el aviso, o menú ⋮ > Instalar aplicación. Acepta. La opción exacta depende de Chrome y el dispositivo.
4. Abre el icono desde la pantalla de inicio. Debe abrirse en modo independiente, sin barra de dirección. Prueba una evaluación ficticia, cierra, activa modo avión y abre de nuevo.
5. Si no aparece Instalar aplicación, comprueba HTTPS, habilita almacenamiento de sitios y actualiza Chrome. Si el ZIP se abrió como archivo local (file://), no podrá instalarse: es necesario servir con HTTPS o localhost.

## Uso
- Selecciona sexo y fechas. La condición de nacimiento se determina automáticamente. Prematuridad requiere edad gestacional completa y peso al nacer.
- Registra mediciones y postura. Se permiten datos antropométricos parciales; confirma clínicamente ausencia de edema antes de interpretar indicadores dependientes del peso.
- Calcula. Revisa alertas, edad utilizada, clasificación orientativa y curvas. Antes de 40 semanas postmenstruales, se muestran las curvas nacionales con bandas de percentiles; después, cuando corresponda, referencias OMS con Z y percentiles.
- Opcional: añade observaciones sin datos identificatorios y pulsa Descargar PDF. Los documentos mantienen la advertencia clínica de que la validación independiente no se ha completado.
- Limpiar evaluación elimina campos y resultados. Cerrar o abandonar la página limpia cuando el navegador informa la salida. No hay datos en localStorage, IndexedDB, cookies, URL ni servidores.
- Los informes descargados permanecen en el dispositivo; su custodia y eliminación dependen de quien los guarda.

## Probar localmente
Desde la carpeta raíz, ejecutar `python -m http.server 8000` y abrir http://localhost:8000. Sin abrir directamente index.html como archivo.
Pruebas de motor: `node test-engine.js`; verificaciones técnicas y clínicas pendientes: VALIDACION.md.

## Actualizaciones
Edita el código fuente y las reglas de engine.js solo con documentación normativa confirmada. Para actualizar archivos que se usan offline, cambia la versión CACHE de sw.js e incluye cualquier nuevo archivo estático en FILES. Conserva la ruta relativa en el manifest. Repite las pruebas y publica. Los cambios se instalarán tras el nuevo despliegue y la actualización del Service Worker.

## Proyecto y licencia
Código fuente completo; tablas originales WHO anthro GPL-3. Ver LICENSE.md y REFERENCIAS.txt. No contiene tablas clínicas inventadas. Incluye las curvas nacionales Alarcón–Pittaluga 2010. Revisión clínica y contraste independiente contra OMS Anthro pendientes.

## Cambio v0.2.1
Se aplanó la estructura para que GitHub Upload files cargue todos los recursos incluso cuando no admite arrastrar carpetas. Las tablas oficiales no se han modificado y los cálculos son idénticos. El Service Worker usa caché 0.2.1.

## Cambio v0.3.0
Condición al nacer automática desde edad gestacional, se eliminó el selector de edema (se mantiene advertencia de interpretación), una sola edad corregida y dos interpretaciones separadas, MINSAL principal y OMS comparativa, a partir del mismo Z. El PDF incluye ambos criterios.

## Cambio v0.4.0
Navegación de tres pestañas internas: Datos, Resultados y curvas, Resumen para la familia. La fecha probable de parto se presenta dd/mm/aaaa. El PDF incluye una sección de explicación familiar como borrador. Al editar datos los resultados anteriores se limpian, para evitar mezclar evaluaciones.

Prueba adicional de interacción simulada: `node test-ui.js`. Para verificar el diseño real y la instalación en Android, ejecutar también las pruebas de navegador y comprobar en tablet.

## Cambio v0.5.0
Curvas Alarcón–Pittaluga antes de 40 semanas postmenstruales desde 24 semanas completas, con tramos de percentiles publicados; sin inventar Z. Clasificación de adecuación de peso al nacer según tabla III-10 MINSAL. Se conserva el cambio a OMS, las pestañas, PDF, borrado y modo offline. La interfaz utiliza denominaciones clínicas y una advertencia esencial sobre validación independiente.

## Cambio v0.5.1
En antecedentes perinatales se muestran de inmediato la condición gestacional y la adecuación del peso al nacimiento (PEG/AEG/GEG), incluyendo el tramo de percentiles nacionales. Si faltan datos, el peso es inválido o la edad gestacional está fuera de la tabla, no se asigna una categoría. La fórmula, tablas, resultados e informe PDF se mantienen intactos.
