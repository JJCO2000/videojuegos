# AUD-ARQ-02 — Segunda auditoría independiente: jerarquía, modularidad y SSOT

**Fecha:** 2026-12-27. **Versión:** upstream `5409e320cecef96a917cca1dfb68f1f183e499ca`. **Antecedente:** [AUD-ARQ-01](AUD-ARQ-01-Antimatter-Dimensions.md). Este informe sustituye su dictamen, sin borrar el historial. Benchmarking y Laboratorio permanecen sin modificaciones. No se auditó el backend comercial ni los recursos audiovisuales excluidos de ambas copias.

## 1. Pregunta de control

¿Un cambio global se realiza en un único propietario, se propaga a todos sus consumidores y permite excepciones de dominio sin copiar la regla? ¿Un cambio particular afecta solamente a su ámbito? ¿Dos interfaces que invocan una misma acción generan exactamente el mismo estado? ¿Puede la simulación ejecutarse sin renderer y con reloj/aleatoriedad controlados?

No basta una jerarquía de carpetas, nombres o clases. Hay que comprobar propagación real, dirección de dependencias y escritura de estado.

## 2. Método y alcance reproducible

1. Revisión fijada por SHA, árbol local limpio. Se relevaron todos los archivos JS/Vue bajo src.
2. Análisis sintáctico de JS y del bloque script de cada Vue con Acorn 8.19.0 integrado en Node v24.24.0. Se obtuvieron aristas por importaciones estáticas y reexportaciones resolviendo rutas relativas y alias @. Se calcularon componentes fuertemente conexas con Tarjan. No se construyó un grafo de llamadas ni se resolvieron dependencias implícitas por símbolos globales, require, plantillas o plugins.
3. Se contaron sitios sintácticos de asignación, incremento, decremento, delete y llamadas mutadoras seleccionadas sobre rutas enraizadas en player o window.player. No se resuelven alias, setters de fachada, alcance léxico, mutaciones por argumentos ni llamadas indirectas; no es un conteo de ejecuciones, defectos o escrituras no autorizadas.
4. Se inspeccionaron manualmente los casos relevantes y se ejecutó un test aislado de dos implementaciones de pausa, extrayendo las funciones exactas de la revisión y usando stubs explícitos. No es una prueba end-to-end del videojuego.
5. Verificador: [AUD-ARQ-02-verificar.cjs](AUD-ARQ-02-verificar.cjs). Desde un entorno Node v24.24.0:

```bash
node AUD-ARQ-02-verificar.cjs /ruta/al/snapshot
# Opcional: exportar todas las aristas y sitios de mutación a un archivo fuera del benchmark
node AUD-ARQ-02-verificar.cjs /ruta/al/snapshot evidencia.json
```

La API interna del parser depende de la versión de Node; no es una dependencia propuesta para el juego. No requiere instalar paquetes ni ejecutar aplicación completa. El script solo lee el snapshot; el JSON opcional debe guardarse fuera de este.

## 3. Métricas verificadas

| Universo / indicador | Valor |
|---|---:|
| JS/Vue totales | 679 |
| JS de core | 238 |
| Archivos de componentes | 421 (409 Vue + 12 JS) |
| Otros JS/Vue | 20 |
| Errores de parseo | 0 |
| Importaciones internas estáticas: pares únicos origen→destino | 1326 |
| Importaciones locales estáticas sin resolver | 0 |
| Importaciones dinámicas literales internas detectadas | 0 |
| Grupos fuertemente conexos con >1 módulo | 2 (8 + 3 = 11 módulos) |
| Core→UI, aristas explícitas | 79 (4 archivos de origen) |
| UI→Core, aristas explícitas | 33 |
| Vue con mutación directa candidata de player | 71/409 (17.4%) |
| Sitios de mutación directa candidatos en Vue | 169 (85 de opciones; 84 de otros campos) |
| Core con mutación directa candidata | 84/238 |
| Sitios de mutación directa candidatos en core | 1442 |
| Sitios de estos en scripts de migración | 782 (54.2%) |
| Sitios core excluyendo storage y devtools | 601 en 80 archivos |

Distribución de aristas estáticas: UI→UI 692, UI→otros 13, UI→Core 33, Core→Core 455, Core→otros 17, Core→UI 79, otros→otros 25, otros→Core 8, otros→UI 4. Total 1326.

**Interpretación:** 75 de las 79 aristas Core→UI pertenecen a modal.js (adaptador de presentación); no se pueden considerar 79 violaciones de negocio. Las otras cuatro aristas proceden de player (2), secret-formula/script-templates (1) y ui (1). Sí hay dependencia de dominio hacia UI y ciclos verificables. El grafo estático subestima las dependencias de símbolos globales; los dos SCC no son garantía de ausencia de otros ciclos lógicos.

## 4. Hallazgos de la segunda pasada

| ID | Severidad propuesta | Evidencia | Resultado |
|---|---|---|---|
| ARQ2-01 | Alta | Cardinalidad por familia dispersa | Confirmado; general→particular insuficiente |
| ARQ2-02 | Alta | Ciclos de importación de 8 y 3 módulos | Confirmado estáticamente |
| ARQ2-03 | Alta | Pausa de agujeros negros con estado distinto según entrada | Reproducido con stubs y código original |
| ARQ2-04 | Alta | 3 casos adicionales de operaciones de progresión desde UI | Confirmado por lectura |
| ARQ2-05 | Alta | Estado de simulación fuera de player | Confirmado; contrato de persistencia/reinicio necesita pruebas |
| ARQ2-06 | Alta | Ausencia de pruebas automatizadas identificables del contrato general→particular | No se encontraron en snapshot; no equivale a falta de pruebas privadas |
| ARQ2-07 | Media | Requisito de desbloqueo repetido en validación y texto | Confirmado |
| ARQ2-08 | Media | Reloj, RNG y precisión offline acoplados a simulación/UI | Confirmado; test de equivalencia pendiente |
| ARQ1-01/03 | Alta | 16 costos base y factores de multiplicador duplicados | Ratificado, sin discrepancia actual demostrada |
| ARQ1-06 | Media | Precios cliente/backend | Sin verificación del servidor |

### ARQ2-01. Número de dimensiones: una falsa fuente general

[`src/core/dimensions/dimension.js:47-54`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/dimensions/dimension.js#L47-L54) establece cardinalidad general 8 y genera el accessor desde this.dimensionCount. Se identifican cuatro subclases: Antimatter ([`src/core/dimensions/antimatter-dimension.js:334`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/dimensions/antimatter-dimension.js#L334)), Infinity ([`src/core/dimensions/infinity-dimension.js:38`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/dimensions/infinity-dimension.js#L38)), Time ([`src/core/dimensions/time-dimension.js:141`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/dimensions/time-dimension.js#L141)) y DarkMatter ([`src/core/celestials/laitela/dark-matter-dimension.js:24-30`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/celestials/laitela/dark-matter-dimension.js#L24-L30)), que especializa cardinalidad a 4 ([`src/core/celestials/laitela/dark-matter-dimension.js:223-231`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/celestials/laitela/dark-matter-dimension.js#L223-L231)).

Pero existen cardinalidades independientes en:
- [`src/core/player.js:13-30`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/player.js#L13-L30): tres arreglos de 8 dimensiones.
- [`src/core/player.js:122-146`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/player.js#L122-L146): tres arreglos de 8 autobuyers.
- [`src/core/player.js:668-675`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/player.js#L668-L675): arreglo de 4 Dark Matter.
- [`src/core/cache.js:94-103`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/cache.js#L94-L103): espacio de 9 entradas (índice cero reservado) para multiplicadores.
- [`src/core/dimensions/antimatter-dimension.js:55-56`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/dimensions/antimatter-dimension.js#L55-L56): validación de rango; [`src/core/dimensions/antimatter-dimension.js:275-279`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/dimensions/antimatter-dimension.js#L275-L279): bucle de compra.
- [`src/core/dimensions/infinity-dimension.js:371-375`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/dimensions/infinity-dimension.js#L371-L375) y [`src/core/dimensions/time-dimension.js:323-329`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/dimensions/time-dimension.js#L323-L329): bucles de producción comienzan en 8.
- Seis vistas Classic/Modern en Antimatter/Infinity/Time tienen v-for tier in 8: [`src/components/tabs/antimatter-dimensions/ClassicAntimatterDimensionsTab.vue:59`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/components/tabs/antimatter-dimensions/ClassicAntimatterDimensionsTab.vue#L59), [`src/components/tabs/antimatter-dimensions/ModernAntimatterDimensionsTab.vue:136`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/components/tabs/antimatter-dimensions/ModernAntimatterDimensionsTab.vue#L136), [`src/components/tabs/infinity-dimensions/ClassicInfinityDimensionsTab.vue:154`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/components/tabs/infinity-dimensions/ClassicInfinityDimensionsTab.vue#L154), [`src/components/tabs/infinity-dimensions/ModernInfinityDimensionsTab.vue:154`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/components/tabs/infinity-dimensions/ModernInfinityDimensionsTab.vue#L154), [`src/components/tabs/time-dimensions/ClassicTimeDimensionsTab.vue:89`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/components/tabs/time-dimensions/ClassicTimeDimensionsTab.vue#L89), [`src/components/tabs/time-dimensions/ModernTimeDimensionsTab.vue:87`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/components/tabs/time-dimensions/ModernTimeDimensionsTab.vue#L87); Dark Matter tiene v-for tier in 4 ([`src/components/tabs/celestial-laitela/DarkMatterDimensionGroup.vue:15`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/components/tabs/celestial-laitela/DarkMatterDimensionGroup.vue#L15)).

Prueba de impacto estática: variar únicamente dimensionCount de 8 a 12 generaría accessors adicionales, sin ampliar estado, caché, validación, producción o componentes. No se cambió el código ni se ejecutó ese cambio. La existencia de reglas especiales para el tier 8 (p. ej. retos y logros) no implica que toda referencia a ocho sea una cardinalidad; se debe separar el concepto de último nivel y el nivel específico. Objetivo: descriptor por familia del que deriven cardinalidad, inicialización, bucles y vistas; reglas de excepciones por ID explícito; extensión requiere parámetros y migración.

### ARQ2-02. Ciclos reales

SCC de 8: GameUIComponent.vue, tabs/index.js, BlackHoleTab.vue, BlackHoleChargingSliders.vue, EnslavedTab.vue, core/globals.js, core/ui.js y core/glyphs/glyph-effects.js. Trayectoria verificable:

```text
core/globals.js -> core/ui.js -> GameUIComponent.vue
  -> tabs/index.js -> BlackHoleTab.vue
  -> BlackHoleChargingSliders.vue -> core/globals.js
```

Otro ciclo dentro del mismo SCC: globals.js → glyphs/glyph-effects.js → globals.js.
Referencias: [`src/core/globals.js:45-53`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/globals.js#L45-L53), [`src/core/ui.js:10`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/ui.js#L10), [`src/components/GameUIComponent.vue:6`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/components/GameUIComponent.vue#L6), [`src/components/tabs/index.js:6-11`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/components/tabs/index.js#L6-L11), [`src/components/tabs/black-hole/BlackHoleTab.vue:3`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/components/tabs/black-hole/BlackHoleTab.vue#L3), [`src/components/tabs/black-hole/BlackHoleChargingSliders.vue:2`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/components/tabs/black-hole/BlackHoleChargingSliders.vue#L2), [`src/core/glyphs/glyph-effects.js:1-3`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/glyphs/glyph-effects.js#L1-L3).

SCC de 3: StudyStringPreview.vue, PseudoTimeStudyButton.vue, PseudoTimeStudyConnection.vue, imports recíprocos ([`src/components/modals/time-study-modal-preview/StudyStringPreview.vue:2-3`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/components/modals/time-study-modal-preview/StudyStringPreview.vue#L2-L3); [`src/components/modals/time-study-modal-preview/PseudoTimeStudyButton.vue:2`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/components/modals/time-study-modal-preview/PseudoTimeStudyButton.vue#L2); [`src/components/modals/time-study-modal-preview/PseudoTimeStudyConnection.vue:2`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/components/modals/time-study-modal-preview/PseudoTimeStudyConnection.vue#L2)). Ciclo interno a UI de menor impacto que el cross-layer; no se demostró fallo de inicialización.

El puente [`src/merge-globals.js:1-45`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/merge-globals.js#L1-L45) publica módulos en window y el núcleo usa numerosos símbolos sin importación. La modularidad depende de inicialización global. Solución: romper ciclos con imports directos desde propietarios; composición de adaptadores en bootstrap, no desde reglas. No hacer eliminación masiva de globals sin tests.

### ARQ2-03. Mismo comando, resultados distintos (prueba aislada)

- [`src/core/black-hole.js:354-372`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/black-hole.js#L354-L372): comando común cambia pausa y notifica, pero no limpia el indicador de auto-release.
- [`src/components/tabs/black-hole/BlackHoleTab.vue:111-117`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/components/tabs/black-hole/BlackHoleTab.vue#L111-L117): envoltorio adicional pone isAutoReleasing a false si está pausado.
- [`src/components/ui-modes/HeaderBlackHole.vue:83-86`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/components/ui-modes/HeaderBlackHole.vue#L83-L86) y [`src/core/hotkeys.js:159-163`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/hotkeys.js#L159-L163): llaman al comando común sin esa limpieza.
- [`src/core/celestials/enslaved.js:83-85`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/celestials/enslaved.js#L83-L85): la condición de auto-release depende del indicador y de otros factores, no de pausa sin inversión por sí sola.

Ejecutamos los cuerpos originales de las dos funciones en un VM aislado con jugador inicialmente no pausado, autoRelease=true, blackHoleNegative=1, BH desbloqueado, upgrade no bloqueante y notificaciones stub. Resultado:

| Entrada | Pausa al terminar | Indicador auto-release |
|---|---|---|
| Método del tab | true | false |
| Método compartido (header/hotkey) | true | true |

Es una diferencia de estado reproducida, no una afirmación acerca del impacto de gameplay completo o de la intención del autor. El test no simula clics ni todos los observadores Vue; debe confirmarse de extremo a extremo. Prioridad: definir contrato (¿pausar debe apagar auto-release o no?), una sola transición de dominio, tres entradas probadas y estados de pausa, inversión, auto-pausa y elegibilidad.

### ARQ2-04. Más casos de progreso desde UI

Además de SecretStudy y VTab (AUD-ARQ-01):
- [`src/components/modals/RealityGlyphCreationModal.vue:30-39`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/components/modals/RealityGlyphCreationModal.vue#L30-L39): validación de espacio, creación, consumo de recurso y bandera.
- [`src/components/modals/EnslavedHintsModal.vue:81-88`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/components/modals/EnslavedHintsModal.vue#L81-L88): gasto de tiempo, selección al azar y desbloqueo/contador de pistas.
- [`src/components/tabs/celestial-pelle/PelleGalaxyGeneratorPanel.vue:68-71`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/components/tabs/celestial-pelle/PelleGalaxyGeneratorPanel.vue#L68-L71): desbloqueo directamente en estado y llamada a diálogo; el propietario [`src/core/celestials/pelle/pelle.js:333-335`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/celestials/pelle/pelle.js#L333-L335) lee la misma bandera.

Son tres componentes adicionales con autoridad sobre progresión. No se deduce que todos los 169 sitios sean errores; el bloque de 85 opciones puede ser legítimo. Las preferencias de juego también merecen API consistente, no el mismo rigor que una compra o reinicio.

### ARQ2-05. player no contiene todo el estado que influye en el motor

[`src/core/celestials/enslaved.js:30-42`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/celestials/enslaved.js#L30-L42) guarda autoReleaseTick, isReleaseTick y nextTickDiff en singleton Enslaved. [`src/game.js:459-472`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/game.js#L459-L472) los modifica y consume para avance temporal; [`src/core/reality.js:698`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/reality.js#L698) reinicia el contador; [`src/core/storage/storage.js:534-544`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/storage/storage.js#L534-L544) restaura nextTickDiff en postLoad. La seed real de glyphs sí se reconstruye de player y se confirma en finalize ([`src/core/glyphs/glyph-generator.js:68-74`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/glyphs/glyph-generator.js#L68-L74)); la seed ficticia se mantiene en su singleton.

Esto no demuestra que el estado guardado esté corrupto: hay estado transitorio legítimo. Pero la declaración previa «player es la única partida» debe refinarse a «player es el estado persistido principal». Para reproducir experimentos deben clasificarse estado persistente, transitorio necesario para tick, derivado/caché, sesión e interfaz, con contrato de inicialización, save/load, reset e invalidación. Probar equivalencia de secuencias con cambio de slot y reinicio.

### ARQ2-06. Contratos de arquitectura no automatizados en repositorio

package.json no define test y no se localizaron rutas tests/__tests__/specs ni archivos *.test.js/*.spec.js. La configuración ESLint valida resolución/importaciones y convenciones, pero no se identificó regla de límites por capa o de ciclos. Los workflows son deploy-master, deploy-release y stale. No presupone ausencia de QA externo. Para nuestra arquitectura: empaquetar pruebas de equivalencia, validación de dependencias, cardinalidades, propiedad de fórmulas y comandos antes de refactorizar.

### ARQ2-07. Requisito duplicado de desbloqueo

[`src/core/celestials/enslaved.js:13-26`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/celestials/enslaved.js#L13-L26) repite los mismos umbrales de nivel 5000 y rareza 100 tanto en secondaryRequirement como en description (y además en la salida visual). No hay discrepancia actual. Un descriptor de requisito con evaluación y proyección única elimina la divergencia futura. Enslaved.glyphLevelMin de línea 40 es un umbral de boost activo distinto semánticamente: no fusionarlo por coincidir numéricamente.

### ARQ2-08. Determinismo, tiempo y simulación offline

[`src/game.js:422-474`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/game.js#L422-L474) lee Date.now, maneja hibernación y actualiza UI; [`src/game.js:941-967`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/game.js#L941-L967) llama al mismo gameLoop con ticks agrupados y opción de speedup; [`src/game.js:994-1013`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/game.js#L994-L1013) controla la barra de progreso y cambia resolución de simulación. Es una fortaleza compartir motor de tick entre online/offline, no garantía de igualdad numérica con distinta resolución. El motor no está aislado para simulación headless; el RNG de glyphs tiene diseño reproducible por seed pero no toda la aleatoriedad del juego usa esa fuente ([`src/core/reality.js:195`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/reality.js#L195)). No mezclar la presentación aleatoria cosmética con economía. Definir fixtures de reloj, seeds, frecuencia, política de offline y tolerancia por magnitud; no exigir igualdad entre resoluciones que deliberadamente difieren.

## 5. Confirmaciones y correcciones al primer informe

- Se confirma existencia de clases reutilizables de dimensiones, automatización, mecánicas y registros, pero se añade la cuarta familia DarkMatter y se refuta la valoración general de cumplimiento alto.
- Los 16 valores de costos iniciales replicados siguen confirmados (8 Infinity y 8 Time en plantilla y dominio); coinciden hoy. Las migraciones históricas no son otra fuente de balance actual y no deben reescribirse para eliminar coincidencias.
- Repetición de factor por compras y lista de 10 logros en producción/desglose: se mantiene el hallazgo, sin afirmar resultado numérico incorrecto.
- Las fachadas Currency, caché derivada y duplicados de guardado no son por sí mismos una segunda SSOT. El problema es propiedad y sincronización, no cantidad de representaciones.
- Se sustituye la métrica léxica de 70 candidatos Vue por AST: 71 archivos y 169 sitios según regla explícita distinta; no son recuentos directamente comparables.
- La recomendación previa de extraer fórmulas debe antecederse por contrato de estado y pruebas de referencia. No se debe intentar una migración completa por carpetas.

## 6. Dictamen por principio

| Principio | Dictamen revisado | Razón |
|---|---|---|
| Jerarquía general→particular | Parcial — no cumple como estándar estricto | Cardinalidad, parámetros y excepciones no derivan sistemáticamente del padre |
| Modularidad | Parcial — límites no garantizados | Ciclos, publicación global y UI con mutaciones de progresión |
| SSOT | Parcial — insuficiente | Estado persistido central sí; transiciones, fórmulas y configuración con autoridades múltiples |
| Simulación independiente de presentación | No cumple el estándar objetivo | Motor invoca UI y UI altera dominio |
| Contrato de entrada equivalente | No cumple en caso aislado demostrado | Pausa desde tab vs entrada compartida |
| Capacidad de certificación automatizada | No demostrada | Sin suite localizada ni ejecución integral |

No usar nota porcentual global: la severidad no se obtiene sumando métricas heterogéneas.

## 7. Objetivo y pruebas de aceptación por subsistema

Crear una arquitectura original de laboratorio, tomando lecciones, no una reimplementación indistinguible del juego. La jerarquía debe ser semántica y comprobable, no decorativa. Mantener compatibilidad y licencia según tarea autorizada. Ninguna intervención iniciada en esta auditoría.

| Subsistema | Fuente única objetivo | Prueba de propagación y aislamiento |
|---|---|---|
| Datos/registro de familias | Descriptor con ID, cardinalidad y parámetros | Una familia hipotética con cardinalidad N genera N estados, N accesos y N proyecciones; otras familias sin cambios |
| Costos | Tabla/función canónica por familia | Creación y reset coinciden para todos los tiers |
| Producción | Fórmula por dominio con factores nombrados | Motor y desglose provienen de mismos factores, mismos resultados Decimal |
| Automatización | Comandos de compra comunes | Entrada manual/auto equivalentes dadas mismas condiciones, excepto políticas intencionales documentadas |
| Progresión | Servicios dueños de cada transición | Botón, atajo y API con misma acción y estado de salida |
| Tiempo y RNG | Reloj, política ticks y semillas explícitos | Dos ejecuciones bajo fixtures iguales coinciden; offline distinto se mide con tolerancias acordadas |
| Estado/guardado | Propietario persistido y propietario de transitorios documentados | Save/load, reset, cambio de slot y caché conservan invariantes |
| Interfaz | Proyecciones de solo lectura + comandos | Core sin importaciones hacia UI; análisis de ciclos y tests de aislamiento |
| Investigación | Benchmark con SHA congelado | Comparación de hashes y resultados reproducibles; sin escribir sobre la referencia |

## 8. Orden recomendado

P0 — fijar contrato de arquitectura, inventariar propiedad de datos/estado y preparar pruebas de referencia. P1 — aislar casos de transición con diferencia por entrada (pausa) y progresión desde UI en escenarios originales de laboratorio; acordar comportamiento antes de cambiarlo. P2 — separar descriptor general, configuración especializada y excepciones explícitas; centralizar costos y requisitos. P3 — separar fórmulas, desglose y reloj/RNG; romper ciclos explícitos gradualmente. P4 — validar cambios globales, por dominio y particulares, persistencia y equivalencia con la línea base.

Se exige un registro por cambio de propietario, consumidores, alcance, invariantes y resultado medido. No hay autorización implícita para cambiar balance, funcionalidades ni copiar activos. No declarar fin de arquitectura hasta superar pruebas de aceptación.

**Conclusión:** El código sirve como referencia técnica, especialmente por sus abstracciones de familias y mecánicas, pero el estándar de ingeniería de UCAPSA/Última Civilización exige que la autoridad y la propagación se demuestren; las carpetas no bastan. La segunda revisión identifica una divergencia reproducida y tres bloques de riesgo omitidos originalmente (cardinalidad, ciclos y estado transitorio). El benchmark permanece intacto.
