# P1.1n — Corte 6A: inventario y priorización de progresión y producción

## Propósito y alcance

Continuación de la certificación del Corte 5B.2, base exacta `63fd26fb583f22d5701e8861d5d2c61fde934cad` (main al iniciar). Este corte es documental: no cambia código de ejecución, reglas, configuración, estado guardado, interfaz ni pruebas históricas. No abre P1.2, automatización, áreas comerciales, red, persistencia o simulación protegida. No repite P1.1m ni la auditoría de eventos/economía.

## Conciliación reproducible

Fuente: `dictamen-frontera.tsv` del Corte 3, conservada en el commit base. Filtrar filas cuyo dictamen es INDEBIDA y cuyo origen comienza por `src/sistemas/progresion/` o `src/sistemas/produccion/`, sumar el campo referencias (no contar filas como llamadas). Se obtuvieron 114 filas GLOBAL, 203 ocurrencias, 41 archivos origen y 11 archivos destino candidato. Los dos subsistemas conservan 161 y 42 ocurrencias, respectivamente. La comparación entre el commit de escaneo `1796ee218d198314791deb8a96eaedaca2d8969c` y la base 5B.2 muestra 39 commits y ningún archivo modificado de estas dos zonas ni sus 11 proveedores candidatos. Por tanto se hereda este subconjunto sin recontar todo el grafo. El inventario detallado `inventario-corte-6A.tsv` conserva las ocho columnas originales y añade familia, grado de evidencia, ruta y nota. El término INDEBIDA es un dictamen estructural heredado, no un error de cálculo confirmado.

| Familia candidata | Progresión | Producción | Total |
|---|---:|---:|---:|
| Formato/notación D08 | 51 | 10 | 61 |
| Modales D05 | 29 | 13 | 42 |
| Navegación D05 | 27 | 1 | 28 |
| GameUI (mixto) D05 | 22 | 4 | 26 |
| Tutorial D05 | 0 | 14 | 14 |
| Estado UI D05 | 12 | 0 | 12 |
| Modelo/configuración D10 | 10 | 0 | 10 |
| Notificación de pestaña D05 | 8 | 0 | 8 |
| Representación/editor D09 | 1 | 0 | 1 |
| Citas D05 | 1 | 0 | 1 |
| **Total** | **161** | **42** | **203** |

D05=131; D08=61; D09=1; D10=10. De las 203, se leyeron sitios de 41 ocurrencias con foco en producción GameUI, tutorial, estado UI y D09/D10; las 162 restantes tienen clasificación de familia basada en símbolo candidato, no inspección semántica exhaustiva. Las dos referencias por llamada Tutorial + TUTORIAL_STATE cuentan como dos ocurrencias, no dos operaciones. No sumar las 203 como errores ni como objetivos obligatorios de eliminación.

## Hallazgos semánticos y riesgo

- Producción GameUI: cuatro ocurrencias, pero solo dos actualizaciones de vista. Las otras dos son avisos `notify.error` en glyph-core.js:824,827, con condición y formato distintos; no deben enrutarse por update.
- Tutorial: los siete sitios de llamada (14 ocurrencias) en dimboost.js:229, galaxy.js:157,178, tickspeed.js:54,68 y antimatter-dimension.js:170,171 llaman turnOffEffect. El proveedor tutorial.js:56–59 consulta player.tutorialState y escribe player.tutorialActive y ui.view.tutorialActive. No es una simple animación; exige conservar autoridad y persistencia.
- Estado UI: ec-time-study.js:21,23,27,32 utiliza el intervalo de doble clic de 750 ms y puede iniciar un desafío. game-end.js:46 utiliza el progreso modal como condición para marcar el final. reality.js:148 usa shiftDown en la confirmación y 486,512,527,530 gestiona progreso de una simulación con intervalos. No intervenir estos últimos flujos hasta separar semánticamente la protección existente; no reclasificar ni modificar el inventario global en este corte.
- D09/D10: reality.js:222 actualiza representación en reset y :230 aplica tema a animación. ra.js:426–444 usa tema y colores para presentación. new-game.js:37 desbloquea aspecto, :82–83 proyecta configuración, :91 restaura tema; no tratar todos los accesos como consultas visuales intercambiables. Verificar reinicios, configuración persistida y orden.
- Formato (61), modal (42), navegación (28), notificación (8), cita (1) y GameUI de progresión (22): agrupar para líneas base posteriores, pero todavía no se ha comprobado cada consumidor ni la pureza de su destino. Formato debe conservar preferencias y precisión; modal/navegación pueden involucrar confirmación, callbacks o estado; notificación puede tener disparadores persistidos. No convertir automáticamente a una cola asíncrona ni crear un puerto genérico.

## Orden de intervención propuesto

1. C6B.1: caracterizar antes de tocar las dos llamadas de actualización de producción identificadas abajo. C6B.2: únicamente si la línea base es satisfactoria, sustituir esas llamadas por el puerto ya existente.
2. Analizar otros efectos GameUI (24 ocurrencias), distinguiendo avisos y actualización/despacho de eventos. Subpaquetes independientes; no extender por nombre del símbolo.
3. Formato/notación, avisos/citas, navegación y modales: caracterizar por operación, separando consultas puras, comandos y confirmaciones. No modificar lotes de 61/42 a ciegas.
4. Tutorial, estado UI, modelo/configuración y editor: prioridad alta de investigación por posible autoridad de estado y reinicio; modificación pospuesta hasta resolver sus invariantes. Simulación protegida queda fuera.

## Paquete inicial C6B (2 ocurrencias; no implementado)

| ID | Archivo en src/sistemas/produccion/multiplicadores/core | Operación | Punto de llamada |
|---|---|---|---|
| PR-U01 | tickspeed.js:48–62 | buyTickSpeed | :60, después de débito, contador, registro temporal, requisito y condición de desafío; antes de retornar true |
| PR-U02 | replicanti.js:305–322 | ReplicantiUpgradeState.purchase | :315, después de débito, baseCost, value y decremento de desafío cuando corresponde; antes de retornar; llamado también en autobuyerTick |

Proveedor vigente `src/interfaz/proyecciones/core/ui.js:120–159`: update solicita UPDATE; el despacho usa flushPromise y agrupa llamadas antes del vaciado de la cola. `EventPresentation.requestUpdate()` en `src/motor/comandos/core/presentation-ports.js` y su adaptador en `src/interfaz/proyecciones/core/presentation-adapters.js` llaman al GameUI.update existente, sin cola nueva. Esto permite reutilizar un contrato certificado anterior, pero no sustituye la prueba sobre estos compradores.

Línea base requerida (C6B.1):
- Compra no disponible/no asequible o no comprable (cap, límite de desafío): sin débito, sin cambio de contadores ni actualización solicitada; preservar retorno y excepciones.
- Compra válida: snapshots anterior y posterior de divisa, coste, cantidad/valor, registros, requisitos, condiciones de desafío y tutorial relevante, con Decimal y estado controlados; verificar orden de mutaciones y la llamada única por compra exitosa.
- Replicanti: cubrir subtipos y compra repetida por autobuyer; débito y límites exactos, mismo número de solicitudes y coalescencia de la cola de UI.
- Tickspeed: compra individual normal y desafíos 2/9, condiciones de tutorial, retorno true/false; no tocar buyMaxTickSpeed ni sus otras referencias.
- Comparar antes/después con mismas semillas, estado y tiempo controlado, trazas y error propagation. Verificar que el adaptador registrado precede a las llamadas y conservar receptor/argumentos. No introducir await, fallback silencioso ni estado nuevo.
- Ejecutar regresión acumulada de contratos y navegador (incluida la suite EC03) y escaneo de frontera; al implementar se esperan 2 ocurrencias candidatas menos (203→201, 317→315 globales), solo si el escáner lo confirma; no exigir baja falsamente si cambian criterios. Sin ciclos estáticos, imports irresolubles ni errores de parseo nuevos. Comparación de ejecución manda sobre el conteo.

## Estado / aceptación de este corte

- Conciliación 203/203 ocurrencias con identificadores, familias, evidencia y ruta: completa.
- 41 ocurrencias con sitios leídos, 162 clasificadas provisionalmente por símbolo (no certificación individual).
- Cambios de ejecución: 0; ocurrencias corregidas: 0. Las 203 permanecen abiertas; las 317 globales no se declaran reducidas. Las 584 protegidas conservan su dictamen.
- Las 112/112 pruebas de contrato, 33/33 integraciones, 650/650 observaciones EC03 y 12/12 comprobaciones del Corte 5 son evidencia histórica a su SHA, **no** pruebas ejecutadas en 6A. No se certifica equivalencia de ejecución de una modificación que todavía no existe ni build completo/arranque frío.
- Siguiente: C6B.1, construir línea base ejecutable de PR-U01/PR-U02, antes de cambiar los dos sitios. Mantener main sin cambios de fuente durante C6A.
