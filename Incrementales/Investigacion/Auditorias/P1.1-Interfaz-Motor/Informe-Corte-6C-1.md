# P1.1n — Corte 6C.1: auditoría semántica de las 24 referencias GameUI

**Estado:** inspección documental 24/24, no desacoplamiento. Base exacta `2e91ae8c1056b243d677f6724f84e2393b637500` (main al iniciar). Se concilió inventario [6A](inventario-corte-6A.tsv) con [certificación 6B.2](Informe-Corte-6B-Certificacion.md), excluyendo las dos ocurrencias ya resueltas de tickspeed y replicanti. Las 24 referencias se comprobaron directamente en 14 archivos y sus blobs actuales; no se reauditan las otras familias P1.1n. La comparación con `63fd26fb583f22d5701e8861d5d2c61fde934cad` muestra 28 commits, 15 archivos de diff acumulado; ninguno de los 14 consumidores ni de ui.js, notify.js, presentation-ports.js y presentation-adapters.js fue modificado. [Inventario por sitio, con SHA, guarda, efectos, riesgos y pruebas propuestas](inventario-corte-6C-GameUI.tsv).

## Conciliación y clasificación

| Operación | Progresión | Producción | Total |
|---|---:|---:|---:|
| notify.error | 6 | 2 | 8 |
| notify.success | 8 | 0 | 8 |
| notify.reality | 3 | 0 | 3 |
| notify.infinity | 1 | 0 | 1 |
| notify.blackHole | 2 | 0 | 2 |
| notify.strike | 1 | 0 | 1 |
| update | 1 | 0 | 1 |
| dispatch directo | 0 | 0 | 0 |
| **Total** | **22** | **2** | **24** |

Se trata de 23 notificaciones (21 progresión + 2 producción) y una actualización de progresión. 20 avisos utilizan duración por defecto de 2000 ms, uno 7000 ms y dos 10000 ms; la actualización no tiene duración. Conteo de sitios léxicos, no número de notificaciones que se emiten en una partida. No hay llamada directa GameUI.dispatch ni lectura funcional de propiedades de estado dentro de estas 24; hay efectos funcionales adyacentes que deben permanecer en su orden.

Riesgo propuesto por **alterar el flujo**, no severidad de un error existente: alto 20, medio 3, bajo 1. Alto por saldo/estado/automatización/eventos/retornos o control posteriores; medio por guarda, formato, descripción o repetición condicional; bajo por la rama de rechazo sin escritura de rifts. Todos siguen pendientes de línea base. No se infiere ausencia de bugs por inspección.

## Autoridad del proveedor

`src/interfaz/proyecciones/core/notify.js:1–37` crea un nodo DOM con clase y contenido, espera/reintenta 500 ms solo si GameUI no está inicializado, añade al contenedor, programa animación de entrada y salida, y permite cerrar con clic. Devuelve undefined en la implementación actual. No escribe directamente player ni divisas. Es una autoridad de presentación, pero el llamado es síncrono y puede fallar en DOM, formato u otra autoridad. No convertir el aviso en evento diferido adicional, deduplicar, cambiar estilo/duración, trasladar argumentos para reevaluarlos después ni silenciar errores; preservar comportamiento antes de inicialización, reintentos, receptor y resolución viva. El texto se evalúa en el consumidor antes del llamado; el formato actual se mantiene intacto en esta fase.

`ui.js:111–159` tiene autoridad sobre update y cola de eventos. EventPresentation.requestUpdate() ya delega a ella con misma resolución viva, sin cola adicional. El puerto específico AutobuyerNotificationPresentation del Corte 5B opera sobre disparadores de pestaña persistentes; no equivale a las 23 notificaciones DOM. No reutilizarlo impropiamente. Ningún puerto nuevo creado en 6C.1.

## Inventario y orden funcional

Rutas completas y líneas exactas en TSV. Cada ID es una ocurrencia; las familias contienen varias ramas, no necesariamente ejecuciones sucesivas.

| Familia | IDs / fuente | Efecto y condición a conservar |
|---|---|---|
| GLIFOS (producción) | N01–N02 glyph-core.js:824,827 | Sin espacio usa modal y retorna sin GameUI. Rama límite no agrega; otra agrega antes de avisar. Ambas usan estilo error aunque una comunica éxito; no corregir diseño incidental. |
| LOGROS | N03–N04 normal-achievement.js:72,74; N05 secret-achievement.js:41 | Bit antes; auto/manual distinto. Steam solo manual después del aviso; récord speedrun, caché y evento después. Secreto: bit antes y evento después. No tocar integración comercial/externa. |
| MEJORAS | N06 imaginary-upgrades.js:88, N08 reality-upgrades.js:89 | Guarda y bit de requisito antes, bloqueo del jugador se libera después. |
| IC | N07 infinity-challenges.js:157 | Umbral y bucle de desafíos, clearTrigger→aviso 7000ms→tryTrigger. `currency.js:203–217` llama antes de EC03 y asignación de AM; excepción puede interrumpirlas. Protege esa secuencia y reejecuta EC03; no tocar el setter ni el disparador. |
| IP_MULT | U01 infinity-upgrades.js:186 | Compra condicionada, bump opcional, débito geométrico y contador antes del update. buyMax puede comprar ambos tramos y solicitar dos updates. |
| ESTUDIOS | N09–N11 time-studies.js:7,61,99 | N09 retorna booleano y puede ser llamada antes/después de commits; N10/N11 retornan arreglo parcial, preservar rutas y posición. No tocar algoritmo ni costes. |
| V | N12–N14 V.js:87,135,195 | Bucle con aviso por nivel después de completions, antes del total/citas; N13 hook tras bit (BitUpgradeState.unlock); N14 bit antes y cita después, 10000ms. |
| NAMELESS | N15–N16 enslaved.js:174,290 | Revalidación y stop antes de aviso, cita después; ajuste de zeroHintTime antes de aviso 10000ms y bit de progreso después. No alterar automator ni tiempo. |
| SINGULARITY | N17–N18 singularity.js:286,287 | Listener RESET_AFTER, reset/monedas previos; 0 avisos si cero hitos, uno singular o agregado en caso contrario; lastNotified se asigna después y reinicia en GAME_LOAD. |
| RIFTS | N19 rifts.js:145 | Rechazo cuando inactiva y 2 activas; ninguna escritura en esta rama; otra conmuta sin emitir aviso. |
| STRIKES | N20 strikes.js:40 | Bit se activa por hook heredado; aviso antes de abrir rifts, reset especial id5, navegación y evento. No tocar esos efectos. |
| TERESA | N21–N23 teresa.js:109,112,119 | Compra base debita/incrementa contador, hook reembolsa si lleno o genera glifos; aviso después del efecto y antes del update genérico. Preservar cantidades, RNG, reembolso y estado parcial si falla. |

Total 24/24. Los 14 archivos se leyeron completos y se localizaron exactamente las 24 ocurrencias esperadas. Se revisaron además proveedores, clase BitUpgradeState, RebuyableMechanicState, setter de AM, configuración ipMult y consumidores manual/auto seleccionados. No se ha ejecutado todavía una línea base de estas 24 ni se declara pureza de todos los efectos transitivos.

## Siguiente paquete propuesto: C6C.2 — línea base U01 (IP multiplier)

Prioridad de **intervención** por reutilización de contrato conocido y alcance de una sola ocurrencia; no por ser de riesgo económico bajo. Es la única actualización restante entre las 24 y reutiliza el puerto existente. Las otras 23 necesitan caracterizar notificaciones DOM antes de diseñar su frontera. No añadir un puerto genérico de avisos y cambiar todos a la vez.

Fuentes U01 (rutas relativas a src):
- `sistemas/progresion/desbloqueos/core/infinity-upgrades.js:136–207`: coste, escalas, cap, Achievement 41, Pelle, purchase(amount=1), buyMax. Si TS181 no está comprada, bumpAmount(2^amount) antes del débito; luego contador y update. Return undefined tanto rechazo como éxito. buyMax usa dos if independientes, no else.
- `datos/dominios/progresion/core/secret-formula/infinity/infinity-upgrades.js:214–225`: umbral 1e3000000, cap de coste 1e6000000; efecto llega a cap propio al alcanzar 3300000 compras; cap de Effarig. Verificar diferencia entre cap de coste y cap del efecto, sin cambiar fórmulas.
- `interfaz/componentes/tabs/infinity-upgrades/IpMultiplierButton.vue:36–37` y `sistemas/automatizacion/ejecucion/core/autobuyers/prestige-currency-multiplier-autobuyer.js:20–21`: ambos buyMax, misma autoridad; no modificar UI ni automatizador.

Línea base requerida: compra por defecto, lote válido, bloqueos Achievement/Pelle/cap/insuficiente, igualdad saldo-coste, TS181 presente/ausente, bump con receptor y argumento correctos; snapshots Decimal de saldo, coste, contador, efecto y objetivo autobuyer; compra y buyMax a ambos lados del umbral y atravesándolo, cap de coste/efecto, retención de saldo, cantidades exactas; comparar llamada manual y tick auto, dos solicitudes y un flush si dos tramos, ninguna en rechazos, excepción en update después del débito/contador. No probar lotes inválidos como si fueran contrato público: la función tiene precondición de tramo documentada. Verificar el cap y cualquier fixture antes de afirmar alcance, guardar valores observados, repetir suite acumulada 115 contratos, 39 integraciones, 311 producción, 650 EC03 y 12 eventos/economía. Solo después intervenir U01 (6C.3 propuesto).

Fases de avisos posteriores (no autorizadas como implementación en este corte): primero línea base del proveedor DOM con inicialización, clases, tiempo, clic, reintentos y excepción; luego subpaquete acotado N19, rechazo aislado; agrupar por cada familia funcional y verificar guardas/retornos; IC, Singularity, logros y flujos de reset últimos por orden funcional y posible offline. No modificar ni reabrir áreas protegidas sin delimitación explícita.

## Estado y KPIs de 6C.1

24/24 sitios identificados e inspeccionados, 14/14 fuentes, 23 notificaciones y 1 update; 0 cambios de ejecución, 0 dependencias resueltas. Inventario global heredado del 6B.2: 315 indebidas candidatas, 201 de progresión/producción (161/40), 584 protegidas, 6045 ocurrencias globales de frontera. No se reescaneó grafo ni reejecutó CI, porque no se altera fuente. Las pruebas previas son evidencia histórica, no certificación de cambios nuevos. No se certificó build completo/arranque frío. P1.1n sigue abierta. No comenzar P1.2.
