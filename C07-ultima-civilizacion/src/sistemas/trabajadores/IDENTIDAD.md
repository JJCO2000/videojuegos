# Trabajadores y capacidades

Fuente: trabajadores.js (LABOR, allocateLabor), catálogo de entidades y materiales. IDs generados en laborRoles y capacityTypes.

| Identidad | Entidad | Condición / dependencia real | Consecuencia | Visual |
|---|---|---|---|---|
| labor.filter | filter | población y demanda, prioridad 1 | tratamiento/agua limitados por cobertura | sin activo laboral |
| labor.subsistence | subsistence | población inicial, prioridad 2 | alimento/fondos limitados | sin activo laboral |
| labor.farm | farm | unidades y trabajadores restantes, prioridad 3 | alimento limitado | sin activo laboral |
| labor.industry | industry | unidades y trabajadores restantes, prioridad 4 | bienes/fondos/emisión activa limitados | sin activo laboral |
| labor.extraction | extraction | modo materials, remanente, depósito y espacio | extracción limitada | sin activo laboral |

Las descripciones de condiciones no son nuevos IDs de eventos. Capacidad nominal: capacity.<tipo>.<clave> derivada de STRUCTURE_TYPES, excepto goodsMineralDivisor que es parámetro de fórmula. La cobertura no es una capacidad nominal. No hay trabajadores individuales ni arte laboral. Modos experimentales, sin cambio de balance.
