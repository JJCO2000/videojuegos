# Mapa inicial de incorporación y estudio

Origen de las rutas: `../Antimatter-Dimensions/` (snapshot upstream 5409e320cecef96a917cca1dfb68f1f183e499ca). Este índice señala puntos de lectura, responsabilidades y pruebas, no duplica archivos ejecutables.

| Subsistema objetivo | Referencias de estudio en origen | Evidencia / condición |
|---|---|---|
| datos/generales | src/core/constants.js | Separar constantes semánticas y enums de runtime |
| datos/dominios/produccion y economia | src/core/dimensions/dimension.js; src/core/dimensions/infinity-dimension.js; src/core/dimensions/time-dimension.js; src/core/player.js | Cardinalidades y 16 costos duplicados; R02–R09; una definición por parámetro |
| formulas/generales | src/core/math.js | Identificar funciones matemáticas independientes y sus dependencias; R12–R14 |
| formulas/dominios/produccion | src/core/dimensions/dimension.js; src/core/dimensions/antimatter-dimension.js; src/core/secret-formula/multiplier-tab/antimatter-dimensions.js | Tasa y factor compartido; R10–R13 |
| formulas/dominios/probabilidades | src/core/math.js; src/core/glyphs/glyph-generator.js | Seed y RNG controlados; R18; separar estado de funciones |
| sistemas/economia | src/core/currency.js; src/core/math.js | Saldo y compras; contrato de atomicidad, no trasladar fragmentos sin contexto |
| sistemas/produccion | src/core/dimensions/; src/core/celestials/laitela/dark-matter-dimension.js | Jerarquía de familias; separar cardinalidad y excepciones |
| sistemas/progresion | src/core/game-mechanics/; src/core/achievements/; src/core/big-crunch.js; src/core/eternity.js; src/core/reality.js | Transiciones y propiedad; no copiar contenido específico; definir reglas originales |
| sistemas/automatizacion | src/core/autobuyers/ | Política separada de comandos; identificar dependencias globales |
| motor/estado | src/core/player.js; src/core/cache.js; src/core/celestials/enslaved.js | Persistente, transitorio, derivado; contrato R18–R19 |
| motor/comandos y tiempo | src/game.js; src/core/black-hole.js | R15 divergencia por entrada; acordar comportamiento y probar |
| adaptadores/persistencia | src/core/storage/ | R19 bloqueado; no conectar nube ni sesiones reales |
| interfaz | src/components/; src/core/ui.js; src/core/modal.js | Proyecciones y comandos; no reproducir interfaz protegida |
| pruebas | ../../Investigacion/Pruebas-de-referencia/ | Referencias históricas; futuras pruebas originales en contexto separado |

## Procedimiento de incorporación

Para cada módulo: registrar origen (SHA, ruta y licencia), símbolos/propietarios, contrato, consumidores y dependencias. Decidir si es utilidad genérica reutilizable autorizada o requiere implementación original. Un módulo solo tendrá un destino ejecutable. Mantener la evidencia de referencia en Investigación; no copiar el juego completo ni assets. Comenzar por utilidades independientes y contratos, luego datos, sistemas, motor e interfaz. Comparar pruebas antes y después. Ninguna incorporación que modifique o dependa del juego integrado hasta que el alcance concreto y las condiciones de P1 estén resueltos. Son posibles utilidades genéricas independientes, autorizadas y con sus propias pruebas, sin que ello levante P1.

## Primera incorporación realizada

Se autorizó INC-01 como biblioteca genérica independiente, sin alterar las copias de estudio. Consultar [INC-01](INC-01-Incorporacion.md) y [registro de autoridad](REGISTRO-SSOT-01.md). Los símbolos genéricos `Array.range` y `xorshift32Update` se adaptaron una sola vez bajo MIT; los otros módulos son originales. No se levantó el gate P1 integral.
