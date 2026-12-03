# Materias primas y comercio

Fuente: materiales.js, intercambio.js, [recursos](../../datos/recursos/catalogo.js), [economía](../economia.js). Registro: recipes, resources, materialRules, tradeResources.

| Identidad | Entidad / recurso | Condición / dependencia real | Consecuencia | visualId |
|---|---|---|---|---|
| labor.extraction | extraction / ore | depósito, espacio, remanente laboral | mineral extraído | sin activo |
| industry.ore | industry / ore → goods | mineral disponible, agua anterior y capacidad efectiva | rendimiento industrial limitado | estructura base; no activo de receta |
| trade.food | road / food | excedente, déficit, ruta y capacidad | transferencia | route.trade |
| trade.goods | road / goods | excedente, déficit, ruta y capacidad restante | transferencia | route.trade |
| trade.ore | road / ore | modo materials; capacidad después de food y goods | transferencia, consumo siguiente ciclo | route.trade |

Materiales y receta experimental; alimentos y bienes activos. Inventario regional, no almacén individual. El registro no activa fauna, madera ni inundación de mercado. No existen imágenes específicas de insumo. Reglas y valores únicos en catálogo y sistema.
