# P1.2.2 — A07-F01 y A07-F02

Base congelada: `31e1aa2090c32259fc739d094cd61ec8b3b47eb1`. 

## Decisión
- F01: la potencia por compras de Infinity Dimensions es una autoridad matemática compartida. El exponente entero y el factor completo pertenecen al propietario InfinityDimensionState. El getter histórico purchases (sin redondeo) permanece intacto.
- F02: el tope especial del tier 8 en Time Dimensions y el factor completo pertenecen a TimeDimensionState. El tope no se extiende a otros tiers.
- Se conservan las diferencias de presentación: base sin efectos, separación Tesseracts, glifos, mejoras, agrupación de productores, activación y orden de multiplicaciones. Los argumentos de tier numéricos provienen de BreakdownEntryInfo; el accessor del motor recupera objeto estable por índice. No se redefine el comportamiento de argumentos ajenos a dicho contrato.
- No se introducen módulos, cachés, exportaciones globales o reglas económicas nuevas. Se preservan las expresiones Decimal.pow y su orden de lectura (ID potencia antes que exponente; TD exponente antes que potencia).
- Los cuatro archivos se reconstruyen desde la base con un manifiesto exhaustivo de sustituciones; se contrasta el código ejecutable extraído por AST usando Decimal instalado según lockfile y dependencias de efectos controladas. La regresión focal del paquete A se reutiliza íntegramente. Los resultados definitivos son los del workflow asociado al commit, no una afirmación universal de equivalencia en todos los estados posibles ni una prueba integral de navegador.

Fuera de alcance: rama principal, paquete B, G101:116, contador emoji adicional, Sacrifice y cualquier intervención funcional independiente.

Primera ejecución 53110427583: contraste A07 y regresión A aprobados; 143/146 contratos históricos aprobados. EVENT-01, GLOBAL-01 y PROJ-01 rechazaron hashes anteriores a A07. Se compone una inversión exacta, únicamente para pruebas, con verificación de hash completo candidato/predecesor y conteos de cada sustitución. Se conservan las aserciones y hashes históricos. La segunda ejecución verifica el candidato y la infraestructura compuesta.
