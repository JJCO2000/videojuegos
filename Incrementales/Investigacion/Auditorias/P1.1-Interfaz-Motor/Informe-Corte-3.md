# P1.1n — Corte 3: frontera interfaz–núcleo (dictamen, sin cambios runtime)

Fecha local 2026-12-29. Base `1796ee218d198314791deb8a96eaedaca2d8969c`. Candidato de lectura `c37f53a6a399d18654dba253a684ef92f39e34c0`. [CI 52674827766](https://github.com/JJCO2000/videojuegos/actions/runs/52674827766), job 163014498141, todos los pasos aprobados. Esta etapa clasifica y canaliza, no autoriza refactorizar ni iniciar P1.2.

## Alcance y unidad de medida

Se reutilizaron los escáneres certificados P1.1 (importaciones literales Acorn y referencias globales candidatas Babel) contra la base actual para reconciliar las modificaciones de P1.1l–m y P1.1n cortes 1–2. No se reabre el inventario de escrituras player ni la revisión de AF. Solo cruces con exactamente un extremo en interfaz y el otro en datos/fórmulas/sistemas/motor/adaptadores. No se reauditan las relaciones internas ni las 296 relaciones históricas de todos los subsistemas de P1.1j. Aquí se identifican 76 relaciones direccionales agregadas de frontera. Los adaptadores se incluyen para hacer explícita su protección. Los archivos de pruebas no son una prueba de cobertura de ejecución.

| Naturaleza y dirección | Legítimas | Indebidas estructurales | Protegidas | Total |
|---|---:|---:|---:|---:|
| Import UI → núcleo/adaptador | 171 | 0 | 19 | 190 |
| Import núcleo/adaptador → UI | 33 | 0 | 3 | 36 |
| Global candidato UI → núcleo/adaptador | 5163 | 0 | 415 | 5578 |
| Global candidato núcleo/adaptador → UI | 5 | 322 | 147 | 474 |
| Total de observaciones | 5372 | 322 | 584 | 6278 |

226 enlaces literales únicos (190 entrantes, 36 salientes; 34 salientes si se excluyen adaptadores). 6052 ocurrencias globales con proveedor candidato único, correspondientes a 1902 pares direccionales de archivos. No sumar los pares a las ocurrencias; tampoco interpretar 6278 como dependencias únicas o errores. La matriz conserva 856 filas (los grupos de globals suman sus ocurrencias); la agregación ordinaria UI→núcleo registra subsistema, proveedor, símbolo, número de archivos y acceso léxico. Los inversos/protegidos registran archivo y líneas, salvo los consumidores ordinarios de motor/tiempo, agrupados originalmente. Algunos pares pueden aparecer en ambos mecanismos. El AST no demuestra alcance dinámico, flujo transitivo, ejecución de cada rama ni pureza de una lectura de objeto.

## Criterio de clasificación

- **Legítima**: consumidor UI llama/consulta al dueño candidato o composición/lifecycle explícito. La calificación es de dirección y no equivale a confirmar autorización semántica de toda llamada o escritura de propiedades. Se conserva el dictamen P1.1m de escrituras/alias; no se presume que un `read` léxico implique inmutabilidad.
- **Indebida estructural**: dominio/motor depende de símbolo concreto de presentación, sin ser composición ni protegido. Son candidatos a desacoplamiento, incluso si la conducta actual es correcta. No son 322 bugs, ni 322 cambios necesarios ni prueba de contradicción de fórmula.
- **Protegida**: se conserva sin intervención. Adaptadores de persistencia/plataforma/servicio, shop-purchases y catálogo Discord, progress-checker, motor/tiempo y sitios explícitos de simulación offline. Protección conservadora de todo adaptador/tiempo (incluido consumo UI), no afirmación de que cada referencia sea comercial o indispensable. No modificar contratos ni orden.
- **Excepciones de resolución:** 7 ocurrencias fuera de la suma anterior; ElectronRuntime condicional protegido (1), DocumentTouch navegador (2 ocurrencias en un mismo sitio nominal), cuatro símbolos de estudios no resueltos en StudyStringPreview.vue (líneas 75–78). Se inspeccionó el método studyComponent, sin imports de esos cuatro nombres en el archivo; no se demuestra ejecución ni propietario y se canalizan como un caso de evidencia, sin afirmar que rompe juego. No se cuentan como cruces confirmados ni se corrigen por nombre.

- D01: Frontera de plataforma/persistencia/servicio/comercial/tiempo excluida de intervención.
- D02: Ensamblaje explícito de catálogo/registro de globals en raíz histórica (P1.1f–i); no es lógica de dominio.
- D03: Consumo explícito desde UI; dirección permitida, no certifica efectos transitivos.
- D04: Frontera de plataforma/persistencia/servicio/comercial/tiempo; preservar aunque exista acoplamiento.
- D05: Efecto visual/navegación/tutorial concreto desde núcleo: separar solicitud y ejecución visual; no presupone error de juego.
- D06: Composición/lifecycle de navegador (onload, onblur, inicialización, eventos); no es cálculo.
- D07: Presentación/control de simulación offline: preservar cadencia, progreso, decisiones y resultado.
- D08: Formateo dependiente de presentación desde núcleo: separar proyección sin cambiar valores.
- D09: Dependencia de editor/representación visual desde lógica: verificar contratos de compilación y configuración antes de intervenir.
- D10: Dependencia concreta de configuración o modelo visual desde núcleo: comprobar autoridad y preservar efectos.
- D11: Dirección UI→dueño candidata permitida; acceso léxico, no implica pureza ni sustituye P1.1m.
- D12: Consumidor de contrato temporal protegido; conservar.

## Evidencia e intervención recomendada

Las 33 importaciones inversas no protegidas están exclusivamente en game-database.js (12), globals.js (13) y merge-globals.js (8); 3 protegidas: Discord en catálogo/servicio (2) y devtools en plataforma (1). Son composición explícita, no una regresión automática de las 22 inversiones anteriores. No se ordena mover el ensamblaje sin verificar inicialización.

| Zona | Ocurrencias globales inversas indebidas |
|---|---:|
| Motor/comandos | 1 |
| Motor/estado | 2 |
| Motor/simulación | 29 |
| Automatización | 83 |
| Economía | 4 |
| Producción | 42 |
| Progresión | 161 |
| Total, 55 archivos | 322 |

Por familia: efectos visuales/navegación/tutorial 162; formateo 100; editor/representación visual 50; configuración/modelo visual 10. Son paquetes técnicos, no operaciones económicas equivalentes. Ejemplos reales contrastados: `event-hub.js:34` despacha a GameUI tras el evento lógico; `game.js:84–86` combina notificación y actualización al cambiar un estado; `game.js:631–638` consulta y elige pestaña; `game.js:889–1038` muestra/controla progreso offline y queda protegido (10 ocurrencias); `game.js:1052–1096` contiene cinco ocurrencias de composición/lifecycle. En el inventario inverso de sistemas se distinguen consumidores de formato, Modal, Tab, Tutorial, GameUI, editor Automator, temas y cosméticos. La clasificación por dirección/proveedor y tipo es conservadora; no pretende que se haya leído el flujo completo de cada sitio ni que todos puedan extraerse con el mismo puerto.

Orden propuesto, solo después de autorización:
1. Verificar EventHub y los cuatro sitios de economía (puchasable, rebuyable, currency), con contratos de orden de eventos, saldo exacto, coste, límites y actualización visual; no corregir notificación eliminándola.
2. Progresión/producción: separar notificación y navegación del cálculo, manteniendo guardas; si UI toma decisiones funcionales, identificar dueño antes de mover. Priorizar 161 + 42 según riesgo, no volumen solamente.
3. Automatización: especial atención a compiler, automator-commands y automator-backend (editor, UIID, mapas); comprobar compatibilidad scripts, roundtrip, orden y errores antes de modificar.
4. Simulación/estado no protegidos: tratar cada grupo independientemente; nunca alterar loop offline, persistencia, arranque, tiempos, ni compras. Los 100 usos de formato candidatos no obligan a mover aritmética.
5. Canalizar los cuatro nombres sin dueño como un único hallazgo; buscar ejecución y publicación real antes de dictaminarlo. Mantener las 584 observaciones protegidas.

## Certificación de lectura

743 fuentes; 1588 aristas literales internas; 0 fallos de parseo, imports sin resolver, dinámicos no literales o ciclos estáticos de archivo. SCC agregada de 19 subsistemas estática no equivale a 19 ciclos; el inventario combinado global sigue señalando una SCC candidata de 609 módulos (22 subsistemas), no prueba un ciclo real de ejecución. El escáner global registró 15188 referencias candidatas totales, 52 sin resolver, 1 export no registrado y 1 publicación múltiple, y 2 sitios dinámicos globales; la tabla solo clasifica frontera con candidato único. No se declara independencia runtime ni SSOT global.

El job recompuso inventarios con Node 22 y npm ci lockfile; diff exacto contra base de Arquitectura-Objetivo, Benchmarking, copia literal de Laboratorio y árbol de trabajo: sin modificaciones. No se ejecutaron de nuevo 105 contratos ni 26 pruebas integrales, pues no hay cambio runtime; su última evidencia es [CI 52644347607](https://github.com/JJCO2000/videojuegos/actions/runs/52644347607), con I04 offline PASS. No se certifica build completo ni arranque frío offline. P1.1n permanece abierta.

## Archivos reproducibles
- [Dictamen](dictamen-frontera.tsv), [agregados](relaciones-frontera.tsv), [excepciones](referencias-no-resueltas.tsv), [métricas](metricas.json), [extractor](extraer-frontera.py). La CI temporal en rama de evidencia conserva comandos exactos y salida de extracción.
