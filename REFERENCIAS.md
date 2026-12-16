# Referencias clínicas y algoritmos — versión de desarrollo 0.2
**NO VALIDADA CLÍNICAMENTE.** No usar para decisiones asistenciales ni entrega clínica a familias hasta revisión independiente. No es una aplicación de la OMS ni del Ministerio de Salud.

## 1. Tablas oficiales OMS 2006
Origen: https://github.com/WorldHealthOrganization/anthro/tree/master/data-raw/growthstandards (paquete anthro 1.1.0.9000; consulta 16/12/2026). Página oficial: https://www.who.int/tools/child-growth-standards/software. Los archivos se incluyen sin modificación y su hash Git se comprueba contra el de origen.

| Archivo | Indicador | Rango | SHA Git blob |
|---|---|---|---|
| weianthro.txt | Peso/edad | 0–1826 días | e2af85d4a973ca1fe4f731c401a770287c57e1db |
| lenanthro.txt | Longitud/talla/edad | 0–1826 días | e592bb0dbf4f1c25c4607a7160a33d84b0fb5308 |
| hcanthro.txt | PCe/edad | 0–1826 días | 53e2f8bf9a367976052af1fb0d84be177c80dd8a |
| wflanthro.txt | Peso/longitud | 45–110 cm | 3b5620579a42e380b73705359b97754d8fbefab6 |
| wfhanthro.txt | Peso/talla | 65–120 cm | 2efe8d2b0ce5ff19bec33d97d1c98e3808c03de8 |
| bmianthro.txt | IMC/edad | 0–1826 días | 21bbd4c0bf207de615a60cc171a5532c2aef1dce |

Ambos sexos; 17.020 registros LMS. Conversión peso g a kg. Edad en días exactos usando UTC para evitar desfases por horario de verano. L, M, S son los parámetros de la transformación Box-Cox; se calcula Z = ((y/M)^L − 1)/(L×S), o log(y/M)/S si L=0. Para P/E, P/L, P/T e IMC/E se utiliza la prolongación lineal fuera de ±3 según WHO anthro. Para T/E y PCe/E se usa el Z no ajustado. P/L y P/T: interpolación lineal de L,M,S entre décimas de centímetro cuando sea necesaria. No se extrapolan tablas. El percentil deriva de la función de distribución normal de Z; no se obtiene leyendo un gráfico. Se reporta a una decimal y como <0,1 o >99,9 en extremos. Clasificación y flags usan el Z redondeado a dos decimales (como la implementación R). No se infieren diagnósticos de los flags.

Longitud/talla: antes de 731 días corresponde longitud; desde 731 días talla. Si se mide en posición distinta, se corrige +0,7 o −0,7 cm. En menores de 9 meses informados como de pie, se solicita nueva medición y se bloquean los índices dependientes de talla: medida conservadora de control de calidad; la implementación WHO anthro maneja esa entrada como posición no confirmada. IMC = kg/(m²) usando longitud/talla estandarizada. Si no se descarta edema se bloquean los indicadores de peso (medida conservadora más estricta que el valor por defecto del paquete R).

Flags WHO anthro: P/E Z <−6 o >5; T/E |Z|>6; P/L o P/T |Z|>5; PCe/E e IMC/E |Z|>5. No se clasifica una medición marcada. Se permite graficar el dato señalado con advertencia. El cálculo no depende de APIs ni de conexiones externas.
Fuentes del algoritmo en docs/oms (copia de código de referencia GPL-3). Ver https://github.com/WorldHealthOrganization/anthro/blob/master/R/z-score-helper.R y https://github.com/WorldHealthOrganization/anthro/blob/master/R/z-score-weight-for-lenhei.R.
Tablas y adaptación distribuidas bajo GPL-3; ver docs/oms/LICENSE.md.

## 2. MINSAL Chile
Norma Técnica 2021, capítulo II, tablas II-30 a II-35:
https://www.minsal.cl/wp-content/uploads/2021/12/Capi%CC%81tulo-2-Web.pdf
y capítulo III, tabla III-12:
https://www.minsal.cl/wp-content/uploads/2021/12/Capi%CC%81tulo-3-Web.pdf
Documento completo:
https://diprece.minsal.cl/wp-content/uploads/2022/03/Norma-Tecnica-para-la-Supervision-de-Salud-de-Ninos-y-Ninas-de-0-a-9-anos-en-la-APS-V2.pdf

El patrón de crecimiento de 0–5 años corresponde a OMS 2006; los criterios de calificación son nacionales. En menores de 1 año, P/E determina calificación salvo P/T >= +1 DE; a partir de 1 año, P/T. Umbrales nacionales -2, -1, +1 y +2 DE con inclusión de extremos descrita en tabla II-32. T/E: <=−2 talla baja; <=−1 y >−2 normal baja; >−1 y <+1 normal; >=+1 y <+2 normal alta; >=+2 alta. PCe/E: <=−2 o >=+2 son criterios antropométricos que requieren confirmación clínica. PCe alto debe evaluarse con edad equivalente a la talla mediana; **este ajuste especial no está automatizado**. El control rutinario PCe llega hasta los tres años; el indicador OMS se calcula de forma complementaria hasta el límite de esta versión.

La aplicación usa edad exacta en días y no reproduce la aproximación mensual MINSAL de los gráficos de papel (tabla II-31). No se emite diagnóstico nutricional integrado: falta evolución longitudinal, antecedentes clínicos y examen profesional. IMC/E complementario en menores de 5 años, no primario MINSAL.

## 3. Prematuridad
EG al nacer en semanas completas y días; FPP = nacimiento + (280 − EG en días); edad postmenstrual = EG al nacer + edad cronológica; edad corregida = edad cronológica − (280 − EG). Se utiliza corrección hasta cumplir el período de la tabla III-12. Reglas configuradas en engine.js.
- <32 semanas o <1500 g: 24 meses corregidos.
- 32–33+6 semanas y >1500 g: 12 meses corregidos.
- 34–36+6 semanas y >=1500 g: 6 meses corregidos.
- 32–33+6 y exactamente 1500 g: caso no resuelto explícitamente por la tabla; no se automatiza.
- Antes de 40 semanas postmenstruales se bloquean los Z OMS; las curvas Alarcón–Pittaluga no se han integrado por falta de datos numéricos oficiales verificables. Fenton e INTERGROWTH-21st no se adoptan como sustitutos.
- No se intenta evaluar niños con requisitos particulares de referencia (por ejemplo, enfermedades específicas); revisión profesional necesaria.

## 4. Alcance y limitaciones
El paquete WHO anthro de referencia calcula para edades menores de 60 meses; esta versión se limita a 0–1826 días. No cubre el intervalo adicional hasta 5 años + 29 días de la norma nacional. Las pruebas automatizadas incluyen coincidencia con valores esperados publicados por el paquete R, consistencia de datos y controles de entrada; **aún falta la comparación contra el software WHO Anthro de escritorio en un conjunto amplio e independiente**, la revisión de MINSAL vigente y la validación clínica profesional. No presentar como validada. No guarda seguimiento longitudinal. No se almacena ninguna evaluación en disco por parte de la app. La descarga del PDF genera un archivo local bajo control de la persona usuaria.
