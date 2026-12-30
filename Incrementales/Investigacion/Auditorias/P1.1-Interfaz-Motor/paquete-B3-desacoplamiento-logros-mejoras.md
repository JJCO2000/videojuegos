# P1.1n — Paquete B3: desacoplamiento síncrono N03 N04 N05 N06 N08

**Dictamen: certificado.** [CI exitoso](https://github.com/JJCO2000/videojuegos/actions/runs/52828289835/job/163531185342); candidato `47688aef4b9882a02f66f04753aec6e59c65d90d`, base `21342ecea77bfc7880967c20bfe62c4a269bd9c8`. [Línea base B1/B2](evidencia-paquete-B-N03-N06-N08-linea-base.json) intacta; [evidencia B3](evidencia-paquete-B3-N03-N06-N08-certificacion.json).

## Intervención
Cuatro consumidores, cinco reemplazos de llamada, cuatro imports. Extender el puerto único VisualNotificationPresentation con success/reality y delegación síncrona al proveedor GameUI.notify existente. Error conserva su firma. No se agrega otro proveedor, cola, estado, requisito, fórmula, compra o mecánica. Los seis archivos de ejecución pueden reconstruirse byte a byte al predecesor, acreditado por hashes y prueba de alcance. El único cambio de referencias históricas es aprobar cuatro imports exactos, no relajar el grafo. Los métodos de desbloqueo y los catálogos no cambian fuera de la redirección.

## Contraste acumulado
| KPI | Resultado |
|---|---:|
| Casos aislados B exactos, mismo oráculo | 38/38 |
| Integraciones reales | 68/68 |
| Escenarios B exactos (25 acciones) | 5/5 |
| Instantáneas previas exactas (incluidas 5 de A) | 30/30 |
| Contratos | 124/124 (122 previos + 2 nuevos) |
| Errores inesperados del navegador | 0 |
| Referencias directas de progresión | 17 → 12 |

Confirmado: bits, idempotencia, divisas, disponibilidad, lock, notificación, orden, temporizadores solicitados, tipo de DOM y comportamiento ante excepción en casos de la línea base, incluida la persistencia preexistente del bit antes de un fallo de aviso. Los casos A permanecen exactos (41 aislados, 5 instantáneas). Regresiones acumuladas de producción, offline y otras familias ejecutadas. 156 solicitudes externas y 78 multimedia bloqueadas por el entorno; no conexión Steam real. Se conservan las limitaciones de la línea base (requisitos controlados en mejoras, estado seleccionado y no universo de partidas, modal interceptado). El CI no prueba juego completo exhaustivamente.

## Incidencias y rigor de regresión
Los tres primeros CI (52827702103, 52828032605, 52828159880) no pasaron la reconstrucción de blobs históricos por la nueva redirección. Se añadió `revertir-b3.cjs` con comprobación SHA exacta de los seis archivos, invocado en las cadenas de autoridad/N19/eventos (incluido logro normal protegido). No se eliminó ningún contrato ni se cambiaron los hashes anteriores. Dos pruebas adicionales verifican reversión exacta, single registration, receptor, argumentos, identidad de retorno y excepción. El cuarto CI pasó las 124 pruebas y 68 integraciones. Se retira el workflow temporal; el runner se restauró exactamente tras CI.

## Estado
A2 cerrado, B1/B2 y B3 cerrados. 8/20 referencias agrupadas resueltas (40%); quedan 12 referencias directas en progresión; el escaneo literal de motor+sistemas, que abarca además otras categorías, pasa de 35 a 30. No se confunden ambos universos. No iniciar otro paquete sin su línea base correspondiente y clasificación ya acordada.
