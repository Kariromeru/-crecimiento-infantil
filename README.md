# Crecimiento Infantil | Matrona Karina Romero
## Entrega de desarrollo — Etapa 1

Esta entrega es un prototipo funcional de interfaz y captura temporal. Implementa validaciones preliminares, cálculo de edad cronológica, postmenstrual y corregida, y la identificación inicial de categorías de prematuridad según la Norma Técnica MINSAL 2021.

**No calcula todavía puntajes Z, percentiles ni clasificación nutricional. No utilizar para decisiones clínicas.**

### Ejecutar localmente
Por restricciones de PWA, Service Worker e instalación, se debe servir mediante HTTPS o localhost. Para pruebas locales, desde esta carpeta:
```bash
python -m http.server 8000
```
Abrir `http://localhost:8000`.

### Publicar gratuitamente
1. Crear un repositorio público en GitHub.
2. Subir el contenido de esta carpeta a la raíz.
3. En Settings → Pages, elegir Deploy from a branch y la rama principal / root.
4. Esperar la URL HTTPS y abrirla en Android Chrome.
5. Elegir “Instalar aplicación” o “Agregar a pantalla principal”.

### Privacidad
No se usan cuentas, APIs, cookies, localStorage, IndexedDB ni base de datos. Los datos se mantienen en memoria durante la sesión y los campos se limpian al recargar/salir cuando el navegador dispara `pagehide`. El Service Worker almacena únicamente recursos estáticos. Los datos ingresados no se incorporan al caché.

Los informes PDF aún no están implementados. Cuando se agreguen, la generación será local y solo a solicitud de la usuaria.

### Fuentes oficiales identificadas
- OMS. Child Growth Standards y software Anthro: https://www.who.int/tools/child-growth-standards/software
- OMS. Estándares de crecimiento 0–5 años: https://www.who.int/news-room/questions-and-answers/item/child-growth-standards
- MINSAL. Norma Técnica para la Supervisión de Salud Integral de Niños y Niñas de 0 a 9 años en APS, 2021: https://diprece.minsal.cl/wp-content/uploads/2022/03/Norma-Tecnica-para-la-Supervision-de-Salud-de-Ninos-y-Ninas-de-0-a-9-anos-en-la-APS-V2.pdf
- MINSAL. Patrones de crecimiento para la evaluación nutricional desde el nacimiento hasta 19 años, 2018: https://diprece.minsal.cl/wp-content/uploads/2018/07/Patrones-de-Crecimiento-para-la-Evaluaci%C3%B3n-Nutrici%C3%B3n-de-ni%C3%B1os-ni%C3%B1as-y-adolescentes-desde-el-nacimiento-a-19-a%C3%B1os.pdf

### Pendientes clínicos explícitos
1. Incorporar los parámetros oficiales OMS (LMS) para P/E, T/E, P/T, PC/E e IMC/E por sexo y edad/talla, con fuente y versión.
2. Replicar el algoritmo de cálculo WHO Anthro, incluyendo correcciones especiales, límites y flags.
3. Integrar los datos originales de curvas intrauterinas Alarcón–Pittaluga. El gráfico PDF no basta para digitalizar valores clínicos exactos; se requiere tabla numérica oficial o fuente de datos verificable.
4. Revisar reglas MINSAL vigentes y resolver casos límite de clasificación por edad gestacional/peso.
5. Crear batería de pruebas de referencia comparada con WHO Anthro y revisión clínica independiente.
6. Agregar gráficas y PDF.

### Licencia
El código de esta etapa se entrega para continuar el desarrollo. Las tablas y referencias clínicas deberán respetar las condiciones de uso y atribución de sus respectivas fuentes.
