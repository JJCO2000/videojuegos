# P1.1n — Corte 7B.2: desacoplamiento síncrono de B y F

**Estado: cerrado y certificado para los escenarios ejecutados.** Fecha local: 2026-12-31. Base 7B.1 `212880b64f85e2026929d43877e716372741befa`; candidato runtime auditado `55a14d3b706a5e0af74109bb17ace0e987f86861`. [GitHub Actions 52923465069](https://github.com/JJCO2000/videojuegos/actions/runs/52923465069/job/163848871716): success.

## Implementación

- B (12 referencias): los consumidores invocan `TabNotificationPresentation.trigger(key)` o `clear(key)`. El nombre general es un alias del mismo `AutobuyerNotificationPresentation`; no hay registro ni estado adicional. Se preserva `refresh()`, con dos búsquedas vivas, clear seguido de trigger. El proveedor `TabNotification` conserva bits, Set de avisos, visibilidad y lógica.
- F (22 referencias): se añaden `format`, `formatInt`, `quantify` y `quantifyInt` al puerto `TextPresentation` ya existente. El adaptador delega al formateador original en el momento de invocación, sin alterar opciones, argumentos, valores, textos, scripts, retornos ni errores.
- Doce consumidores y dos archivos del límite existente. Seis nuevas importaciones de módulo internas; en los restantes consumidores ya existía la importación. Ningún nuevo intermediario registrado, ninguna copia de estado ni de fórmulas. El JSON de línea base, los proveedores reales de formato y avisos y los archivos de persistencia no fueron cambiados.
- El contrato inverso exacto comprueba los 14 blobs previos y conserva la trazabilidad de los contratos históricos. El primer intento detectó un error de reconciliación de importaciones en la prueba P0.1 (Big Crunch ya tenía enlace al puerto). Se corrigió ese test y se repitió la CI sin modificar el runtime.

## Resultados

| Control | Resultado |
|---|---:|
| B: escenarios exactos | 58/58 |
| F: escenarios exactos | 125/125 |
| Sitios fuente ejercitados | 34/34 |
| Contratos acumulados | 142/142 |
| Escenarios en navegador | 105/105 |
| Errores de navegador | 0 |
| Ciclos estáticos entre módulos | 0 |
| Importaciones no resueltas / errores de parseo | 0 / 0 |
| Referencias implícitas candidatas entre capas | 6011 → 5977 |
| Referencias estáticas entre capas | 226 → 226 |
| Referencias estáticas totales | 1614 → 1620 |

Las dos familias tienen comparaciones separadas y exactas de registros observables contra los datos congelados de 7B.1, incluyendo 16 excepciones intencionales. Los escenarios I104/I105 y los contrastes de navegador previos son exactos. I104 verifica proveedor y guardado real; los consumidores B se comprueban en las pruebas aisladas. No se repitieron todas las caracterizaciones aisladas históricas; se ejecutaron sus contratos y la regresión de navegador acumulada. No se pretende probar todos los estados posibles ni cerrar globalmente SSOT.

## Inventario y siguiente corte

34/281 referencias estructurales retiradas del inventario 7A (12.1%). Quedan 247: 148 candidatas firmes de intervención, 64 pendientes de investigación, 28 proyecciones acotadas y 7 protecciones propuestas. El resultado es 34/182 (18.7%) dentro de la intervención firme. Las categorías de revisión no equivalen a fallos matemáticos.

Siguiente: 7C.1, preparar familia A (75) por subgrupos de consumidor y riesgo: glifos, retos/prestigio/producción y reportes. Conservar decisiones de confirmación, argumentos, apertura/cierre y resultados; no iniciar cambios runtime hasta contar con línea base. M (textos persistidos) queda fuera.

Evidencia: [evidencia-corte-7B2-certificacion.json](./evidencia-corte-7B2-certificacion.json). El workflow específico queda disponible en el commit de CI; se retira de la rama principal al cerrar el corte.
