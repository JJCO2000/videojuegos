# Entidades y daños individuales

Fuente: entidades.js, [catálogo](../../datos/entidades/catalogo.js), [eventos](../../datos/eventos.js). Las instancias structure.N tienen typeId, regionId, sizeTier, ciclo, condición y estado. Las cuatro instalaciones tienen visualId por tamaño derivado de su activo base.

| Tipo | Identidad visual base | Contexto de daño | Consecuencia | Estado |
|---|---|---|---|---|
| industry | structure.industry | breakdown.industryFailure | entityConditionReduced | experimental |
| farm | structure.farm | breakdown.farmFailure | farmCapacityReduced | experimental |
| filter | structure.filter | breakdown.filterFailure | treatmentReduced | experimental |
| housing | structure.housing | ninguno ejecutable | no avería individual | experimental, no elegible |
| road | route.road | landslide | roadClosed | activo, agregado |
| market | sin activo propio | flood.marketOverflow | tradeCapacityReduced | pending, agregado |

Los tres casos de avería vinculan effectId entityBreakdownDamage y condición individual. La reparación requiere daño, habitantes, fondos y entidad operativa; no inventar un evento adicional. Inundación regional no equivale a daño localizado; sin posición física ni exposición de instalaciones. No crear ID de imagen no existente.
