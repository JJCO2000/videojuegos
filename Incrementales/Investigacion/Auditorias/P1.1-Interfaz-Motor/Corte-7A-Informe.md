# P1.1n — Corte 7A: clasificación de referencias estructurales

## Alcance y dictamen

Base de auditoría: `c03b6f550aaa817d8764aaa928d9ca1f77c166a8`. Inventario de revisión final post-I2, blob `0f7c8eece692de061500e7db1dbd66603696d807`. Se leyeron 61 archivos únicos de origen/proveedor en la base fijada. La matriz adjunta conserva identificadores, símbolo, proveedor candidato, rango, recuento histórico, líneas verificadas, hashes y criterio. G001–G123 son identificadores de la posición original (1-indexada), no nuevos símbolos; G002 y G119 se separaron por semántica. Se comprobaron 123 conteos originales (125 filas de disposición), 281 ocurrencias exactas en las líneas atribuidas. No se repitió el escaneo global. El método es comprobación lexical en ubicaciones conocidas y revisión estática del contexto/propietarios, no resolución universal de símbolos o certificación conductual.

| Dictamen de trabajo | Referencias | Implicación |
|---|---:|---|
| INTERVENIR | 182 | Acoplamiento estructural identificado; requiere una línea base y desacoplamiento según familia; no significa fallo funcional ni 182 cambios individuales. |
| EVIDENCIA_ADICIONAL | 64 | No elegir cambio todavía: autoridad del editor/compilador, persistencia y correspondencia matemática. |
| PROYECCION_ACOTADA | 28 | No requiere cambio funcional inmediato; la separación física de getters/callbacks queda condicionada a consumidores y objetivo de independencia. |
| PROTECCION_PROPUESTA | 7 | No tocar de momento; acoplamiento a simulación amplificada y final. Requiere evidencia y dictamen específico, no reclasificación histórica automática. |
| Total | 281 | Ninguna eliminada en 7A. |

Inventario previo intacto: 41 retiradas, 281 históricamente pendientes, 584 protegidas y 5,372 legítimas; las categorías de trabajo no se suman a las clasificaciones históricas. No se cierra P1.1n. 182 candidatas firmes a intervención, 64 pendientes de verificar, 35 aplazadas por naturaleza visual o protección propuesta; no se da por resuelta ninguna inversión estructural.

## Familias y autoridad

| Familia | Referencias | Dictamen | Riesgo dominante | Criterio |
|---|---:|---|---|---|
| A — Modal y mensajes inmediatos | 75 | INTERVENIR | medio | Modal y textos compuestos; decisiones de confirmación y sus argumentos permanecen en la autoridad actual. |
| B — Avisos de pestañas | 12 | INTERVENIR | alto | TabNotification: bits y conjunto persistente, condiciones y pestaña actual. |
| C — Navegación y citas | 33 | INTERVENIR | alto | Tab/Tabs, visibilidad, apertura y citas; reglas de disponibilidad existentes. |
| D — Tutorial | 17 | INTERVENIR | alto | Tutorial y TUTORIAL_STATE; estado persistente y reflejo UI. |
| E — Automator: edición, compilación de bloques y selección | 51 | EVIDENCIA_ADICIONAL | alto | Editor de texto/bloques, catálogo de bloques, UIID y pestaña activa. |
| F — Automator: diagnóstico y plantillas | 22 | INTERVENIR | medio | Formateo de mensajes/log y scripts generados. |
| G — Notación que interviene en la lógica | 4 | INTERVENIR | alto | Notations.current y Notation.emoji; la opción persistida y la vista no son necesariamente equivalentes al inicializar. |
| H — Proyecciones exclusivamente visuales | 28 | PROYECCION_ACOTADA | bajo | Descripciones, callbacks de formato, porcentajes, colores Ra y nivel de desbloqueo. |
| I — Gestos y selección manual | 9 | INTERVENIR | alto | Estado UI de doble clic y selección de glifos; afecta entrada y confirmación. |
| J — Simulación amplificada y final del juego | 7 | PROTECCION_PROPUESTA | alto | Modal progressBar, botones Quick/Skip, Async e intervalos. |
| K — Ciclo de vida y apariencia | 10 | INTERVENIR | alto | Reset New Game, opciones, tema, notación, cosméticos y animación; actualización de red Perk. |
| L — Descripciones matemáticas y SSOT | 11 | EVIDENCIA_ADICIONAL | alto | Pelle y sacrificio: fórmula descriptiva posiblemente duplicada frente a autoridad efectiva. |
| M — Historial de Eternity persistido | 2 | EVIDENCIA_ADICIONAL | alto | Texto de reto en player.records.recentEternities |

## Hallazgos determinantes

- G002: dos usos de formatInt en game.js:219 se guardan en recentEternities; las otras once pendientes son composición de informe de Lai'tela. No cambiar el formato de datos guardados sin pruebas. No confundir con las dos ocurrencias protegidas de 1002–1003; G004 excluye Modal de 890, G007 excluye Tabs de 1097 (legítima). Contar ocurrencias, no líneas; p. ej. G022 tiene dos por línea.
- G031–G032: Notations.current es dependiente de inicialización de GameUI. La comparación con Notation.emoji incrementa un requisito permanente en galaxyReset y maxBuyGalaxies; no sustituir por player.options.notation sin verificar ramas inicializadas/no inicializadas y compras bulk. No se corrige la cantidad actual aunque parezca discutible: el objetivo presente es equivalencia.
- G008/G015–G016 y demás tutorial: turnOffEffect limpia player y vista, tutorialLoop puede progresar en el mismo tick; moveOn muta ambos. No tratarlo como toast ni duplicar máquina de estados.
- G005 y demás TabNotification: tryTrigger y clearTrigger mutan bits y Set persistente. Distinguir de VisualNotificationPresentation; validar que el estado no se pierda, no crear un estado paralelo.
- G051/G060: las consultas isUnlocked condicionan el inicio de retos. No convertirlas en notificación unidireccional. Navegación también consume auto, cierre, visibilidad y cita.
- G012/G013/G014/G017/G023: editores tienen borradores por encima del límite no guardados, undo/redo, representación bloques/texto, IDs y conversión. El fallback preserveText protege texto autoritativo; no trasladar ni duplicar motor/parser por conveniencia. Auditar edición/ejecución antes de definir contrato.
- G068: los cuatro sitios ui.lastClickTime son doble clic de 750ms y guardas auto/manual, no economía nueva. G115 incluye consulta Modal.reality.isOpen, no solo show. G119-I es shiftDown en selección manual; G119-J son cuatro sitios de la barra. G087 impide avance de endState con barra activa; G114 compone información Quick/Skip del mismo protocolo. Las siete referencias J se conservan provisionalmente; son candidatas a excepción, no nuevas protegidas certificadas. No alterar Async, GameIntervals, botones, condiciones ni callbacks.
- G035 son callbacks de formato separados de effect/combine/conversion; G026 es texto derivado de power; G086 es porcentaje presentado; G094/G096 calculan colores a partir del tema. No tratar texto como autoridad del efecto. Las descripciones con constantes literales (p. ej. G074–G077) requieren contraste con autoridad si se propone cambiar su construcción. No aceptar duplicación de reglas porque sea texto.
- G089/G090 Pelle muestran valores calculados; G120–G122 Sacrifice construyen texto y descripción de exponentes con variantes hipotéticas, junto a cálculo efectivo. Riesgo SSOT a contrastar: no asumir divergencia ni equivalencia; no modificar fórmulas. G120 contiene dos usos (condición y fórmula descriptiva).
- G106 unlockSet no es solo cosmético: lee selección, decide fallback, escribe unlockedFromNG y emite aviso. G108 sincroniza notación, su setter emoji puede notificar. G105/G107/G109–G111 son reset y restauración; G112 y G118 actualizan red de perks/animación. Separar ciclo de vida de presentación sin alterar guardado ni compras.

## Secuencia propuesta (no iniciada)

1. 7B: línea base de B (12) y F (22), con reutilización de pruebas acumuladas de notificación, Automator y actualización. Son dos subfamilias independientes, 34 referencias. Confirmar primero si el contrato existente se puede reutilizar; TabNotification no es success/error. F conserva textos de scripts y errores. Implementación separada solo después de certificar.
2. 7C: A (75), mensajes/confirmaciones por subpaquetes de consumidor y riesgo. Agrupar GLYPHS, retos/prestigio/producción y reportes; no cambiar 75 sitios de golpe. Reutilizar infrastructura de presentación existente, sin crear un puerto por evento. Los textos persistidos M quedan fuera.
3. 7D: D (17), C (33) e I (9), por contratos de tutorial, navegación/guardas, gestos/selección. Separar efectos de lecturas y mutaciones; certificación por subfamilia antes de integración. Coordinar con A cuando un mismo flujo use ambos.
4. 7E: G (4) y K (10), transición de configuración, efectos de notación, restauración y ciclo de vida. Riesgo alto y separación de responsabilidades; preservar partida.
5. Investigación dirigida E (51), L (11), M (2): 64. Obtener evidencia antes de decidir paquetes de implementación. J (7) merece dictamen protegido específico; H (28) revisar consumidores solo si se requiere independencia de presentación y/o contraste de texto con fórmulas. Esta investigación puede adelantarse si una línea base de un paquete depende de ella.
6. Certificación final: recontar el inventario y justificar todas las referencias, medir dependencias, escrituras, autoridades, regresiones y asegurar que el grafo y código runtime coincidan con pruebas. No cerrar por porcentaje ni sumar excepciones sin dictamen.

## Validación y límites

- Los 123 grupos y 281 ocurrencias cuadran con el inventario post-I2; sin grupos perdidos, agregados ni dobles contabilidades en las filas dispuestas.
- No se ejecutaron pruebas dinámicas ni se modificaron archivos runtime. La equivalencia de cortes anteriores se conserva como evidencia histórica, no como nueva ejecución en 7A. No se declara 0 incidencias universales ni certificación global SSOT.
- Riesgo dominante no sustituye las pruebas por flujo. Los paquetes son propuesta de trabajo, no autorización para introducir funciones nuevas, duplicar reglas, reescribir el motor ni cambiar partidas.

Matriz detallada: [Corte-7A-Matriz.json](./Corte-7A-Matriz.json).
