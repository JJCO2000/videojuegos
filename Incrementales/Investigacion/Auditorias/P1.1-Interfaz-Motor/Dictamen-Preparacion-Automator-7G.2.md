# P1.1n — Corte 7G.2: preparación de Automator

Base de evaluación: 024a5ad241a953406a48e68c2dff6406638a52a0; base de runtime certificada: cf8029de26a609f08d7eaee95ddd1111a3dd6f4b. Alcance exclusivo de investigación: ningún consumidor, proveedor, original ni rama principal se modifica.

## Evidencia individual y límites

- 27/27 accesos directos instrumentados por ocurrencia (blob, línea/columna, ID de 7A), 9 escenarios controlados, incluyendo dos referencias distintas de una misma línea; 131 ejecuciones registradas. Las ocho fuentes/proveedores mantienen los hashes de 7G.1.
- Se ejecutan cuerpos originales de AutomatorData, AutomatorHighlighter, AutomatorScroller, los métodos seleccionados del backend, BlockAutomator y AutomatorTextUI. CodeMirror, DOM, compilador/bloquificador, reloj diferido y parte de la ejecución son dependencias controladas. Undo/redo y conversión observan el orden respecto a saveScript controlado; el noveno escenario ejecuta adicionalmente el saveScript y AutomatorScript.save reales con compilación y parada controladas. No se equipara una traza aislada con la integración real.
- Se reutilizan los cinco escenarios de navegador G701–G705 certificados en 7G.1, incluidos el primer run 53052567457 (3 aprobaciones; fixture incorrecta en G702) y el complementario 53052849484 (2 aprobaciones; G702 ya con la pestaña real). 23/23 rutas de catálogo y secuencia de ID compartida observadas, conversión bidireccional, undo/redo, borrador sobre límite, resaltado, scroll y limpieza. No se repite navegador si el árbol completo del runtime es idéntico; la regresión conjunta sí será obligatoria después de modificar consumidores.
- G7-F01: ID 0 se cuenta como línea omitida en traducción de bloques, conservado [1,1,1,2]. G7-F02: scroll de texto sin editor produce TypeError bajo fixture controlada, sin demostrar alcance natural; no corregir. G101:116 y contador emoji adicional permanecen fuera de alcance.
- Las evidencias cubren los escenarios probados y las 27 posiciones; no prueban todos los estados posibles, ni constituyen una equivalencia de un candidato aún inexistente.

## Decisión de ubicación: 24 dependencias legítimas

Análisis AST de las 23 ocurrencias de automatorBlocksMap y la única de UIID: todas están respectivamente dentro de propiedades blockify y de Blockifier, ninguna en el Compiler de ejecución. El catálogo y mapa tienen una definición canónica en AutomatorBlocks.vue, y la secuencia UIID una definición en ui.js y uso compartido por clone y Blockifier. Se mantiene la intención de conversión, no se prescriben 24 adaptadores.

Alternativas: (1) dejar la ubicación actual conserva acoplamiento hacia Vue; (2) mover todo Blockifier obliga a exponer Validator/BaseVisitor o mover piezas compartidas y altera el reparto de la gramática; (3) mover sólo las autoridades que comparten edición y conversión elimina el origen UI sin mover la gramática ni duplicar identidad. Se selecciona (3).

- Catálogo y mapa: mover juntos a un módulo de datos de autoría compartido en la política existente de Automator (directorio sistemas/automatizacion/politicas/core/automator). Mantener el mismo array, la misma derivación de mapa y los mismos callbacks diferidos de desbloqueo; no replicar reglas ni invocar reglas al importar. Usar importación explícita desde AutomatorCommands y paleta Vue. Verificar orden de arranque de extensiones mapToObject; conservar inicialización equivalente y las exportaciones públicas necesarias sin duplicar el registro global.
- ID: reubicar la única secuencia genérica a utilidad neutra de datos generales, con importación explícita en Blockifier y fachada ui.js ligada a la misma instancia para compatibilidad de otros consumidores. No crear contador adicional, cambiar el inicio en cero, persistirlo ni resetearlo al cargar. Un módulo de identidad separado del catálogo se justifica por su naturaleza genérica, no un nuevo puerto. Confirmar la totalidad de consumidores, composición y ausencia de ciclos en implementación antes de retirar exportaciones. La prueba no afirma haber inventariado todos los posibles usos UI externos.
- No modificar validación, lexer, Compiler, gramática, ejecución de comandos, ni trasladar reglas de usuario al catálogo.

## Paquetes mínimos seleccionados, aún sin modificar

| Paquete | Referencias | Tratamiento |
|---|---:|---|
| A. Borrador, historial, traducción, conversión | 13 | Reutilizar FunctionalPresentation síncrono para consultas/acciones reales sobre edición; las reglas 10000/60000, estado persistido, guardas, buffers, save/compile/stop y orden de changeModes quedan en el responsable actual. Agrupar operaciones por intención, no por ocurrencia. Conservar parseTextFromBlocks como única conversión y su orden original. |
| B. Proyección visual | 12 | Reubicar los helpers existentes de resaltado y scroll a presentación, conservando líneas y métodos en una sola instancia. Canalizar llamadas del backend con operaciones de alto nivel del límite existente, sin adaptar cada acceso a CodeMirror. Preservar scroll, clases y cálculos. |
| C. Limpieza | 2 | Una operación síncrona de la frontera existente que seleccione el editor, conservando inicialización de texto y callback de bloque a 0 ms; sin duplicar lógica. Compatible con A/B; una sola regresión. |
| D. Autoridades de conversión | 24 | Reubicaciones canónicas anteriores; preservar 23 rutas del catálogo y el contador compartido. No son 24 errores funcionales ni 24 puertos. |

A/B/C compartirán la regresión de comportamiento y D el contraste de catálogo/ID, agrupados en una sola validación integrada tras la implementación. No fijar por anticipado el número de métodos nuevos: justificar cada operación por acceso eliminado y reutilización; revisar si una operación ya existente basta. Antes de implementar, verificar ensamblaje, imports, exportaciones y consumidores de helpers; después contrastar línea base aislada, G701–G705 y suite acumulada (146 escenarios de navegador de 7F.2), contratos, grafo sin ciclos ni dependencias indebidas nuevas, estado/economía y mecanismos protegidos. No repetir auditorías históricas.

## Criterio de cierre de preparación

27/27 posiciones ejecutadas y resultados reproducibles; 24/24 decisiones de ubicación sustentadas; runtime idéntico a 7G.1 y 7F.2; evaluación 7G.1 registrada. La certificación automatizada de esta preparación debe superar la comparación exacta antes de iniciar la implementación. No acredita desacoplamiento: el contador histórico permanece en 182/182 referencias previamente certificadas; las 51 de E no se suman. 7G.2 preparación y futura ejecución se separan explícitamente; no se inicia otro corte ni se fusiona main.
