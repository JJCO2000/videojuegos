# P1.1n — Dictamen final del Corte 7 y conciliación histórica

**Dictamen: cierre certificado en el alcance inventariado y probado; no certificación universal de SSOT ni aislamiento total.**
Base de evidencia: 6375e428e6c3746aad8f7c01101cf0d8cbeb62de. Último runtime certificado: 307376f1b6eee9bcb9602c1cd48ecac934fa58d6. No se cambia runtime, consumidores, Benchmarking ni main; no nueva prueba integral. La verificación documental comprueba blobs, ancestros, identidad de runtime e inventario.

## Conciliación exacta

El inventario inicial tiene 856 filas y 6,278 observaciones: 322 indebidas, 584 protegidas y 5,372 legítimas. El cierre post-I2 retiró 41 (39 GameUI, dos TabNotification); el Corte 7 trató las 281 restantes. La conciliación individual se hace por grupo, línea histórica y ordinal, no por suma de paquetes. 125 filas de disposición de 123 grupos originales, 274 claves grupo/línea, 281 identidades únicas. Se verifican los ocho desplazamientos de líneas de 7C en dos archivos contra los blobs de 7A y 7C.1.

| Corte | Familias | Desacopladas | Legítimas reubicadas | Protegidas provisionales |
|---|---|---:|---:|---:|
| 7B.2 | B/F | 34 | 0 | 0 |
| 7C.2 | A | 75 | 0 | 0 |
| 7D.2 | C | 33 | 0 | 0 |
| 7E.2 | G/K | 14 | 0 | 0 |
| 7F.2 | D/I | 26 | 0 | 0 |
| 7G.2 | E | 27 | 24 | 0 |
| 7H.3 | H/L/M/J | 43 | 0 | 5 |
| Total | | 252 | 24 | 5 |

322 = 41 + 252 + 24 + 5. 293 referencias directas históricas retiradas/desacopladas (90.99% de las 322); 24 reubicadas bajo autoridades legítimas, 5 con protección provisional expresa. Conciliación histórica 6278 = 293 + 24 + 5 + 584 + 5372. No equivale al censo actual del grafo; 584 protegidas y 5372 legítimas corresponden a etiquetas históricas, no a una recertificación individual. Ninguna de las 281 queda sin disposición; las cinco provisionales no se declaran independientes.

## KPIs comparables (post-I2 → post-7H.3)

| Indicador | Antes | Después | Delta |
|---|---:|---:|---:|
| Referencias cruzadas implícitas | 6011 | 5736 | -275 (-4.57%) |
| Dependencias cruzadas estáticas | 226 | 229 | +3 |
| Referencias implícitas globales | 15158 | 14968 | -190 |
| Referencias directas core→UI estáticas | 34 | 34 | 0 |
| Escrituras UI | 166 | 163 | -3 |
| Módulos analizados | 743 | 747 | +4 |
| Ciclos de módulos estáticos | 0 | 0 | 0 |
| Importaciones estáticas no resueltas | 0 | 0 | 0 |
| Errores de análisis sintáctico | 0 | 0 | 0 |
| SCC combinado de módulos (tamaño) | 604 | 605 | +1 |
| SCC estático de subsistemas (tamaño) | 19 | 20 | +1 |
| SCC combinado de subsistemas (tamaño) | 22 | 22 | 0 |

Persisten 52 candidatos globales no resueltos, 1 exportación no registrada, 1 publicación múltiple, 2 accesos globales dinámicos. No son todos fallos confirmados; no se han descartado. La reducción de cruces implícitos no prueba que el grafo global sea acíclico. El aumento de cruces estáticos y tamaños de SCC impide declarar una mejora universal.

## Evidencia y SSOT

Ocho certificaciones ancestrales verificadas mediante GitHub y sus commits. Los resultados finales reutilizados son 146/146 contratos, 159/159 escenarios acumulados (158 en corrida 53076865473 y único reintento E705 en 53077489274), cero errores de página, 118 comparaciones históricas exactas y 8 normalizadas sin discrepancias. 48/48 referencias focales, incluidas cinco líneas protegidas idénticas; no se vuelve a ejecutar el juego. Las pruebas históricas respaldan las autoridades AF-03/04/05/06 y PW-002/003/147/150, y el cierre I2.

Las operaciones de presentación delegan en proveedores originales; se preservan las reglas económicas y de progresión en el alcance comprobado. Se mantienen la autoridad de desbloqueos, estado persistente, formateadores, catálogo de conversión y protocolo Async; no se duplica la matemática para desacoplar. El caso de Sacrifice (7H-F01, TS304) conserva una divergencia descriptiva preexistente; el caso Pelle (7H-F02) es una diferencia intencional de contratos. Por tanto **SSOT certificado solo para las autoridades y cambios comprobados; SSOT universal no certificado.** Las cinco referencias de barra de progreso/final conservan protección provisional, sin prueba exhaustiva de todos los estados naturales.

## Registro independiente y siguiente paso

G101:116 (defecto de compatibilidad alcanzable con guardado no canónico), incremento emoji adicional, 7G-F01 (ID cero), 7G-F02 (altura antes de guardia; alcance natural no demostrado) y 7H-F01 quedan abiertos como intervenciones independientes, sin corrección silenciosa. Los candidatos globales y el SCC histórico permanecen explícitos como límites del cierre. No se fusiona main, no se modifica original ni se inicia otra etapa. Siguiente: decisión del responsable sobre el paso posterior de P1 y sobre cada hallazgo funcional independiente.
