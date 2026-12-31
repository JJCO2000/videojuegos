# P1.1n — Corte 7G.1: evaluación de familia E

Base certificada cf8029de26a609f08d7eaee95ddd1111a3dd6f4b. Inventario original 7A, cinco grupos G012 (10), G013 (15), G014 (2), G017 (23), G023 (1). 51 referencias mapeadas por blob, línea, columna y consumidor. G023:491 ahora línea 492. G012:262 contiene dos ocurrencias.

## Dictamen semántico inicial, sujeto a pruebas
| Paquete | Referencias | Decisión provisional y razón |
|---|---:|---|
| Borrador y límites | 3 | Consulta funcional imprescindible al borrador vivo, no al texto persistido; frontera directa indebida. |
| Undo/redo y pestaña | 6 | Guardas (2), persistencia/compilación y actualización de editor (4); no sustituir pestaña activa ni variar pila/orden. |
| Resaltado | 9 | Proyección visual ubicada en backend; separar de ejecución sin alterar guardas ni índices. |
| Desplazamiento | 3 | Proyección visual y ciclo de montaje; no convertir el preacceso de CodeMirror en guarda silenciosa. |
| Traducción de línea | 1 | Proyección consumida por log/ejecución; requiere conservar mapa vivo de bloque/llave. |
| Conversión de modalidad | 3 | Borrador, conversión y guardado; no omitir fallback preserveText; backend conserva decisión y persistencia. |
| Limpieza de editor | 2 | Ciclo de presentación, texto sin editor inicializa; bloques usan temporizador 0; no homogeneizar. |
| Catálogo de bloques | 23 | Dependencia legítima de la conversión a bloques, no de la ejecución; ubicación mixta en AutomatorCommands. Comparar reubicación de catálogo frente a separación de Blockifier, sin copiar gramática ni catálogo. |
| Identidad de bloques | 1 | Dependencia legítima de Blockifier, UIID compartido con clonación. No introducir segundo contador. |

Agrupación técnica: 13 referencias funcionales directas (borrador, undo/redo, traducción, conversión), 12 proyecciones (resaltado y desplazamiento), 2 ciclo de vida, 24 dependencias de conversión visual en módulos mixtos. No clasificar las 24 como dependencias de ejecución ni decidir 51 intervenciones por defecto.

## Evidencia reutilizada
7F.1/7F.2: F703 (fallback preserveText en navegador), prueba aislada de cambio normal texto→bloques y bloques→texto; 7E.2/7F.2: contratos PEND-01/02/03/04, PACK-05, K2 y regresión acumulada de 146 escenarios/146 contratos. Estos no demuestran todos los flujos del editor. No se repiten pruebas certificadas porque el runtime es idéntico.

Pruebas focales nuevas: conversión por 23 sitios de catálogo y asignación compartida UIID; borrador sobre límite, undo/redo y guarda de pestaña; conversión normal, mapeo de líneas, resaltado y limpieza; scroll y montaje. Resultados observados y rutas no demostradas se registrarán antes del dictamen final. No se modifican consumidores ni se inicia 7G.2. G101:116, contador emoji y main intactos.
