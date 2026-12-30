# P1.1n — E1 línea base N07 Infinity Challenges

**Dictamen:** línea base certificada. No modifica código de ejecución ni puerto. Base `5c4275575cb3ea23abea3060045a5e83aa3c85d3`; candidato `b7c945ece540e9503e6c5e06f5053ed31ad58dec`.

## Autoridad y alcance
N07 es la única llamada GameUI.notify.infinity en infinity-challenges.js. Las reglas y umbrales permanecen en el catálogo de desafíos y los accesores de estado; no duplicarlos en el puerto. La notificación se omite si autoIC está habilitado o no queda siguiente desafío. Omite desafíos desbloqueados/completados y recorre umbrales ordenados.

Secuencia observada desde Currency.antimatter.value: consulta de nextIC → clearTrigger por desafío → notificación infinity 7000 ms → tryTrigger → EC03 clear/try si corresponde → escritura de antimateria → actualización de máximos y récord de Pelle si aplica. En add, totalAntimatter y noAM se actualizan después del setter. La llamada directa a notifyICUnlock no escribe antimateria.

La excepción de clear, aviso, try o EC03 detiene los pasos posteriores. Si falla el segundo aviso, se conservan efectos anteriores. No reparar este comportamiento en E2; solo redirigir el aviso al puerto existente y agregar exclusivamente la operación infinity con receptor vivo, argumentos y retorno síncronos.

## Evidencia
- [Run 52837814193](https://github.com/JJCO2000/videojuegos/actions/runs/52837814193), job 163563496520, success.
- 115/115 aisladas, 4 escenarios I78–I81 / 25 acciones reales de navegador, 127 contratos, 81 integraciones y 44 instantáneas históricas exactas.
- Cobertura: ocho umbrales, antes/en/después, cruce múltiple, logro 133, autoIC, completados, Pelle y conservación, navegación/visibilidad, máscaras, orden, fallo de notificación y EC03, llamada directa y add. Verificación monetaria y registros con Decimal real en navegador; estado serializado y cambios autorizados.
- Alcance: sonda aislada utiliza comparadores de exponentes y dependencias controladas; navegador ejecuta funciones y proveedor reales. Se ejecutan regresiones offline previas, sin escenario offline nuevo específico N07.
- Evidencia `evidencia-paquete-E1-N07-linea-base.json`.

## Siguiente
E2: redirigir solo N07 a VisualNotificationPresentation.infinity, extender el puerto y adaptador existentes, y contrastar exactamente contra esta base. Mantener 16/20 referencias cerradas hasta certificar E2.
