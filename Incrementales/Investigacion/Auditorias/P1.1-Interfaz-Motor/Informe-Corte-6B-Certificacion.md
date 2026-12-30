# P1.1n — Corte 6B.2: desacoplamiento certificado de PR-U01 y PR-U02

**Estado:** PR-U01/PR-U02 resueltos en el alcance de este corte. P1.1n sigue abierta. Base exacta `8201d8d07f81e2a665cfbafccfeca64cfaa96afe`, candidato probado `3627f25cfb3d0210b1ab77a9e24e6f0393c1c368`. [CI 52770720906](https://github.com/JJCO2000/videojuegos/actions/runs/52770720906), job 163334495871, éxito en todos los pasos. [Workflow reproducible](https://github.com/JJCO2000/videojuegos/blob/3627f25cfb3d0210b1ab77a9e24e6f0393c1c368/.github/workflows/incrementales-p11n-produccion-correccion.yml) retirado tras certificación. [Evidencia estructurada](evidencia-corte-6B-certificacion.json); [línea base certificada](Informe-Corte-6B-Linea-Base.md).

## Intervención exacta

| ID | Archivo de ejecución relativo a src | Cambio |
|---|---|---|
| PR-U01 | sistemas/produccion/multiplicadores/core/tickspeed.js | Import explícito de EventPresentation y sustitución de GameUI.update() por EventPresentation.requestUpdate() dentro de buyTickSpeed. |
| PR-U02 | sistemas/produccion/multiplicadores/core/replicanti.js | Mismo import/sustitución dentro de ReplicantiUpgradeState.purchase. |

Dos archivos runtime, dos importaciones y dos sustituciones de llamada, sin nuevos puertos, adaptadores, estado, temporizador, listener ni cola. El contrato/fábrica de puertos y el adaptador UI existentes no cambian. El delegado resuelve la autoridad viva GameUI en el momento de llamada, conserva receptor y retorno, y no introduce await; el único vaciado diferido sigue siendo el de la UI original. Preserva la propagación de errores y el estado económico ya modificado antes de update. No se altera buyMaxTickSpeed, tutorial, caminos masivos chance/galaxies, automatización, fórmula, compra, restricciones, persistencia, tiempo, simulación offline ni áreas comerciales. Benchmarking y copia literal intactos.

Los blobs anteriores `fbb02f97177a42c2360606d18da392195c813c52` y `6a4a83f569d6af29a1d52e6a43180396532ed291` se reconstruyen retirando exclusivamente un import y revirtiendo una llamada de cada archivo. C6B-01 comprueba igualdad SHA-1 y cardinalidad. C6B-02/03 comprueban autoridad viva/receptor, llamada síncrona, identidad del retorno, ausencia/registro incompleto/duplicado y propagación de error. Los contratos antiguos conservan sus hashes y expectativas; referencias.test añade solo los dos consumidores explícitos del puerto y la reversión exacta se integra en PROJ-01 y EVENT-01 (Replicanti estaba protegido respecto de aquella auditoría de eventos, no se cambia su identidad de evento ni se reescribe un hash anterior).

## Contraste funcional

El mismo caracterizador, con la única adaptación de cargar el puerto y adaptador reales en ambos árboles, ejecutó 311 casos con las mismas aserciones y salida textual idéntica. Se reejecutaron los arneses EC03 y eventos/economía antes/después, con salida idéntica. La matriz sigue usando dobles numéricos y no certifica precisión Decimal; el navegador utiliza Decimal real. El probe I34–I39 y el fichero de línea base no se alteraron.

| Indicador | Línea base | Candidato |
|---|---:|---:|
| Matriz producción | 311/311 | 311/311 |
| Contratos históricos | 112/112 | 112/112 |
| Contratos nuevos de 6B.2 | — | 3/3 |
| Contratos totales | 112/112 | 115/115 |
| Integraciones reales | 39/39 | 39/39 |
| EC03 | 650/650 | 650/650 |
| Eventos/economía | 12/12 | 12/12 |
| Errores registrados de navegador | 0 | 0 |
| Comparación estructurada determinista I34–I39 | referencia | 6/6 idénticos |

Comparación exacta de los seis objetos completos de resultado, incluidos trazas y snapshots:
- I34: 5 rechazos; saldo 3000→2000 AM, coste 1000→10000, contador 0→1, mejoras libres 2, multiplicador 0.8892841262783459, base 790.8262572506409→703.2692372171105 y secuencia tutorial/debit/update/flush; idéntico.
- I35: NC2 dos solicitudes/un flush; NC9 una coincidencia positiva de coste y orden bump/debit/update/flush; idéntico.
- I36: tres subtipos, costes/baseCost, IPC, valores, restricciones EC8 y caps; 11 rechazos; idéntico.
- I37: intervalo repetido 100→81, dos débitos/dos solicitudes/un flush; masivos chance y galaxia sin solicitud; idéntico.
- I38: ocho compras en escalamiento lejano/remoto y EC6, factores y costes Decimal exactos; idéntico.
- I39: excepciones propagadas y compra comprometida sin actualización adicional; idéntico.

I01–I33 pasan también, incluidos I04/I33 offline; no se exige equivalencia bit a bit de los escenarios con reloj real variable. Se mantiene el build diagnóstico (13 recursos omitidos por catálogo, 98 solicitudes externas y 49 medios bloqueados), no se certifican build completo/arranque frío ni todos los estados posibles. No se introdujeron partidas reales. Runner temporal restaurado con cmp y diff limpio.

## Inventario de frontera antes/después

Mismos escáneres Corte 3/5, ahora ambos árboles con idénticas dependencias verificadas. Se compararon multiconjuntos de todas las referencias globales (archivo, propietario, símbolo, estado, clasificación, acceso), ignorando desplazamientos de línea. Exactamente dos observaciones retiradas, ambas GameUI→propietario ui.js en archivos objetivo, cero añadidas.

| Indicador | Antes | Después |
|---|---:|---:|
| Fuentes | 743 | 743 |
| Aristas estáticas internas | 1592 | 1594 |
| Sistemas→motor | 11 | 13 |
| Cruces estáticos de frontera | 226 | 226 |
| Ocurrencias globales totales | 15187 | 15185 |
| Ocurrencias globales de frontera | 6047 | 6045 |
| Pares globales de frontera | 1898 | 1896 |
| Progresión indebidas | 161 | 161 |
| Producción indebidas | 42 | 40 |
| Progresión + producción | 203 | 201 |
| Indebidas globales (clasificación conciliada) | 317 | 315 |
| Legítimas (heredadas) | 5372 | 5372 |
| Protegidas (heredadas) | 584 | 584 |
| Observaciones de frontera | 6273 | 6271 |
| Ciclos estáticos / imports irresolubles / errores de parseo / dinámicos no literales | 0 | 0 |
| SCC candidata combinada | 604 | 604 |

52 candidatos globales no resueltos, una exportación candidata sin registro, una publicación múltiple y dos sitios dinámicos globales, sin cambio. No confundir 315 inversiones candidatas con errores funcionales ni SCC candidata con ciclos reales. Dictámenes de otros sitios heredados del Corte 3/5/6A: no se declara reauditoría semántica completa. Las dos llamadas de efecto siguen existiendo mediante el puerto; no se declara independencia absoluta de la UI.

## Incidencias de certificación y cierre

52770303224: EVENT-01 detectó hash histórico de Replicanti protegido en auditoría de eventos. 52770452464: PROJ-01 comprobó hash previo de Tickspeed en separación de fórmulas cuando se retiró una reversión histórica necesaria; restaurada esa reversión y manteniendo el control EVENT-01. 52770584763: los 115 contratos y grafo estático aprobaron, pero escáner del árbol base no encontró @babel/parser. Se proporcionó el mismo node_modules instalado en el worktree base descartable. Ningún fallo se ocultó ni se cambió un valor esperado. Las dos fuentes de ejecución permanecieron idénticas entre los cuatro candidatos. CI final aprobó todo y comparación exacta.

Siguiente recomendado: revisar semánticamente los 24 accesos GameUI restantes del Corte 6A (22 de progresión y 2 avisos en glyph-core.js), separando update, dispatch y notificaciones antes de seleccionar siguiente subpaquete. P1.1n sigue abierta; no comenzar P1.2 ni tocar tutorial/estado/simulación protegida.
