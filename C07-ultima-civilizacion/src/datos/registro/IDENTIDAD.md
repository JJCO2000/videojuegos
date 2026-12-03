# Identidad relacional

Fuente canónica: registro.js genera registrySnapshot desde los catálogos. El build produce dist/registro.json. No editar la salida generada.

| Acontecimiento | Subacontecimiento | Condiciones | Entidad | Consecuencia | visualId | Estado |
|---|---|---|---|---|---|---|
| flood | lakeOverflow | lakeCapacityExceeded | region | localizedDamage | event.flood.lakeOverflow | pending |
| flood | marketOverflow | lakeOverflow + marketExposed | market | tradeCapacityReduced | event.flood.market | pending |
| breakdown | industryFailure | industryOperating + entityOrInfrastructureWorn | industry | entityConditionReduced | event.breakdown.industry | experimental |

Los 29 eventos, 13 contextos, condiciones y consecuencias completos provienen de ../eventos.js y ../../probabilidades/catalogo.js. 9 eventos activos; un alias gráfico no activa un evento. Los identificadores contextuales pendientes no son predicados ejecutables. El ejemplo del usuario se descompone en dos contextos existentes, no se renombra. Labor, capacidad y comercio se derivan de los catálogos existentes. Cada ID apunta al sistema, entidad, parámetro y visual disponible; null indica ausencia, no un activo imaginario.
