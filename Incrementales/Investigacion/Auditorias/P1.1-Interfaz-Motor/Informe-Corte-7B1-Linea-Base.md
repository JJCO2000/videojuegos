# P1.1n — Corte 7B.1: línea base conjunta de avisos de pestañas y mensajes de Automator

**Estado: línea base certificada en los escenarios ejecutados; 7B.2 no iniciado.** Fecha local: 2026-12-31. Base exacta `a4f09428f4df321db016a2555453e04b33e83f8c` (Corte 7A). Candidato CI `125dcdf47aa007c4d56720c13197849fce77c092`. [CI 52922114061](https://github.com/JJCO2000/videojuegos/actions/runs/52922114061/job/163844460762), conclusión success, todos los pasos aprobados. No se modificó código de ejecución.

## 1. Alcance y trazabilidad

34 referencias de 16 grupos del inventario 7A: B=12 y F=22. Las 34 se ejecutaron en VM y registraron por símbolo, línea y columna de llamada (32 claves de línea/símbolo; G022 dos llamadas por línea 336/395). Se verificaron 20 blobs de consumidores/proveedores y soporte contra la base, y todos los recuentos contra la matriz 7A. Ninguna referencia se elimina todavía; 281 pendientes históricas permanecen, de las 182 candidatas a intervención firme. La línea base no cambia la clasificación ni cierra P1.1n.

| Grupo 7A | Símbolo | Líneas | Referencias |
|---|---|---|---:|
| G005 (B) | TabNotification | 85 | 1 |
| G009 (B) | TabNotification | 152 | 1 |
| G010 (B) | TabNotification | 85 | 1 |
| G011 (B) | TabNotification | 98 | 1 |
| G018 (F) | format | 54, 65, 68, 73, 176, 181, 379 | 7 |
| G019 (F) | formatInt | 172 | 1 |
| G020 (F) | quantify | 172 | 1 |
| G021 (F) | quantifyInt | 120, 128, 442, 639, 755 | 5 |
| G022 (F) | format | 336 ×2, 395 ×2 | 4 |
| G024 (F) | format | 113, 134, 161 | 3 |
| G025 (F) | formatInt | 215 | 1 |
| G053 (B) | TabNotification | 101, 102, 113 | 3 |
| G055 (B) | TabNotification | 157, 159 | 2 |
| G059 (B) | TabNotification | 112 | 1 |
| G065 (B) | TabNotification | 48 | 1 |
| G100 (B) | TabNotification | 19 | 1 |

## 2. Pruebas y evidencias

| Indicador | Resultado |
|---|---:|
| Casos aislados B (proveedor y consumidores) | 58/58 |
| Casos aislados F (formato, diagnóstico, ejecuciones y plantillas) | 125/125 |
| Total aislado | 183/183 |
| Ubicaciones ejercitadas | 34/34 |
| Llamadas directas observadas | 170 (51 B / 119 F) |
| Excepciones sentinel previstas y contrastadas | 16 (14 B / 2 F) |
| Errores inesperados aislados | 0 |
| Contratos anteriores ejecutados C5B-02/03/04, HJ2-02, K2-02 | 5/5 |
| Navegador real I104–I105 | 2/2 |
| Errores de página | 0 |
| Runtime modificado | 0 archivos |

Se capturaron estados antes/después, argumentos, retorno, secuencia de efectos, errores, mensajes y scripts exactos en `src/pruebas/contratos/corte-7b-linea-base.json`. Se repitió la comparación local Node 24 y en CI Node 22 con SHA-256 idéntico de JSON canónico `92e463f7a1396007591f801d10495f22269ec1c7014686b9371c7c9c48999cc8`. Ejecutar desde Arquitectura-Objetivo: `node src/pruebas/contratos/corte-7b-linea-base.cjs`. `--capture` exige blobs originales y 34 ubicaciones; no recapturar tras cambios. `--compare-behavior` conserva los snapshots sin exigir ubicación antigua, después de adaptar exclusivamente el harness para cargar/delegar los nuevos contratos.

I104–I105 reutilizan el runner histórico P0.3 y build diagnóstico, temporalmente filtrado y restaurado por cmp. Solo se ejecutaron esos dos escenarios; no se afirma haber ejecutado 105 integraciones en una sola corrida. Evidencia I2 previa: 139 contratos, 103 integraciones, 70 snapshots, 0 errores de página, offline PASS. Sigue aplicando por identidad del runtime, no por nueva ejecución.

## 3. B — Avisos de pestañas

- `TabNotification.tryTrigger()` comprueba condición y bit existente; añade solo subtabs no activas, activa bit persistente y desoculta tab/subtab. La subtab activa no recibe indicador, pero sí se marca el disparo. `clearTrigger()` limpia el bit específico y elimina únicamente sus claves del Set. Abrir una pestaña reconoce el indicador sin borrar el bit (caso VM con disponibilidad controlada). No se trata de un toast ni debe reemplazarse por `success()`.
- G005: guardas maxedInterval y reto activo; maxInterval/logro antes de invertir player.break; luego trigger y eventos BREAK/FIX y update. La falla en el trigger conserva cambio previo; no introducir rollback.
- G009/G011: super.reset() primero; milestones/perks conservan autobuyers, si no se reinician datos y se limpia newAutobuyer. G010 ejecuta super.upgradeInterval antes de disparar breakInfinity.
- G053: actualización de Reality, efectos previos y secuencia clear→try de Lai'tela para 15–19; 25 dispara Pelle. G055: al superar umbrales, por cada IC: clear→aviso infinity de 7000 ms→try; una excepción interrumpe el flujo sin deshacer operaciones previas. G059: completa bit y logros antes del clear; invalidación de caché después. G065: desbloqueo Dilation y TP preceden trigger; registro y coste ocurren después. G100: clear solo en primera finalización IC; continua complete/updateChallengeTime y política retry; retos normales quedan fuera.
- I104 (real): bits 65536→65544, aviso challengesinfinity añadido y desocultado; tras reconocer indicador, repetir no lo agrega hasta clear; clear 65544→65536 mantiene realityglyphs, retrigger restaura 65544. El save serializado conserva ambos avisos y bits. No se realizó recarga nueva en este escenario.

## 4. F — Automator

- G018 comparación distingue cadena/moneda de numérico; precisión (2,2), registros Infinity/Eternity/Reality y completions; texto de configuración de autobuyer y diagnóstico de duración. G019/G020: límite de duración >1000 segundos usa formatInt sin unidad en ese texto; hasta 1000 usa quantify segundo(s). Se conserva esta asimetría original. Cambios en mode/time/xHighest/rm ocurren antes de log; falla en formato/log no debe introducir rollback.
- G021: tips por milestones y mensajes de compra parcial/carga parcial de estudios, singular/plural, línea y estado WAIT/NEXT. G022: rutas de validación del compilador tienen diferente límite inferior (study list permite 0, eternityChallenge requiere 1); no unificar validación con este trabajo. Formato de extremos 1 y 12 exacto.
- G024/G025: NOTIFY dentro del script y advertencia >5 completions sí dependen del formato corriente; `ScriptTemplate.format` numérico de instrucciones es independiente de notación. Los scripts completos se registraron, no solamente el mensaje. I105 prueba el compilador real con ambos errores por ID 13, cuatro plantillas por notación Scientific/Standard. El resumen de notificación de Climb EP de un millón cambia de 1e6 a 1 M, pero la instrucción de comparación conserva 1.00e6. Warnings exactas conservadas. El valor de umbral producido por Grind Eternities pertenece al fixture original registrado, no es una corrección matemática ni se declara defecto con evidencia insuficiente.

## 5. Reglas para 7B.2 y limitaciones

1. El proveedor de pestañas conserva condición, catálogo, bits, Set y visibilidad. Ya existe `AutobuyerNotificationPresentation.refresh()` (clear+try). No usar indiscriminadamente refresh para operaciones que solo limpian o disparan; si se amplía/reutiliza el contrato debe mantenerse el orden y receptor vivo, incluidas operaciones existentes y excepciones. No crear un puerto por aviso.
2. El formateador es la única autoridad de representación; `VisualNotificationPresentation` es entrega DOM, no un formateador ni compilador. Mantener un contrato síncrono para formato, reutilizar autoridad actual sin duplicar traducción, valores, notación o reglas; no modificar `ScriptTemplate.format` ni funciones matemáticas. Mantener datos, mensajes, líneas, espacios y orden de las llamadas.
3. Comparar exactamente los 183 registros y los 2 snapshots reales, volver a ejecutar los contratos relevantes y regresión acumulada requerida por el riesgo. No tocar 34 referencias de una sola operación ciega: mantener B y F como subfamilias de un corte común, validar separadamente antes de integrar.
4. VM: usa fragmentos/módulos reales, dobles explícitos de Decimal/notación y autoridades externas. No reproduce todo el juego ni la economía; I105 usa las bibliotecas y el parser reales, I104 persistencia real. No todas las 34 ubicaciones se ejecutaron en navegador. No se afirma SSOT global ni preservación universal de estados. No se ejecutó la regresión histórica completa de nuevo. No se tocaron partidas del usuario, compras, recursos o fórmulas.

Evidencia: [matriz y navegador](evidencia-corte-7B1-linea-base.json), [sonda real](probe-navegador-corte-7b.cjs), [trazas aisladas](../../../Laboratorio/Arquitectura-Objetivo/src/pruebas/contratos/corte-7b-linea-base.json). El workflow temporal fue eliminado tras éxito; historial auditable por el commit CI y run.
