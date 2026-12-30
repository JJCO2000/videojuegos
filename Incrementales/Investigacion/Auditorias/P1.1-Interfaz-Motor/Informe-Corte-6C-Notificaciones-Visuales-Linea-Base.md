# P1.1n — Corte 6C.4: línea base del proveedor común de notificaciones visuales

**Dictamen:** línea base certificada del proveedor y sus rutas probadas, no desacoplamiento. Base de ejecución `902e18c16e7e7c387db0b03b509a3bf79610c357`; candidato de prueba `3ad06424e0f5d3688888c3eb21be0c66747aa626`. [CI exitoso](https://github.com/JJCO2000/videojuegos/actions/runs/52778906180/job/163362450325). [Evidencia exacta](evidencia-corte-6C-notificaciones-visuales-linea-base.json), [matriz aislada](caracterizar-notificaciones-visuales.cjs) y [sonda DOM](probe-navegador-notificaciones-visuales.cjs). Cero cambios en el laboratorio de ejecución; workflow temporal eliminado y restauración del runner comprobada.

## Continuidad del propósito: SSOT y general → particular

No es un cambio de diseño, monetización, reglas de juego ni una reescritura. El motor conserva autoridad exclusiva sobre los hechos funcionales (saldo, coste, progresión, guardas, decisiones y registros). El proveedor `src/interfaz/proyecciones/core/notify.js` (blob `0b9e7a875921b5c3d957c6780e452115142ff869`) conserva autoridad sobre cómo se presenta un aviso (nodo, clase, animaciones, duraciones y cierre). `ui.js` (blob `79b7b19a75e9a715d0498d2e0318a9ca2d8d1217`) publica exactamente el mismo notify. No confundir con AutobuyerNotificationPresentation de EC03, que actúa sobre disparadores de pestaña persistentes. No duplicar autoridad ni transportar estados, cálculos o guardas al proveedor; tampoco mover la generación de mensajes a una capa que los reevaluaría después de un cambio de estado. Un futuro puerto síncrono debe delegar a la misma autoridad, no mantener otra cola, otra tabla de duraciones o un segundo DOM. Primero caracterizar proveedor común, después cada familia de consumidores.

Se conciliaron 23/23 ocurrencias N01–N23, en 13/13 archivos (todos los blobs coinciden con el inventario 6C.1, U01 excluido por 6C.3). 21 de progresión y 2 de producción. Categorías: error 8, success 8, reality 3, infinity 1, blackHole 2, strike 1. Duraciones por sitio: 20 predeterminadas, una 7000 ms, dos 10000 ms. Son ocurrencias léxicas, no cantidad de avisos en una partida. El proveedor también ofrece info, eternity y automator; se probaron las nueve categorías, sin auditar otros consumidores.

## Contrato observado

- Con GameUI.initialized verdadero: llamada síncrona crea y añade un DIV al contenedor existente; retorno undefined. Texto como textContent (no HTML), clase base y categoría, clase de entrada. Las nueve rutas delegan al mismo procedimiento.
- Temporizador de entrada 500 ms. La duración de visibilidad se cuenta desde append y su valor predeterminado es 2000 ms; al vencer comienza la salida, que programa la eliminación 500 ms después. Ejemplo 2000 → eliminación programada a 2500 ms desde append. 7000 → 7500; 10000 → 10500. No confundir duración del temporizador de entrada con el tiempo adicional de salida. Son tiempos programados, no garantía de reloj de pared.
- Clic llama a leave; detiene entrada si hace falta, agrega clase de salida y programa una eliminación. Clic repetido o vencimiento posterior no añade otra eliminación ni resucita el nodo. En el fixture, clic a 100 ms, eliminación a 600 ms, vencimiento original aún programado pero inofensivo. No se incorpora cancelación de temporizadores.
- Si no inicializado: reintenta cada 500 ms con los mismos argumentos; no consulta contenedor ni añade aviso en ese momento. Se probaron 1, 2 y 4 reintentos; con múltiples llamadas, conserva duplicados y orden de inserción. En navegador, llamadas iniciales en t=0 y append a t=1500, eliminaciones a t=9000, 9000 y 12000 para duraciones 7000, 7000 y 10000.
- Si el contenedor falta o append falla ya inicializado, la excepción se propaga (mismo objeto de error inyectado en append). Si el fallo ocurre en reintento, emerge de ese callback; no retorna excepción al emisor anterior ni se reintenta estando inicializado. No introducir fallback silencioso.
- showBlackHoles es propiedad de la fachada, pero llamar directamente blackHole cuando es false aún muestra aviso, observado en I46. No agregar una guarda nueva dentro del proveedor; respetar las políticas actuales de sus consumidores. No se ha investigado aquí la ubicación de todos los lectores de esa propiedad.
- En cuatro escenarios DOM deterministas, estado completo serializado de player antes y después idéntico; cero llamadas a GameUI.update/dispatch. La matriz aislada usa proxies que lanzan ante lectura/escritura de player, Currency y EventHub; no se detecta acceso por ninguna ruta probada. Esto es evidencia del proveedor, no demostración de pureza transitiva de los consumidores.

## Pruebas

| ID | Resultado |
|---|---|
| I46 | Nueve categorías, texto literal, default, clases, flag blackHole, ausencia de escritura y update. |
| I47 | Duraciones 0,25,500,7000,10000 ms; clic temprano y repetido, eliminación única. |
| I48 | Inicialización demorada, repetidos, orden, duración desde append y eliminación. |
| I49 | Excepción síncrona por append/ausencia de contenedor y diferida por reintento; estado intacto. |
| I50 | Temporizadores nativos de Chromium: entra, termina entrada, sale y se retira. No se exige tiempo exacto de pared. |

79 casos aislados (63 categoría×duración, 9 cierre, 3 reintentos, 1 duplicados, 3 fallos), 79/79. 50 integraciones (45 históricas y cinco nuevas), 50/50, cero errores de página. 118/118 contratos. Regresiones acumuladas: U01 51/51, producción 311/311, monetarias 650/650, eventos/economía 12/12. Snapshots previos: producción 6/6 exactos, U01 6/6 exactos. Se congelan los cinco resultados completos; futura delegación debe conservar estructuras, argumentos, orden, clases, temporizadores programados y excepciones exactamente.

No se certifican píxeles ni valores CSS computados, ni todos los escenarios de tiempo real bajo carga. No se realizó arranque frío de producción, guardado real ni integración externa. La etapa corresponde al proveedor, no certifica aún los 23 productores ni su orden funcional específico. Cero cambios de ejecución, cero dependencias eliminadas, cero nuevas autoridades; 23 notificaciones pendientes (21 progresión, 2 producción). No se reescaneó todo el grafo por ausencia de cambios de ejecución: métricas de referencia 6C.3, 6044 referencias implícitas de frontera, 314 indebidas candidatas, 584 protegidas y 0 ciclos de módulos prohibidos.

## Siguiente

6C.5: línea base específica de N19 (rechazo de rifts), primer consumidor de alcance bajo según 6C.1. Probar rechazo cuando inactiva y exactamente dos activas, rama permitida, bandera/estado preservado, retorno y efecto DOM, error del proveedor, sin tocar código. Solo entonces diseñar/reutilizar el puerto síncrono y modificar una familia con contraste de N19 y del proveedor común. No iniciar P1.2 ni alterar monetización, offline, reglas o interfaz.
