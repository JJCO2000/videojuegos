# P1.1n — Corte 6C.3: desacoplamiento síncrono de U01

**Dictamen:** certificado en el alcance de 6C.2 y las regresiones acumuladas. Base `a243a848379b8493cb222f6133b27d469df2cf8e`; candidato probado `ebc60d4d3691f3465f43e97b885e6566026a5848`. [CI exitoso](https://github.com/JJCO2000/videojuegos/actions/runs/52776308561/job/163353598469). [Evidencia completa](evidencia-corte-6C-U01-certificacion.json) y [línea base congelada](evidencia-corte-6C-U01-linea-base.json).

## Alcance y autoridad

Único archivo de ejecución afectado: `src/sistemas/progresion/desbloqueos/core/infinity-upgrades.js` (blob previo `9dd411d63557761082ca3377020c62b0e35a9a44`, posterior `d45f11866facf77f8f922a7eb2ee1a5568b83b97`). Se añadió un import explícito de EventPresentation y se sustituyó exclusivamente la llamada GameUI.update() dentro de purchase(amount=1) por EventPresentation.requestUpdate(). La inversión exacta de estas dos operaciones reproduce byte por byte el blob anterior y se incluye en los contratos históricos. Sin nuevo puerto, adaptador, evento, cola, temporizador, cambio de UI ni cambio en la autoridad monetaria. El puerto y adaptador existentes quedan intactos, resuelven GameUI vivo y preservan su receptor, retorno y excepción. La solicitud permanece síncrona después de bump, débito y contador.

Los 51 casos aislados se ejecutaron antes y después con la misma matriz, usando el puerto y adaptador reales en el candidato; las cuatro caracterizaciones acumuladas arrojaron salida idéntica. Se añadieron tres contratos: reversión exacta, rechazo sin tocar puerto no registrado/compromiso previo si falta registro, resolución del receptor vivo y propagación del mismo objeto de excepción. La sonda de navegador y la línea base certificada no fueron modificadas.

## Contraste de snapshots exactos

Los seis escenarios I40–I45 y cada dato anidado (strings Decimal, cantidades, estados, orden, argumento, trazas y excepción) son idénticos a los de 6C.2. La comparación es de igualdad estricta de estructuras, no de proximidad numérica. La tolerancia usada exclusivamente para la referencia matemática independiente en 6C.2 no se utiliza para equivalencia antes/después.

| Caso | Evidencia |
|---|---|
| I40 guardas | 4 guardas × 3 rutas; sin débito, bump ni update; saldo igual al coste compra correctamente. |
| I41 compras | Individual, lote, TS181, Big Crunch bloqueado/ajuste desactivado, compra alta: mismos resultados. |
| I42 cruce | 2999998→3000001; mismo saldo 8.99999999989e+3000010; bump/debit/update dos veces, un único flush; manual y automático idénticos. |
| I43 cap | Individual n=3299999, saldo 9.9999999999e+6000000; máximo n=3300000, saldo 8.9999999999e+6000000, efecto 1e1000000. Se conserva la asimetría heredada. |
| I44 excepción | Después del débito: 90 IP, contador 1, objetivo 200; excepción preservada, ningún flush. |
| I45 buyMax | Ambos tramos por separado, resultados exactos. |

Se conserva también el redondeo del débito bajo del cruce: 9.999999999999998e+2999998. La asimetría y el redondeo no son regresiones de este cambio ni se corrigen en él.

## Métricas antes/después

| KPI | Antes | Después |
|---|---:|---:|
| Contratos técnicos aprobados | 115 | 118 |
| Integraciones navegador | 45 | 45 |
| Instantáneas U01 exactas | 6 | 6 |
| Instantáneas producción exactas | 6 | 6 |
| Aisladas U01 | 51 | 51 |
| Aisladas producción | 311 | 311 |
| Aisladas monetarias | 650 | 650 |
| Eventos/economía | 12 | 12 |
| Referencias explícitas de módulos | 1594 | 1595 |
| Enlaces estáticos de frontera | 226 | 226 |
| Referencias globales implícitas de frontera | 6045 | 6044 |
| Pares implícitos de frontera | 1896 | 1895 |
| Importaciones core→UI | 34 | 34 |
| Ciclos de módulos prohibidos | 0 | 0 |
| Imports sin resolver / errores análisis / dinámicos no literales | 0 | 0 |
| Dependencias GameUI pendientes de 6C.1 | 24 | 23 |

La diferencia de inventario global contiene exactamente una ocurrencia eliminada (infinity-upgrades.js→ui.js, GameUI, INVERSION_UI); ninguna nueva. La referencia explícita nueva es hacia el puerto de motor, no hacia interfaz. Se conservan los 52 candidatos léxicos sin resolver, 1 candidato export no registrado, 1 sitio de publicación múltiple y 2 sitios globales dinámicos, sin empeoramiento. Conciliación del inventario heredado de 6B.2/6C.1: indebidas candidatas 315→314; progresión/producción 201→200 (161→160 y 40→40); protegidas 584, sin nueva reclasificación semántica de todos los casos.

La CI comprobó su alcance exacto, integridad de dependencias y restauración de la sonda temporal. 118/118 contratos, 45/45 integraciones, 0 errores de página. Ninguna modificación de ejecución fuera del archivo autorizado; datos, original, simulación offline, persistencia, automatización, precios, servicios, UI y otras 23 referencias quedan intactos. No se activó de forma específica el cap de Effarig, no se ejecutó clic DOM manual (sí la autoridad manual y el tick real) ni un arranque frío de producción. No se declara cobertura universal de partidas y contextos no probados.

## Estado siguiente

Quedan 23 notificaciones DOM (21 progresión, 2 producción); cero actualizaciones directas pendientes dentro de este inventario. No intervenirlas en este corte. Recomendación: 6C.4, caracterizar proveedor de notificaciones DOM (inicialización, clases, duraciones, cierre, reintentos, orden y propagación de excepción) antes de desacoplar la primera familia; después N19 según 6C.1. No comenzar P1.2.
