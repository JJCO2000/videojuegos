# P1.1n — Corte 4: caracterización de eventos y economía (preintervención)

Base de lectura: `a0db5790bc52f50ebfcd74523985854c439242ff` (confirmada idéntica a main antes de este corte). Fecha local: 2026-12-29. Continúa exclusivamente el paso 1 del [Corte 3](Informe-Corte-3.md). No se reabre P1.1m ni los cortes 1–2, no se inicia progresión, producción ni P1.2.

## Estado heredado comprobado

El corte anterior registró 226 imports y 6052 ocurrencias globales candidatas: 5372 legítimas, 322 inversiones estructurales y 584 protegidas (6278 observaciones, no bugs ni aristas únicas). CI de inventario 52674827766, job 163014498141: éxito y árbol runtime sin cambios respecto de corte 2. Última CI integral 52644347607, job 162913709243: éxito (105 contratos y 26 integrales según informe anterior, incluido I04 offline); no se ejecutó nuevamente aquí. 

## Dictamen individual

Rutas relativas a Arquitectura-Objetivo/src. Las cinco ocurrencias (una motor y cuatro económicas) constituyen cuatro grupos revisados. La clasificación estructural sigue intacta hasta intervención certificada.

| ID | Origen / sitio | Autoridad y efecto observados | Dictamen |
|---|---|---|---|
| EV01 | motor/comandos/core/event-hub.js:32–35 | Despacha lógica síncronamente, después llama GameUI.dispatch con mismos argumentos. UI encola eventos y difiere flush al microtask; UPDATE al final. | D05 confirmado; diseñar puerto neutro sin cambiar cadencia ni orden. |
| EC01 | sistemas/economia/compras/core/game-mechanics/puchasable.js:42–49 | Guarda de elegibilidad, descuento, marca adquisición, hook, actualización UI y retorno. | D05 confirmado; actualización visual posterior, no trasladar lógica ni recalcular precio. |
| EC02 | sistemas/economia/compras/core/game-mechanics/rebuyable.js:50–57 | Guarda de disponibilidad, límite, saldo, cierre de créditos; descuento, incremento, hook, actualización y retorno. | D05 confirmado; misma familia de actualización visual, pero preservar guardas diferenciadas. |
| EC03a/b | sistemas/economia/recursos/core/currency.js:202–218 | Aviso de desbloqueo, umbral de automatización, clearTrigger y tryTrigger antes de asignar recurso, máximos y récord condicionado. | D05 confirmado; operación híbrida sincronizada con escrituras de estado. No convertirla a evento visual asíncrono. |

La evidencia EC03 incluye interfaz/proyecciones/core/tab-notifications.js:15–37: la notificación modifica triggeredTabNotificationBits, tabNotifications y visibilidad; interfaz/proyecciones/core/tabs.js:55–58, 165–167: modifica hiddenTabBits/hiddenSubtabBits. La configuración newAutobuyer, secret-formula/tab-notifications.js:170–180, excluye el estado correspondiente a Pelle. El setter conserva una decisión de umbral previa al cambio de saldo; al diferirla se alteraría qué estado observan sus consumidores. No se declara duplicación matemática ni un defecto económico demostrado.

EV01 comparte el transporte global de eventos con simulación: motor/simulacion/game.js:426, 642–644, 939 (evento de simulación offline). Por lo tanto, **cero cambios al despachador antes de comprobar su integración con la simulación**. No se decide eliminar o deduplicar eventos: UI.js:120–155 almacena pares, y la prueba E02 caracteriza que dos eventos del mismo tipo se entregan en orden mientras la actualización se agrupa. Cualquier anomalía de deduplicación merece un hallazgo separado, no esta corrección. Excepciones de hooks/oyentes no se convierten aquí en transacciones ni se silencian.

## Línea base ejecutada

`node Incrementales/Investigacion/Auditorias/P1.1-Interfaz-Motor/caracterizar-eventos-economia.cjs Incrementales/Laboratorio/Arquitectura-Objetivo`

Ejecución real local Node v24.24.0, contra los siete archivos fuente recuperados del SHA base; el script publicado se volvió a ejecutar con la misma estructura de rutas y los mismos bytes. Resultado: **12/12 PASS, 0 fallos**.

| Grupo | Casos | Evidencia |
|---|---:|---|
| E01–E03 | 3/3 | lógica antes de UI; argumentos; orden de eventos repetidos y actualización agrupada; excepción lógica impide encolar UI |
| P01–P03 | 3/3 | saldo exacto y orden; rechazadas sin efecto; excepción de hook conserva escrituras previas y no actualiza UI |
| R01–R02 | 2/2 | dos recompras con descuento/conteo exactos; rechazos por saldo, límite, indisponibilidad, fin |
| C01–C04 | 4/4 | igualdad al umbral; notificación antes de escritura; pestaña actual; debajo/ausencia de umbral; exclusión condicionada y récord |

Limitaciones: VM con dobles para dependencias externas, cantidades numéricas de prueba y comparadores simulados; se extraen fragmentos vivos y se sustituye la detección de dispositivo para evitar navegador. No prueba precisión de Decimal real, callbacks transitivos, ejecución navegador, registro ESM, seguridad de partida, ni equivalencia offline integral. El test es caracterización de conducta existente, no certificación de refactor. No se ha aplicado ninguna modificación runtime. No se ha reducido el conteo 322.

## Siguiente subpaquete (Corte 5)

La composición ya dispone de puertos TextPresentation, PrestigePresentation, FunctionalPresentation con adaptadores registrados en motor/simulacion/merge-globals.js:21–24. Decisión de arquitectura propuesta: reutilizar el patrón de delegación a autoridad existente, manteniendo responsabilidades distintas; no introducir estado duplicado, no crear bus paralelo ni cambiar el contrato de EventHub.ui. Verificar registro antes de primera invocación con grafo de inicialización y ejecución en entorno de integración; los adaptadores deben resolver autoridades en el momento de la llamada. No adoptar un no-op silencioso para enmascarar registro ausente.

1. EV01 y EC01/EC02: diseñar transporte/actualización neutros, uno por responsabilidad, conservar llamadas exactas y excepciones. Pruebas del puerto (registro ausente/duplicado, proveedor válido), E01–E03/P01–P03/R01–R02 antes y después, y ejecución integral real con cola y callbacks. No tocar contratos protegidos, bucle offline ni compras comerciales.
2. EC03: separar como paquete posterior, preservando sincronía, estado de notificaciones, bits, visibilidad, registros y guardas. C01–C04 más casos de Decimal real, persistencia y navegación. No usar un cambio puramente asíncrono.
3. Tras cada intervención: diff por alcance, grafo (sin nuevos ciclos/imports no resueltos), 105 contratos y 26 integrales históricos más pruebas nuevas, comparación I04 offline; cotejar línea base de resultados con mismo entorno/fixture. Si no se puede ejecutar la integración, no cerrar corte de corrección.
4. Solo cuando se certifique, actualizar inventario y seguir a progresión/producción. Mantener 584 observaciones protegidas; no marcar los cinco sitios como resueltos todavía.

P1.1n sigue abierta. El paso 1 avanzó de clasificación léxica a caracterización semántica y línea base reproducible; la corrección de código aún no se autoriza como certificada.
