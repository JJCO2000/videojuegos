# P1.1n — Paquete K1: línea base conjunta Automator (R16, R17, R18)

**Fecha local:** 2026-12-30. **Estado:** línea base certificada; K2 no iniciado. Base exacta `170b29a18f2b89a39dd66ea7fe092ca3600fd3ef`; candidato de evidencia `97cd328811975924147a5d49d94dea1634322800`. [CI 52883811089](https://github.com/JJCO2000/videojuegos/actions/runs/52883811089), job 163718759048, todos los pasos aprobados.

## Alcance y reutilización

Se parte del [dictamen final de frontera](Informe-Revision-Final-P1.1n.md) y [certificación H/J2](Informe-Paquetes-HJ2-Certificacion.md). Se caracteriza el comportamiento de las tres llamadas restantes en Automator, sin cambiar runtime, fórmulas, compilador, guardas, estado, scripts del usuario, UI ni puertos. Se reutiliza el runner de navegador P0.3 (solo I95–I98 mediante filtro temporal en CI, restaurado por cmp/diff exacto), y se conservan los contratos 135/135, 94/94 integraciones, 61 snapshots exactos del árbol runtime idéntico de H/J2. No se afirma que 98 integraciones hayan sido ejecutadas juntas.

| Ref | Archivo relativo a src y línea | Operación actual | Blob |
|---|---|---|---|
| R16 | `sistemas/automatizacion/ejecucion/core/automator/automator-backend.js:220` | `GameUI.notify.automator` | `4619bbac76ece2c51f876d436f7df092b2eb5080` |
| R17 | `sistemas/automatizacion/ejecucion/core/automator/automator-backend.js:826` | `GameUI.notify.error` | `4619bbac76ece2c51f876d436f7df092b2eb5080` |
| R18 | `sistemas/automatizacion/ejecucion/core/automator/automator-commands.js:351` | `GameUI.notify.automator` | `3eb32a87df6cb254a2432cc6e18a7202d0e7d10e` |

Los VM usan las funciones y callbacks reales de los dos archivos (importación, stack/step, compilación del callback NOTIFY, log, parada y selección), con dobles aislados de autoridades externas y reloj determinado. Los casos de navegador usan compilador/parser y proveedor DOM reales, importación codificada y una partida sintética con guardado/recarga. No se crea un nuevo intermediario. El siguiente K2 podrá reutilizar `VisualNotificationPresentation.error` existente; `automator` no está en el puerto actual y es necesaria como operación específica del mismo puerto, sin cambiar mensajes, formatos, duraciones, cola ni estado.

## Pruebas ejecutadas

| Control | Cantidad | Resultado |
|---|---:|---|
| R16 importación: ID libre, contenido, nombre, selección, undo/redo, fallos | 54 | PASS |
| R17 límite no-ops, terminación, aviso/error/log/stop | 40 | PASS |
| R18 NOTIFY: tipo de comillas, contenido, línea, log acotado, fallos | 60 | PASS |
| Total aislado | 154 | PASS |
| I95 importación de scripts, datos adjuntos y fallos | 10 casos | PASS |
| I96 compilación real, límite de no-ops y parada | 11 casos | PASS |
| I97 NOTIFY, comillas, log acotado y continuidad | 7 casos | PASS |
| I98 persistencia y continuación real | 1 caso | PASS |
| Total navegador | 4 escenarios, 29 casos | PASS |
| Errores registrados | 0 | PASS |
| Archivos runtime modificados | 0 | PASS |

## Comportamiento original observado

**R16:** primero AutomatorScript.create guarda objeto (id, nombre y contenido), luego compila y notifica categoría automator (nombre entre comillas), selecciona editor, limpia undo/redo y emite AUTOMATOR_SAVE_CHANGED. En rutas de importación codificada, initializeFromSave registra los scripts después; la importación completa además incorpora selectivamente presets/constantes si no se ignoran. Fixture real duplicó un nombre sin sobrescribir script anterior; los IDs libres se conservan. Texto inválido puede guardarse aunque no compile, mientras el paquete de datos completo malformado se rechaza (false) sin efectos. Aviso DOM con programación 500/2000 ms. Si falla el aviso, el script nuevo ya existe, pero la selección/limpieza/evento no se ejecutan; los fallos posteriores dejan los efectos previos. No introducir rollback no autorizado.

**R17:** step ejecuta hasta 100 instrucciones consecutivas de tipo SKIP_INSTRUCTION en una llamada. Un script de exactamente 100 comentarios y sin más comandos termina sin aviso de error, log ni falsa alarma; con 101 comentarios o 100 comentarios seguidos de NOTIFY se detiene con aviso error, log en línea 101 y stop (stack vacío, PAUSE). Con 99 comentarios y NOTIFY final, ejecuta el aviso en línea 100 correctamente. El aviso de error precede al log y a stop; una excepción síncrona antes de stop deja stack en línea 101 y RUN. No se cambia esa semántica ni el límite. Divisa IP no cambia.

**R18:** la compilación de NOTIFY conserva imagen literal (incluidas comillas simples/dobles, Unicode y vacío). Ejecución: aviso automator → log con línea y timestamp → NEXT_INSTRUCTION (avance del backend); en navegador se comprobó step y update, y el límite del log descarta la entrada más antigua. Si falla el aviso no hay log ni avance; si falla el log, el aviso ya se mostró y el comando permanece pendiente, de modo que reintentar puede mostrarlo otra vez. Mantener este comportamiento en K2. I98 conserva script, editor, modo PAUSE y stack en línea 2 después de guardar y recargar; reanudación registra y muestra solo el segundo NOTIFY, finaliza sin continuar a una instrucción inexistente. No se confunde log transitorio con estado persistido.

## Decisión y siguiente paso

Línea base K1 aprobada. La [evidencia completa](evidencia-paquete-K1-automator-linea-base.json) conserva todos los resultados exactos, [VM](caracterizar-automator-notificaciones.cjs) y [navegador](probe-navegador-automator-notificaciones.cjs). K2: sustituir únicamente las tres llamadas y sus imports, incorporar automator a VisualNotificationPresentation y su adaptador existente, sin nuevo intermediario. Conservar autoridad de datos, textos, comillas, duración, orden, logs y propagación de fallos. Contrastar exactamente 154 observaciones aisladas y 29 casos de navegador (4 snapshots), más regresiones históricas conjuntas, controles estáticos y alcance. No promover a main antes de su aprobación.

Limitaciones: pruebas finitas, VM con dependencias externas controladas; navegador ejecuta compilador real en modo texto y scripts sintéticos, no todas las familias de comandos, edición por bloques ni rutas offline. Se captura programación de temporizadores y DOM, no animación completa en tiempo real. Build diagnóstico con red y medios externos bloqueados. No se certifica build completo ni independencia universal.

**Estado:** K1 cerrado, K2 no iniciado; 15 referencias GameUI (7 indebidas, 7 protegidas y 1 legítima) permanecen, sin avance ficticio en el contador de desacoplamiento. P1.1n sigue abierta.
