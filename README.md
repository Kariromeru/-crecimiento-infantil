# Crecimiento Infantil | Matrona Karina Romero — 0.2 de desarrollo
Herramienta de apoyo antropométrico infantil en HTML, CSS y JavaScript, sin dependencias externas. **No validada clínicamente.**

## Publicar en tu repositorio actual (GitHub Pages)
1. Descomprime el ZIP.
2. Abre https://github.com/Kariromeru/-crecimiento-infantil.
3. En la rama main, haz Add file > Upload files. Arrastra el contenido de la carpeta (index.html, app.js, engine.js, charts.js, report.js, manifest.webmanifest, styles.css, sw.js, assets, data, docs y tests); no subas el ZIP ni una carpeta contenedora extra.
4. Confirma Commit changes. Autoriza el reemplazo de los archivos existentes. Si la interfaz no conserva subcarpetas, créalas mediante Add file > Create new file o usa GitHub Desktop para copiar la estructura completa.
5. En Settings > Pages verifica Deploy from a branch / main / root, si ya está configurado no es necesario cambiarlo. Espera que termine el despliegue. Abre https://kariromeru.github.io/-crecimiento-infantil/ y comprueba que aparezcan “Tablas OMS disponibles” y “Disponible sin conexión”.
6. Si la versión anterior permanece en caché, recarga la página con conexión a internet. Si persiste, borra solo los datos del sitio en Chrome y abre nuevamente. La nueva versión elimina el caché anterior conocido.

## Instalar en Android
1. En Chrome actualizado, abre directamente la URL HTTPS anterior (no dentro de WhatsApp u otro navegador integrado).
2. Espera que todos los archivos se carguen y el indicador confirme el modo sin conexión; si pide recargar, hazlo.
3. Pulsa Instalar app dentro de la página cuando Chrome ofrezca el aviso, o menú ⋮ > Instalar aplicación. Acepta. La opción exacta depende de Chrome y el dispositivo.
4. Abre el icono desde la pantalla de inicio. Debe abrirse en modo independiente, sin barra de dirección. Prueba una evaluación ficticia, cierra, activa modo avión y abre de nuevo.
5. Si no aparece Instalar aplicación, comprueba HTTPS, habilita almacenamiento de sitios y actualiza Chrome. Si el ZIP se abrió como archivo local (file://), no podrá instalarse: es necesario servir con HTTPS o localhost.

## Uso para pruebas
- Selecciona sexo, fechas y condición de nacimiento. Prematuridad requiere edad gestacional completa y peso al nacer.
- Registra mediciones y postura, indica si se descartó edema. Se permiten datos antropométricos parciales.
- Calcula. Revisa alertas, edad utilizada, Z, percentiles, clasificación orientativa y curvas.
- Opcional: añade observaciones sin datos identificatorios y pulsa Descargar PDF. Los documentos llevan aviso de versión no validada.
- Limpiar evaluación elimina campos y resultados. Cerrar o abandonar la página limpia cuando el navegador informa la salida. No hay datos en localStorage, IndexedDB, cookies, URL ni servidores.
- Los informes descargados permanecen en el dispositivo; su custodia y eliminación dependen de quien los guarda.

## Probar localmente
Desde la carpeta raíz, ejecutar `python -m http.server 8000` y abrir http://localhost:8000. Sin abrir directamente index.html como archivo.
Pruebas de motor: `node tests/test-engine.js`; verificaciones técnicas y clínicas pendientes: docs/VALIDACION.md.

## Actualizaciones
Edita el código fuente y las reglas de engine.js solo con documentación normativa confirmada. Para actualizar archivos que se usan offline, cambia la versión CACHE de sw.js e incluye cualquier nuevo archivo estático en FILES. Conserva la ruta relativa en el manifest. Repite las pruebas y publica. Los cambios se instalarán tras el nuevo despliegue y la actualización del Service Worker.

## Proyecto y licencia
Código fuente completo de la versión de desarrollo; tablas originales WHO anthro GPL-3. Ver docs/oms/LICENSE.md y docs/REFERENCIAS.md. No contiene tablas clínicas inventadas. Falta integración de curvas nacionales antes de 40 semanas, revisión completa de criterios clínicos y validación independiente contra OMS Anthro.
