# P1.1n — Corte 6C.6: desacoplamiento síncrono de N19 (Rifts)

**Dictamen:** certificado para las rutas de 6C.5 y regresiones acumuladas. Base `705b8b6aa3fa8f8a277d1c8fc0ef7ac723a71eb7`; candidato probado `82108270d6d6f30f081b59ebe70c5f588358f9d6f`. [CI exitoso](https://github.com/JJCO2000/videojuegos/actions/runs/52782683415/job/163375343226). [Evidencia completa](evidencia-corte-6C-N19-certificacion.json), [línea base congelada](evidencia-corte-6C-N19-linea-base.json). El workflow temporal se retira, la restauración del runner y el alcance exacto fueron verificados.

## Intervención y SSOT

- `src/sistemas/progresion/niveles/core/celestials/pelle/rifts.js`: import explícito y una sustitución de GameUI.notify.error por VisualNotificationPresentation.error. Nada más; el blob anterior se reconstruye de forma exacta.
- `src/motor/comandos/core/presentation-ports.js`: único puerto común VisualNotificationPresentation, inicialmente expone error. Usa createPort existente, registro único y fallo explícito si no se registra; no posee estado de jugador, temporizadores, cola, políticas, mensajes, duraciones ni fórmulas.
- `src/interfaz/proyecciones/core/presentation-adapters.js`: registro que delega inmediatamente a GameUI.notify.error(...args), con resolución viva del receptor y del método, preservando número/identidad de argumentos, resultado, excepción y ausencia de espera. No confundir con disparadores EC03. No se migran otros consumidores de forma anticipada.
- `notify.js`, las vistas de Rift, configuración, estado, Currency, fill, límites, offline y otros 22 consumidores no se modifican. Exactamente tres archivos de ejecución modificados; se incluyen pruebas de reversión byte a byte y conservación de las pruebas históricas.

El motor conserva la fuente de verdad de banderas, conteo y guarda; el proveedor original conserva el único DOM, tiempos, clases y política de entrega. El puerto no replica ninguna información ni altera su autoridad.

## Contraste exacto

Los cuatro escenarios I51–I54, incluidos los 160 estados completos de la matriz y todos sus datos anidados, coinciden exactamente con la línea base reforzada. Comparación estructural estricta y contraste independiente de igualdad JSON; no se aplica tolerancia adicional. El estado se compara mediante serialización con el convertidor real del juego que incluye Sets. Saldos no nulos conservados: IP 1e120, Replicanti 1e250, EP 1e80, DT 1e60; porcentaje gastado 0.125, decay disponible 0.375.

| Caso | Antes | Después |
|---|---:|---:|
| Rechazo (inactivo y exactamente 2 activos) | 30 | 30 |
| Activación | 50 | 50 |
| Desactivación | 80 | 80 |
| Subconjunto activación con >2 activos sintéticos | 25 | 25 |
| Matriz total | 160 | 160 |

I52 mantiene secuencia normal y diferencia directa maxed/locked frente a guarda de interfaz. I53 conserva avisos duplicados, retorno ignorado y reintento de inicialización sin reevaluar la decisión del motor. I54 mantiene propagación síncrona de excepción con identidad, rechazo sin escrituras, ausencia de contenedor y rama permitida independiente de presentación. El caso anómalo de igualdad exacta active === 2 y la ruta directa maxed/sin strike siguen intactos; no declarar alcanzabilidad legítima ni corregirlos en este desacoplamiento.

177 casos aislados antes/después idénticos en resultados; candidato ejecuta puerto y adaptador reales. Los cuatro contratos nuevos validan prueba de tres predecesores, receptor/método vivo y argumentos exactos (incluso omitidos/undefined), error de registro incompleto/duplicado/ausente, excepción del proveedor y rechazo sin registro con rama permitida independiente. El fallo por falta de registro es deliberado y explícito del nuevo contrato; no se afirma que el mensaje de error de ese estado de ensamblaje hipotético sea igual al del antiguo GameUI ausente. Con registro realizado, ausencia de GameUI y excepción de proveedor conservan la propagación original. Ningún cambio de código del proveedor ni de la sonda de navegador.

## KPIs antes/después

| Indicador | Antes | Después |
|---|---:|---:|
| Aisladas N19 | 177 | 177 |
| Aisladas visuales | 79 | 79 |
| Aisladas U01 | 51 | 51 |
| Aisladas producción | 311 | 311 |
| Aisladas monetarias | 650 | 650 |
| Eventos/economía | 12 | 12 |
| Contratos | 118 | 122 |
| Integraciones navegador | 54 | 54 |
| Snapshots N19 exactos | 4 | 4 |
| Snapshots visuales/U01/producción exactos | 17 | 17 |
| Referencias explícitas módulos | 1595 | 1596 |
| Enlaces estáticos frontera | 226 | 226 |
| Referencias implícitas globales totales | 15184 | 15184 |
| Referencias implícitas de frontera | 6044 | 6043 |
| Pares implícitos de frontera | 1895 | 1894 |
| Importaciones core→UI | 34 | 34 |
| Ciclos prohibidos / imports sin resolver / errores análisis | 0 | 0 |
| GameUI pendientes C6C | 23 | 22 |

Diferencia global exacta: una ocurrencia INVERSION_UI eliminada (rifts.js→ui.js, GameUI) y una INTRASUBSISTEMA añadida (presentation-adapters.js→ui.js, GameUI). Es movilidad de la llamada a la capa correcta, no desaparición de la capacidad de mostrar el aviso. No nuevas inversiones, 52 candidatos sin resolver léxicos, 1 export no registrado candidato, 1 publicación múltiple, 2 sitios globales dinámicos: sin empeoramiento. La conciliación heredada da 314→313 indebidas candidatas, progresión/producción 200→199 (160→159 de progresión, 40 de producción), 584 protegidas. No reclasificación semántica global. 122/122 contratos, 54/54 integraciones, 0 errores de página. Se preservan 21 instantáneas exactas (4 N19 y 17 históricas). Ninguna regresión observada en los escenarios probados.

## Límites y siguiente

No se certifican acceso legítimo a estados sintéticos >2 activos, clic DOM manual (método de delegación comprobado en VM y autoridad directa en navegador), ticks de drenaje, simulación offline, arranque frío, servicios ni guardado real. No se modificaron esos componentes. Quedan 22 sitios de notificación (20 progresión, 2 producción). Siguiente propuesta 6C.7: construir la línea base específica de N01–N02 (familia de glifos), incluyendo ramas, categoría original, inventario y formato, orden de RNG/escritura/notificación y propagación de fallo, antes de reutilizar el mismo puerto. No iniciar P1.2 ni resolver anomalías funcionales sin un corte propio.
