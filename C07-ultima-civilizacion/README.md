# Última civilización (C07+08)

Laboratorio V0.13, fase XXX. La hipótesis de producto es especialización con consecuencias visibles. No es un MVP comercial aprobado.

## Ejecutar
Requisitos: Node.js 22 y Python 3. `npm run build` genera `dist/autonomo.html` (laboratorio offline) y `dist/index.html`, `style.css`, `ui.js`, `worker.js` (distribución web). Para multiparte, usar un servidor HTTP local; `npm run serve` es una opción de desarrollo. `npm test` reconstruye la fuente y ejecuta controles de motor, catálogo, regresión y protocolo. `pruebas/browser_refactor.py` requiere Playwright para Python y Chromium (`/usr/bin/chromium`). El motor se compila desde la misma fuente en ambos formatos, no existe segundo motor móvil.

## Estado y límites
Catálogo inicial de ambientes y recursos visuales integrado; se separan `biomeId`, `settlementRole`, `ownerId`. Las capacidades físicas antiguas de capital/puerto siguen como perfiles de balance transitorios, no clima real. En V0.13 el desierto puede generarse a partir de llanura/bosque según el catálogo; todos los territorios tienen dueño provisional `civilization.0`, sin IA rival/conquista. Las instalaciones siguen siendo contadores regionales, no entidades individuales con tamaño/capacidad/empleo. El catálogo gráfico es provisional. Las fórmulas previas se conservan. Latitud/viento físico no son requisitos del MVP. Todavía faltan economía laboral, expansión autónoma, guerra, sucesión, persistencia y pruebas de jugabilidad. Ver controles en Drive; la regla XXIV prevalece sobre nuevos diseños, no se afirma implementada.

## Publicación
Fuente JavaScript + Worker, renderer SVG provisional; candidato Phaser para mapa 2D y Capacitor v8 para Android después de prueba nativa. Configuración inicial `capacitor.config.json` con webDir=dist y dependencias 8.6.0 declaradas, pero no instaladas ni verificadas en Android; `npm run android:sync` requiere dependencias y proyecto Android previamente creados. El appId es provisional. Phaser no instalado. No requiere Expo. `dist/` y motor generado se ignoran en Git; fixture histórico se conserva solo para pruebas. No se publican builds comerciales ni se incluyen credenciales.

XXVIII: se separó el calendario climático activo sin alterar fórmulas. `experimentos/clima` contiene un candidato de latitud y humedad direccional, no conectado al balance. El candidato se conserva como experimento histórico, no es requisito de ejecución.

XXIX: se documentó un catálogo experimental de 29 eventos; desde XXX sus tasas se consultan en `src/probabilidades/catalogo.js` y el experimento usa esa fuente.

XXX: modo probabilístico activo, 9 eventos ejecutables de 29. Tasas en `src/probabilidades/catalogo.js`; clima atmosférico archivado, modo legacy solo regresión. Guerra/expansión autónoma y demás requieren sistemas todavía ausentes. No se desvía el río en deslizamientos; se corta carretera hasta reconstruir.

XXXI-A/B: experimental `newWorld(seed,'labor')` / checkbox al reiniciar. V0.13 sigue siendo el modo predeterminado y versión vigente; B no es V0.14 aprobada. Participación 60%, demanda de subsistencia 20% de población inicial, 12/8/20 trabajadores por granja/filtro/industria; prioridad filtro → subsistencia → granja → industria. Son hipótesis de juego. Asignación del último ciclo (antes de demografía), no población actual. Sin salarios, materiales, entidad individual, huella, tamaños, empleos de obra, mantenimiento, ejército ni acceso económico. No activar eventos adicionales. A y B, resultados negativos, holdout y fuente en Drive.

XXXII: data-driven registry, event effects and action routing, resources and technology parameter references. No change intended to V0.13/B balance. `registrySnapshot()` exports a generated cross-domain map; pending contexts are not executable. `visualImage()` optionally resolves a local image path from the existing visual registry. SVG fallback remains. Labor B remains opt-in, not promoted to default. Individual entities and inputs remain pending.

XXXIII experimental entity mode: stable building IDs, reservation, three size tiers and per-instance labor projection; physical output uses base-capacity equivalent counts derived from completed instances. Regional condition is still inherited, not localized. Default and labor B modes remain unchanged. No new event activation.

XXXIV: modo entidades incorpora condición individual y avería de granja, industria o tratamiento, con reparación puntual. La infraestructura regional sigue separada y las inundaciones no implican exposición por edificio. Sin inventarios nuevos, ni promoción de balance.

XXXV: optional `materials` experiment extends entities with one finite regional mineral deposit, extraction from spare labor and industrial input recipe; no new structures, no individual ore warehouses, no new random events. Industrial water uses prior-cycle availability to avoid a circular same-cycle dependence. Mineral trade after food/goods and available next cycle. Default and earlier modes preserved. `node pruebas/materiales.cjs`; see Drive control before promoting.

XXXVI: optional expansion mode inherits materials, adds balanced/agricultural/industrial/paused policy, one automatic small project at a time, 30-fund reserve, shared validator, deterministic draws and history. Manual commands take precedence for their cycle. 9 environmental/operating events remain in the existing scheduler; 3 expansion candidates execute only in the opt-in system. No autonomous market, road, military, rival or doctrine. See control in Drive; high initial survival in auto modes requires balance validation.

XXXVI control reconciliation: automatic development has zero initial delegated funds. The player can authorize 0/20/40/80 and keep balanced/agricultural/industrial/paused priorities. Both real funds and delegated amount are checked before selection, charged when accepted, and recorded. Old experimental unrestricted results preserved; no change to the four previous modes. Not a balance or commercial approval.

### XXXVII: migración lenta y crisis inicial
Activa Migración lenta (experimental), elige Normal o Catástrofe inicial y reinicia. Las caravanas avanzan entre regiones vecinas durante 2–4 ciclos, la carretera reduce exposición, y el contador global incluye viajeros. Los fallecidos por viaje se contabilizan en destino. Los restos recientes son un indicador abstracto que decae, no un inventario de cadáveres ni un diagnóstico médico. Crisis inicial multiplica riesgo demográfico por 40 durante 20 ciclos; no es dificultad aprobada. El presupuesto delegado permanece en cero hasta autorizarlo. Los proyectos automáticos solo se evalúan cada cuatro ciclos.

### XXXVIII — control integral y probabilidades de viaje
Los valores de XXXVII se conservan en `src/probabilidades/migracion.js`. El registro generado enlaza sus identificadores con condiciones, consecuencias y visuales. `node pruebas/auditoria_integral.cjs` compara modos y riesgo de tránsito, sin agregar nuevas mecánicas.

### XLI — localización de fórmulas
`src/formulas/README.md` identifica archivos por dominio (costos, trabajadores, población, ambiente, clima, contaminación, producción, materiales, comercio, infraestructura, sociedad, ciencia). `src/probabilidades/` conserva tasas y riesgos. `datos/formulas.js` enlaza símbolos y propietario al índice generado. No es migración a módulos ES ni cambio de balance. `node pruebas/formulas.cjs` verifica ubicación y aritmética. Laboratorios XXXIX/XL conservados; usar sus revisiones originales para reproducir hashes históricos.

### XLII — Separación de cálculo y aplicación
Producción por sector, emisión y tratamiento, flujos demográficos enteros, trabajo por entidad, geografía, demanda/probabilidad de expansión, intercambio y consumo mineral tienen fórmulas localizadas. Ver `src/formulas/README.md` y `src/datos/formulas.js`. El motor aplica los resultados sin cambiar coeficientes. La guía documental de cada carpeta de Drive define propósito y límites. Copias versionadas no son otra fuente editable.

XLIII: red de transporte, elegibilidad de expansión, balances por dominio, avance de obra y mortalidad de viaje localizados en fórmulas/probabilidades; misma física, validadores, RNG y cache. La guía maestra de Drive es el punto de entrada y el índice vigente contiene el estado.

## LXXIV — Control estructural (candidato integrado, no main)
El modo opt-in Partida integrada contiene civilizaciones, guerra, comercio exterior, sucesión, migración voluntaria, orientaciones y cierres provisionales. V0.13 predeterminado conserva compatibilidad; las descripciones anteriores son históricas. Phaser no instalado, Capacitor configurado pero no probado. `src/datos/contratos_formulas.js` indexa entradas y salidas de fórmulas; no duplica coeficientes. Ver control LXXIV y PR23, 176 partidas funcionales con dos semillas, no balance.
