# P1.1n — Paquetes H/J: línea base conjunta (R01, R14, R15)

**Fecha local:** 2026-12-30. **Estado:** línea base certificada; desacoplamiento no iniciado. P1.1n permanece abierta. Base exacta `48e8c7ae8aae1f1db7fcfdf18974e1e171afa21e`. Candidato de evidencia `cbe98f10ba09fbfb67d6914de4219d8dc5ed58fc`. [CI 52877267966](https://github.com/JJCO2000/videojuegos/actions/runs/52877267966), job 163697058735, todos los pasos success.

## Alcance

Se reutiliza el dictamen de [revisión final](Informe-Revision-Final-P1.1n.md), los contratos de notificaciones y las caracterizaciones de compras/actualización de Corte 6B. La ejecución original se conserva literalmente; no se cambia economía, fórmulas, estado, guardas, notificaciones, adaptadores, dependencias ni partidas del usuario. Tres referencias de las diez pendientes. La prueba aislada usa VM y dobles explícitos de autoridades externas; el navegador ejecuta el código real, Decimal, logros y DOM, y registra el estado y el orden. El runner histórico se ajustó temporalmente **solo en CI** para I91–I94 y se restauró por cmp/diff exacto. No se reejecutan las 90 integraciones anteriores porque el árbol de ejecución no cambió.

| Ref | Archivo relativo a src | Operación actual | Blob base |
|---|---|---|---|
| R01 | `motor/estado/core/speedrun.js:151` | `GameUI.notify.success` | `3bd337d32c8463baa225d15605caad67612e6e42` |
| R14 | `sistemas/automatizacion/ejecucion/core/autobuyers/antimatter-dimension-autobuyer.js:133` | `GameUI.update` | `78c6e2b2deca8483f39e9e1210dc25b4ca5d26ba` |
| R15 | `sistemas/automatizacion/ejecucion/core/autobuyers/autobuyer.js:150` | `GameUI.update` | `c4da65e13bbf8908c6641d787a950adb43a49b78` |

El puerto existente `VisualNotificationPresentation.success` ya representa el aviso H y `EventPresentation.requestUpdate` las dos solicitudes J. La implementación futura debe reutilizar ambos sin modificar su fábrica ni crear estado o cola. No se unifican los algoritmos bulk/intervalo: son operaciones distintas.

## Resultado de pruebas

| Control | Cantidad | Resultado |
|---|---:|---|
| H Speedrun: matriz activa/requisito/registro/redondeo/fallo y reintento | 48 | PASS |
| J Bulk: límite/ilimitado, saldo, fallo en compra/logro/update | 72 | PASS |
| J Intervalo: tope/compra/gratis/velocidad, saldo y fallos | 108 | PASS |
| Total aislado | 228 | PASS |
| I91 Speedrun real y evento registrado | 8 acciones | PASS |
| I92 Bulk: IP, logros, excepciones | 8 acciones | PASS |
| I93 Intervalo: IP, logros, compra gratis y cola | 9 acciones | PASS |
| I94 Guardado y recarga real | 1 acción | PASS |
| Total navegador | 4 escenarios, 26 casos | PASS |
| Errores de navegador registrados | 0 | PASS |
| Runtime modificado | 0 archivos | PASS |

I91–I94 se agregan a la evidencia acumulada **sin afirmar que los 94 escenarios fueron ejecutados juntos**. La evidencia G2, 133/133 contratos, 90/90 integraciones y 57 snapshots exactos, sigue aplicando al mismo árbol runtime. La próxima implementación deberá ejecutar regresión conjunta y contrastar literalmente esta baseline antes de promover.

## Observaciones de comportamiento real

- R01: la guarda requiere speedrun activo, requisito satisfecho (en tryComplete) y registro previo 0. Se guarda primero Math.round(realTimePlayed); después aviso success con nombre del catálogo, DOM real y dos temporizadores 500/2000 ms. 1234.875→1235; 0.5→1. El evento registrado BREAK_INFINITY efectivamente guarda 2346 para 2345.6. Se conserva el registro ajeno y no cambia la divisa. **Riesgo anterior:** 0.49→0 conserva el centinela no alcanzado; reintento avisa otra vez. Si falla el aviso con registro no cero, permanece guardado el tiempo y no se reintenta automáticamente.
- R14: límite 512; con logro 61 se considera ilimitado y la compra se omite. Saldo 2/coste 3: sin mutación. Saldo 3/coste 3: saldo 0, bulk 1→2, coste 3→8. Bulk 300→512, otros compradores al tope, desbloquea logro 61 real y su aviso success antes de update. La fórmula de coste es ceil(2.4*coste), no la del intervalo.
- R15: si intervalo base <=100 no actúa, si pago rechazado no cambia datos. Compra con saldo 3 y coste 3: saldo 0, intervalo 1000→600, coste 3→6. Gratis: sin débito pero sí cambia coste/intervalo. Fixture de cierre 101→100 activa logros reales 52/53 y sus avisos antes de update. La mejora existente de velocidad divide el intervalo efectivo por dos (VM). El límite usa intervalo base. maxIntervalForFree desde 1000 hace 5 actualizaciones sin débito, coste 3→96, intervalo 100; una sola descarga de cola UI, sin nueva cola.
- Para J, secuencia directa: purchase (excepto gratis) → mutación económica y datos → intento de logro(s) → update síncrono → flush diferido. Excepción en compra: sin cambios; excepción en logro/update: saldo y datos ya comprometidos permanecen, sin revertir. Se preserva este riesgo, no se corrige en el desacoplamiento.
- I94 persiste y recarga récord 2346, IP 97, bulk 2, coste 16 e intervalo 600. Ninguna pérdida observada en ese caso sintético.

## Criterios y decisión

La línea base focal pasa; los resultados exactos se guardan en [evidencia](evidencia-paquetes-HJ-linea-base.json), con los [arneses VM](caracterizar-speedrun-autobuyers.cjs) y [navegador](probe-navegador-speedrun-autobuyers.cjs). El próximo paso propuesto H/J2 sustituye únicamente las tres referencias por las operaciones existentes y sus imports; conserva argumentos, receptor vivo, retorno, orden, errores, duración, idempotencia original, cola y mutaciones. Contrastar exactamente los 228 casos y 26 casos de navegador, exigir regresiones acumuladas y revisión de diff/controles estáticos antes de aprobar. No cambiar los puertos si no es necesario.

Limitaciones: no es equivalencia universal; los VM contienen dobles, el navegador usa partidas sintéticas y build diagnóstico con recursos externos bloqueados. Capturamos programación de temporizadores y DOM, no toda la animación en tiempo real. No se certifican todos los compradores derivados, todas las rutas upstream, todas las combinaciones offline ni build completo/arranque frío. Los riesgos observados no se convierten en arreglos no autorizados.

**Estado:** H/J línea base certificada; H/J2 NO iniciado. Las 18 referencias GameUI permanecen (10 pendientes, 7 protegidas, 1 legítima). Ningún avance ficticio en conteo de desacoplamiento: 20/20 A–G cerradas, 26/26 priorizadas de progresión/producción cerradas; P1.1n abierta.
