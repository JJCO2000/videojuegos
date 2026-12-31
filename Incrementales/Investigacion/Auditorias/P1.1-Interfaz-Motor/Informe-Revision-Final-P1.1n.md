# P1.1n — Revisión final de frontera motor–interfaz (dictamen de cierre)

**Fecha local:** 2026-12-30. **Resultado:** cierre parcial certificado; P1.1n permanece abierta. G2 y los paquetes A–G están cerrados; no se inicia P1.2 ni ningún cambio runtime. Base exacta `35c3ef131cecebc7c2f80dbf1d815c6c2788fa1b`.

## 1. Cadena de evidencia y alcance

- [Corte 3](Informe-Corte-3.md) define las categorías legítima, indebida estructural y protegida. [Corte 5B.2](Informe-Corte-5B-Certificacion.md) certifica EV01/EC01/EC02/EC03a/b (5/5) y 317 candidatas globales restantes.
- [Corte 6A](Informe-Corte-6A.md) inventaría 203 ocurrencias candidatas de progresión/producción. Las 26 de GameUI se distribuyen en PR-U01/PR-U02 (2), U01 (1), N19 (1), N01/N02 (2), y paquetes A–G (20). El plan agrupado y la evidencia G2 cierran esos 20, no toda la frontera.
- [Evidencia G2](evidencia-paquete-G2-N20-certificacion.json), candidato `891a546045361c78f9600a5a45df12dff35782c0`, [run 52874648998](https://github.com/JJCO2000/videojuegos/actions/runs/52874648998), job 163688337791: todos los pasos success verificados directamente. 133/133 contratos, 90/90 integraciones, 57 snapshots históricos exactos (incluida G1), 0 errores registrados. Marcadores de caracterizaciones A–G y regresiones anteriores conservados. Comparación candidato→main: eliminación de workflow temporal y adición de dos documentos; ningún cambio de código. Por ello se hereda evidencia de ejecución, no se repite.
- [Escaneo final run 52875791862](https://github.com/JJCO2000/videojuegos/actions/runs/52875791862), job 163692110479, candidato `994bb4dfe14ffbf2c55bda62a392ea3d06a7b45e`, todos los pasos success. Reutiliza los escáneres Acorn/Babel y extractor del Corte 3 con npm ci y comprobación diff exacta del laboratorio, benchmarking y copia literal. No reejecuta pruebas funcionales ni altera runtime. Verifica 18 ocurrencias directas GameUI y 0 en progresión, además de reconciliar las filas de 6A.

## 2. KPIs observados en escaneo final

| Indicador | Corte 3 | Corte 5B.2 | Actual |
|---|---:|---:|---:|
| Fuentes | 743 | 743 | 743 |
| Aristas estáticas internas | 1588 | 1592 | 1608 |
| Cruces literales | 226 | 226 | 226 |
| Globales candidatos de frontera | 6052 | 6047 | 6021 |
| Pares direccionales de globals de frontera | 1902 | 1898 | 1882 |
| Ciclos estáticos de archivo | 0 | 0 | 0 |
| Imports irresolubles / parseo / dinámicos no literales | 0/0/0 | 0/0/0 | 0/0/0 |
| SCC combinada candidata (módulos) | 609 | 604 | 604 |
| Referencias GameUI directas progresión/producción (6A) | 26 | 26 | 0 |
| Paquetes agrupados A–G | — | — | 20/20 |

La reducción 6047→6021 es exactamente 26 ocurrencias netas de frontera. Conciliación aritmética de inventario: 317−26=291 candidatas estructurales históricas esperadas; **no** recertificación semántica de 291 sitios ni conteo de bugs. Los escáneres registran 52 globales sin resolver, 1 exportación no registrada, 1 publicación múltiple y 2 sitios globales dinámicos sin aumento respecto a 5B.2. La SCC combinada candidata no equivale a un ciclo de ejecución demostrado.

## 3. Dictamen de las 18 referencias GameUI

Se cotejó el listado G2 con las líneas actuales de los siete archivos a la base exacta y el dictamen Corte 3 por origen/proveedor/símbolo/línea; el escaneo final confirmó las mismas 18. D05=indebida; D04/D07=protegida; D06=legítima. Cada número cuenta una ocurrencia, no necesariamente una operación.

| ID | Archivo (relativo a src) y línea | Operación | Dictamen | Paquete | Evidencia/precaución |
|---|---|---|---|---|---|
| R01 | `motor/estado/core/speedrun.js:151` | `GameUI.notify.success` | INDEBIDA D05 | H | Hito guarda y récord primero; conservar aviso success y fallo posterior al registro. |
| R02 | `motor/simulacion/game.js:86` | `GameUI.update` | INDEBIDA D05 | I | Break/Fix: cambio de estado y eventos previos al update. |
| R03 | `motor/simulacion/game.js:412` | `GameUI.update` | INDEBIDA D05 | I | Almacenar tiempo real y tick de autobuyers antes de update; especial cuidado con tiempo. |
| R04 | `motor/simulacion/game.js:432` | `GameUI.update` | INDEBIDA D05 | I | Pausa speedrun/fin de juego: actualización sin generación; conservar retorno temprano. |
| R05 | `motor/simulacion/game.js:643` | `GameUI.update` | INDEBIDA D05 | I | Tick: GAME_TICK_AFTER antes, lastUpdate y cierre de performance después. |
| R06 | `motor/simulacion/game.js:892` | `GameUI.notify.showBlackHoles` | PROTEGIDA D07 | P | Restaurar bandera de avisos al finalizar simulación. |
| R07 | `motor/simulacion/game.js:904` | `GameUI.notify.showBlackHoles` | PROTEGIDA D07 | P | Suprimir avisos al entrar en simulateTime; no mover sin contrato offline. |
| R08 | `motor/simulacion/game.js:1052` | `GameUI.initialized` | LEGITIMA D06 | L | Inicialización browserCheck en window.onload: composición legítima. |
| R09 | `motor/tiempo/core/black-hole.js:260` | `GameUI.notify.showBlackHoles` | PROTEGIDA D04 | P | Guarda temporal de notificación en fin de activación. |
| R10 | `motor/tiempo/core/black-hole.js:261` | `GameUI.notify.blackHole` | PROTEGIDA D04 | P | Aviso tras cambio de fase y active=false. |
| R11 | `motor/tiempo/core/black-hole.js:268` | `GameUI.notify.showBlackHoles` | PROTEGIDA D04 | P | Guarda temporal al activar. |
| R12 | `motor/tiempo/core/black-hole.js:269` | `GameUI.notify.blackHole` | PROTEGIDA D04 | P | Aviso tras cambio de fase, activaciones y active=true. |
| R13 | `motor/tiempo/core/black-hole.js:376` | `GameUI.notify.blackHole` | PROTEGIDA D04 | P | Aviso de pausa/inversión manual/automática; protección temporal heredada. |
| R14 | `sistemas/automatizacion/ejecucion/core/autobuyers/antimatter-dimension-autobuyer.js:133` | `GameUI.update` | INDEBIDA D05 | J | Compra bulk: IP, bulk, costo y logro anteriores a update. |
| R15 | `sistemas/automatizacion/ejecucion/core/autobuyers/autobuyer.js:150` | `GameUI.update` | INDEBIDA D05 | J | Compra intervalo: costo, intervalo, logros anteriores a update. |
| R16 | `sistemas/automatizacion/ejecucion/core/automator/automator-backend.js:220` | `GameUI.notify.automator` | INDEBIDA D05 | K | Importación script: creación previa, selección y evento posteriores. |
| R17 | `sistemas/automatizacion/ejecucion/core/automator/automator-backend.js:826` | `GameUI.notify.error` | INDEBIDA D05 | K | Guardas no-op: aviso y log antes de stop. |
| R18 | `sistemas/automatizacion/ejecucion/core/automator/automator-commands.js:351` | `GameUI.notify.automator` | INDEBIDA D05 | K | Comando NOTIFY: aviso antes de log y NEXT_INSTRUCTION. |

Blobs de los archivos inspeccionados (SHA exacto):
- `src/motor/estado/core/speedrun.js`: `3bd337d32c8463baa225d15605caad67612e6e42`
- `src/motor/simulacion/game.js`: `1240d6fe9c6380f543c2a5734548be810ffdc454`
- `src/motor/tiempo/core/black-hole.js`: `18f06feb8640624c7a93fb37d8551704715ea7d7`
- `src/sistemas/automatizacion/ejecucion/core/autobuyers/antimatter-dimension-autobuyer.js`: `78c6e2b2deca8483f39e9e1210dc25b4ca5d26ba`
- `src/sistemas/automatizacion/ejecucion/core/autobuyers/autobuyer.js`: `c4da65e13bbf8908c6641d787a950adb43a49b78`
- `src/sistemas/automatizacion/ejecucion/core/automator/automator-backend.js`: `4619bbac76ece2c51f876d436f7df092b2eb5080`
- `src/sistemas/automatizacion/ejecucion/core/automator/automator-commands.js`: `3eb32a87df6cb254a2432cc6e18a7202d0e7d10e`

**Total: 10 indebidas estructurales, 7 protegidas, 1 legítima.** Las siete protegidas no se intervienen: política de preservación de simulación offline y motor temporal (no significa que cada sitio sea imprescindible). La inicialización en window.onload es composición legítima. Ninguna de las diez es por sí sola prueba de fallo matemático; no borrar avisos ni actualizaciones.

## 4. Inventario 6A restante, separado del contador de 18

| Familia | Ocurrencias actuales de las filas históricas |
|---|---:|
| F-formato | 61 |
| N-modal | 42 |
| T-tutorial | 14 |
| U-GameUI-mixto | 0 |
| N-navegacion | 28 |
| N-notificacion | 8 |
| U-estado-ui | 12 |
| M-modelo-config | 10 |
| N-cita | 1 |
| R-editor | 1 |
| **Total** | **177** |

No contar filas como operaciones; el inventario original contiene 114 grupos y 203 ocurrencias. La conciliación por clave origen/destino/símbolo muestra que solo los 16 grupos GameUI (26 ocurrencias) desaparecieron; todas las demás cantidades permanecen. Las 177 son candidatas heredadas, no 177 errores funcionales ni 177 cambios obligatorios. No se reabre su análisis ahora. No sumar 177 y 291; 177 es subconjunto histórico de la estimación global. 10 de las 18 llamadas GameUI son deuda estructural fuera de progresión/producción.

## 5. Criterios de aceptación y decisión

- PASS: 20/20 agrupadas certificadas; 26/26 ocurrencias GameUI originalmente priorizadas de producción/progresión retiradas; mismas funciones delegadas, sin nuevos intermediarios en G2 ni cambio de reglas.
- PASS: 18/18 referencias residuales cotejadas y clasificadas; protección histórica y ensamblaje preservados.
- PASS: 0 cambios de código en esta revisión, controles estáticos sin ciclos de archivo/errores nuevos; evidencia acumulada de ejecución reutilizada por identidad de árbol runtime.
- **NO PASS de cierre global:** 10 inversiones GameUI candidatas pendientes, y otras familias de 6A todavía sin resolución/disposición individual. No confundir cerrar el lote con certificar separación completa. Para cierre global se requiere una decisión explícita por familia (legítima/protegida o desacoplada y contrastada), no exigir arbitrariamente cero referencias de presentación. No se afirma SSOT global ni equivalencia universal. Las pruebas cubren casos finitos, build diagnóstico y offline en escenarios probados; no build completo/arranque frío ni todos los estados posibles.

## 6. Próximo paso recomendado (no iniciado)

Agrupar solo las diez indebidas por operación y dependencia, conservando orden y riesgo:
- H: Speedrun (R01, 1), reutilizar success; idempotencia, guardas, registro, fallo de aviso.
- J: Autobuyers (R14/R15, 2), reutilizar EventPresentation.requestUpdate; aprovechar caracterizaciones PR-U01/U02 para compra, coste, límites, logros, orden y actualización; no trasladar fórmulas.
- K: Automator (R16–R18, 3), error y notificación específica; reutilizar error; añadir automator al puerto existente **solo si la línea base lo justifica**. Preservar scripts, mensajes, log, selección, parada y continuidad.
- I: Simulación no protegida (R02–R05, 4), requestUpdate; alto riesgo por loop, tiempo real almacenado, pausa y orden lastUpdate; baseline separada y verificar cadencia/offline sin modificar los siete sitios protegidos.

Prioridad propuesta H/J en una entrega de caracterización con subfamilias independientes, seguida por K e I según riesgo. Después retomar las otras familias del inventario 6A y conciliar las demás candidatas globales; no se inicia ningún paquete en esta revisión.
