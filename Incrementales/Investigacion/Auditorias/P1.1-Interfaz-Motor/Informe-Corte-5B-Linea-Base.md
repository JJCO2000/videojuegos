# P1.1n — Corte 5B.1: línea base EC03a/b (preintervención)

**Estado:** auditoría localizada y línea base certificadas; EC03a/b siguen pendientes de desacoplamiento. Cero modificaciones al código de ejecución, Benchmarking y copia literal de Laboratorio. No se reabre EV01/EC01/EC02 ni se inicia progresión/producción/P1.2.

Base exacta: b3d3b942e8a07ff2bb4a6911a42e4803f1a3f559, [Corte 5A](Informe-Corte-5.md). Candidato de evidencia: dc7efa7ccce5f22c9f4d61a68c0cbb72e07f9556. [CI 52681227452](https://github.com/JJCO2000/videojuegos/actions/runs/52681227452), job 163035535299, success. [Workflow reproducible](https://github.com/JJCO2000/videojuegos/blob/dc7efa7ccce5f22c9f4d61a68c0cbb72e07f9556/.github/workflows/incrementales-p11n-ec03-baseline.yml).

## Autoridades y contrato observado

Rutas relativas a Arquitectura-Objetivo/src. Líneas del SHA base.

| Fuente | Evidencia |
|---|---|
| sistemas/economia/recursos/core/currency.js:202–218 | Aviso IC previo (203), guarda de caché y comparación (204), EC03a clearTrigger (207), EC03b tryTrigger (208), asignación de moneda (210), máximos de Infinity/Eternity/Reality (211–213), máximo Pelle solo condicionado (215–217). |
| motor/estado/core/cache.js:86–92 | Lazy calcula mínimo numérico de 8 autobuyers de dimensiones y tickspeed no comprados ni desbloqueados. No cambiar cálculo, invalidación ni lecturas de caché. |
| interfaz/proyecciones/core/secret-formula/tab-notifications.js:170–180 | Config id 12, automation+autobuyers, condición !Pelle.isDoomed; sin events. |
| interfaz/proyecciones/core/tab-notifications.js:11–38 | EC03a borra solo bit 12 y clave de aviso; EC03b evalúa condición y bit, añade clave salvo pestaña/subpestaña exacta, activa bit y fuerza visibilidad. |
| interfaz/proyecciones/core/tabs.js:55–58, 142–167 | show borra clave de notificación visitada, no borra por sí mismo bit; despacha TAB_CHANGED. unhideTab del subtab llama también al padre. |
| interfaz/proyecciones/core/secret-formula/tabs.js:174–190 | Automation id 4, Autobuyers id 0; dispone de condición de disponibilidad. |
| motor/estado/core/player.js:765–766, 897–900 | tabNotifications (Set), triggeredTabNotificationBits, hiddenTabBits y hiddenSubtabBits son estado persistente del jugador. |
| adaptadores/persistencia/core/storage/serializer.js:5–24 | Set se serializa como arreglo; I32 prueba reconstrucción y recarga. |
| sistemas/progresion/desbloqueos/core/infinity-challenges.js:147–159 | Aviso IC independiente previo; no cambiar sus llamadas. |
| sistemas/automatizacion/ejecucion/core/autobuyers/antimatter-dimension-autobuyer.js:146–152 y tickspeed-autobuyer.js:93–99 | Otros resets limpian aviso; sus dependencias se conservan fuera del alcance EC03. |

La guarda es por asignación, no detector exclusivo de cruce: por debajo de umbral no se limpia aviso anterior; igual/por encima evalúa ambas llamadas incluso repetidamente. Dentro de la subpestaña exacta se suprime la clave visible, no el bit ni visibilidad. En otra subpestaña del grupo puede reaparecer. Si Pelle excluye, EC03a aún limpia, EC03b no activa ni desoculta. Si try falla después de limpiar, conserva el efecto previo y no asigna saldo. No convertir en transacción ni silenciar excepciones. El setter es una ruta caliente: no introducir microtasks, eventos asíncronos, almacenamiento duplicado, listener nuevo, recálculo ni invocar dos veces setter. Currency.add:220–225 llama al setter y solo después, para entradas positivas, modifica totalAntimatter y requirementChecks.reality.noAM; no mover estas escrituras.

## Pruebas aisladas

[Ejecutor](caracterizar-notificaciones-monetarias.cjs). Ejecución real local Node v24.24.0 y CI Node 22. 640 combinaciones: 5 escenarios (umbral undefined, cero, por debajo, igual, por encima) × 2^7 (pestaña objetivo, Pelle, bit anterior, clave anterior, ocultación padre, ocultación subpestaña, aviso IC previo). Comprobación de secuencia y saldo/máximos previos observados, máscaras y claves independientes, nuevos máximos y récord, total y bandera de requisito intactos al usar setter. Usa cuerpo real de setter, notificación, clases de pestañas y configuración; Decimal y dependencias ajenas se simulan explícitamente.

10 casos B01–B10: asignación repetida, entrada/salida simulada, caída debajo del umbral con máximos, excepciones IC/clear/try, add positivo/zero/negativo, otra subpestaña del grupo. **650/650 PASS, 0 fallos**. No prueba precisión Decimal ni persistencia por sí sola.

Comando: node Incrementales/Investigacion/Auditorias/P1.1-Interfaz-Motor/caracterizar-notificaciones-monetarias.cjs Incrementales/Laboratorio/Arquitectura-Objetivo

## Navegador real (Decimal y partida sintética)

[Probe](probe-navegador-ec03.cjs) invocado en runner diagnóstico en checkout desechable de CI. Ejecutados los 27 escenarios históricos y 6 nuevos; runner temporal restaurado con cmp y diff. Sin partidas reales del usuario.

| Escenario | Evidencia |
|---|---|
| I28 | Umbral 1e40, por debajo no altera aviso, igualdad clear/try antes de saldo, Decimal y máximos exactos, máscaras ajenas intactas, repetición/por encima. PASS. |
| I29 | Navegación real a Automation/Autobuyers, ausencia de clave dentro y reactivación al salir mediante siguiente setter. PASS. |
| I30 | 9 automatizadores marcados comprados en fixture; caché invalidado devuelve 0 real y se producen 0 llamadas. PASS. |
| I31 | Estado sintético de Pelle; exclusión real, limpia aviso, no desoculta, actualiza récord propio. PASS. |
| I32 | Serialización y recarga: clave y bit presentes, padre/subtab sin ocultar antes y después. PASS. |
| I33 | Cruce offline: umbral 1e40, antes 1e39, después 2.0202e43, bit y clave verdaderos, reloj 25→20226 ms. PASS. |

**108/108 contratos históricos; 33/33 integrales (27 históricos incluidos I04 e I27, seis EC03); 0 errores registrados de navegador.** I33 usa reloj real variable: exige invariantes (cruce, indicadores y mínimo de tiempo), no igualdad bit a bit entre runs. Build diagnóstico con recursos ausentes tratados por catálogo, 86 solicitudes externas y 43 medios bloqueados; no certifica build completo ni arranque frío.

## KPIs y criterios para Corte 5B.2

| Indicador | Línea base | Exigencia posterior |
|---|---:|---:|
| Ocurrencias EC03 indebidas | 2 | 0 |
| Indebidas totales | 319 | 317 si no aparece inversión nueva |
| Ocurrencias globales frontera | 6049 | 6047 |
| Protegidas | 584 | 584 |
| Archivos de ejecución modificados durante auditoría | 0 | 0 fuera del alcance autorizado |
| Ciclos estáticos / irresolubles / parseo | 0 (5A) | 0 |
| Línea base EC03 | 650/650 | 650/650, adaptar solo carga de nuevo puerto |
| Contratos históricos + nuevos | 108/108 | 100% |
| Integrales históricas + EC03 | 33/33 | 33/33 o más; cero regresiones |
| Pérdida de datos en escenarios probados | 0 | 0 |

El código de ejecución es idéntico a 5A, por lo cual no se repite escaneo histórico ni se reduce inventario. Los dos sitios no están resueltos.

## Siguiente intervención (no ejecutada)

Introducir operación de frontera síncrona y específica del aviso de automatizador que delegue en autoridad existente con orden clear→try cuando guarda original sea verdadera. Reutilizar patrón de puertos y composición; resolver autoridad al llamar, sin nuevo bus, cola visual ni fallo silencioso. Solo desacoplar implementación concreta, no cambiar quién posee notificación. currency.js seguirá evaluando caché/umbral y escribiendo registros en mismo orden. Antes de integrar, repetir 650 casos e I28–I33, contratos históricos, nuevas pruebas de registro/ausencia/duplicado y grafo. Investigar cualquier divergencia; no cambiar el esperado por conveniencia. Mantener EC03 como pendiente hasta certificación.
