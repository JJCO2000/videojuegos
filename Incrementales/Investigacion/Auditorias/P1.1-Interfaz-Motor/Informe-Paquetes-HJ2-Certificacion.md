# P1.1n — Paquetes H/J2: desacoplamiento síncrono Speedrun y compradores automáticos

**Fecha local:** 2026-12-30. **Estado:** R01, R14 y R15 desacopladas y certificadas. H/J cerrado; quedan 7 referencias directas indebidas de GameUI, 7 protegidas y 1 legítima. P1.1n permanece abierta. Base `9212c8aacd881df8a31df8249ea864029f243a27`. Candidato `3308e86a7ced616bb4583f73f61222ea849e5228`. [CI 52882541279](https://github.com/JJCO2000/videojuegos/actions/runs/52882541279), job 163714542925, todos los pasos aprobados.

## Intervención exacta

Se reemplazan únicamente las tres llamadas y se añade un import por archivo. No se cambia `presentation-ports.js` ni `presentation-adapters.js` (blobs idénticos), no se crea puerto, capa, registro, cola o fuente de información. Se conserva receptor vigente, argumentos, retorno síncrono y propagación de errores. Reglas matemáticas, guardas, economía, logros, almacenamiento, textos y proveedores sin modificar.

| Ref | Archivo relativo a src | Antes | Después |
|---|---|---|---|
| R01 | `motor/estado/core/speedrun.js` | `GameUI.notify.success()` | `VisualNotificationPresentation.success()` |
| R14 | `sistemas/automatizacion/ejecucion/core/autobuyers/antimatter-dimension-autobuyer.js` | `GameUI.update()` | `EventPresentation.requestUpdate()` |
| R15 | `sistemas/automatizacion/ejecucion/core/autobuyers/autobuyer.js` | `GameUI.update()` | `EventPresentation.requestUpdate()` |

Tres archivos de ejecución, cuatro archivos de contrato/reversión (dos añadidos, dos extendidos), un arnés focal de contraste. El inverso H/J2 verifica los blobs exactos de la base antes de la cadena histórica. El arnés focal reutiliza intacto el arnés de [línea base](Informe-Paquetes-HJ-Linea-Base.md), únicamente registrando los puertos y adaptadores reales en las VM. No se altera la prueba de navegador ni el JSON de evidencia de línea base.

## Resultados de certificación

| Criterio | Resultado |
|---|---:|
| Caracterización H/J aislada | 228/228 exactas (48 Speedrun, 72 bulk, 108 intervalo) |
| Comparaciones H/J navegador I91–I94 | 4/4 exactas, 26 casos |
| Contratos históricos y nuevos | 135/135 (133 + 2 nuevos) |
| Integraciones acumuladas | 94/94 |
| Snapshots históricos exactos incluyendo H/J | 61/61 |
| Errores de navegador | 0 |
| Nuevos intermediarios | 0 |
| Archivos de ejecución modificados | 3 |

Las 228 observaciones y cuatro snapshots focales son iguales a la evidencia certificada tanto por estructura como por serialización JSON compacta. Se preserva orden de registro de hito→aviso; débito→mutaciones→intentos de logro→update→flush. Las pruebas incluyen requisitos, topes, compras pagadas/gratuitas, logros reales 52/53/61, cambio de costes, coalescencia de actualización, registro/recarga real y excepciones. La anomalía del centinela cero de Speedrun y comportamiento de compromiso parcial ante excepción se conservan, sin corrección funcional no autorizada. Las dos pruebas nuevas verifican predecesores exactos, puertos/adapter sin cambio, resolución viva, receptor, argumento, retorno y error síncrono.

La primera CI [52882216062](https://github.com/JJCO2000/videojuegos/actions/runs/52882216062) pasó el alcance, 228 comparaciones y contratos, pero el escaneo estático incluyó dependencias instaladas bajo node_modules (164 errores de parseo léxico en librerías, no en los tres consumidores). Se corrigió **únicamente el orden del workflow**, generando el grafo de fuentes antes de npm ci y realizando el análisis léxico con ese grafo después de instalar. El diff entre candidatos solo cambia ese workflow. La segunda CI pasó todos los pasos. No se modificaron criterios ni se ignoraron errores de código del proyecto.

## Frontera observada

| Indicador | Antes | Después |
|---|---:|---:|
| Fuentes | 743 | 743 |
| Aristas estáticas | 1608 | 1611 |
| Cruces estáticos | 226 | 226 |
| Ocurrencias globales de frontera | 6021 | 6018 |
| Pares de frontera | 1882 | 1879 |
| Ciclos estáticos de archivo | 0 | 0 |
| Importaciones irresolubles / parseo / dinámicos no literales | 0/0/0 | 0/0/0 |
| GameUI directas motor/sistemas | 18 | 15 |
| GameUI directas indebidas | 10 | 7 |
| Protegidas / legítimas | 7/1 | 7/1 |

La SCC combinada candidata de 604 módulos, 52 globales sin resolver candidatos, una exportación no registrada, una publicación múltiple y 2 sitios dinámicos globales se mantienen; no se afirma ausencia universal de dependencias dinámicas. El descenso global neto 6021→6018 coincide con las tres llamadas trasladadas. Conciliación histórica estimada 291−3=288 candidatas estructurales, no recertificación individual ni número de errores.

## Dictamen y siguiente paso

H/J2 certificado. Las referencias R02–R05 (simulación no protegida, paquete I) y R16–R18 (Automator, paquete K) permanecen pendientes. Mantener los sitios temporales/offline protegidos y ensamblaje legítimo. Se recomienda K1: construir la línea base conjunta de las tres referencias Automator, incluyendo importación, parada por no-op, NOTIFY, logs, selección del editor, orden, errores y scripts sintéticos. Luego I, por riesgo del loop y del tiempo. No se inicia ninguno en este corte. Permanecen las otras familias heredadas de 6A; no cerrar P1.1n ni comenzar P1.2.

Limitaciones: escenarios finitos y partidas sintéticas, build diagnóstico con recursos externos y medios bloqueados; regresión offline general aprobada, no todas las rutas de cada comprador o evento. No se certifica build completo, arranque frío o equivalencia universal. [Evidencia resumida](evidencia-paquetes-HJ2-certificacion.json) y run conservan los marcadores exactos; la línea base almacena datos completos, no se duplican snapshots idénticos.
