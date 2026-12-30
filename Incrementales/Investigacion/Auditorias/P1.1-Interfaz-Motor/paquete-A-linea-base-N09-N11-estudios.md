# P1.1n — Paquete A: línea base conjunta N09–N11 (estudios temporales)

**Dictamen: línea base certificada para los escenarios ensayados, sin modificar código de ejecución.** Base `5de32494eb3b8e21ff4ac3aaa286f089a231b940`; candidato `4096fda35895e89186f8323a393b51a7024811a7`; [CI focal exitoso](https://github.com/JJCO2000/videojuegos/actions/runs/52824725436/job/163519079760); [evidencia congelada](evidencia-paquete-A-N09-N11-linea-base.json). Se identifican cuatro posibles interacciones: N09 temprano/tardío, N10 y N11. Inventario original conserva tres referencias, no cuatro.

## Autoridad y alcance

Archivo único `src/sistemas/progresion/desbloqueos/core/time-studies/time-studies.js`, blob `3e4aa9266cc6b5c7724ef05170f764e734980cea`. `buyStudiesUntil` devuelve una lista ordenada de intentos (incluye duplicados e IDs que la compra real ignora); no equivale automáticamente a la lista comprada. `TimeStudy(id).purchaseUntil()` delega al método real `TimeStudyTree.commitToGameState`. El propio planificador puede efectuar dos commits internos al llegar a 201 o más, con excepciones EC11/12 sin perk. No se mueve autoridad ni se corrigen anomalías. N09 advierte de segunda ruta ausente, retorna booleano y puede entrar antes o después de commits; la bandera evita duplicar un aviso ya emitido. N10/N11 retornan lista parcial tras aviso. Ante excepción síncrona se propaga el mismo objeto y conserva lo ya comprometido.

- N10: sin ruta de dimensión y sin preferencia; planner devuelve 62 elementos de intento en I59 para 111; estado sin cambio. La fachada real compra 11 estudios parciales por 32 TT después del aviso.
- N11: sin ruta de ritmo y preferencia, planner retorna 96 elementos para 151 en I59; ningún débito interno.
- N09 temprana: TS201 ya presente, espacio para ruta adicional y preferencia incompleta; exactamente un aviso incluso si se evalúa la advertencia después de commits. Dos preferencias y compra de segunda ruta: sin aviso.
- N09 tardía: desde pre201, compra 211 (120 TT) antes de 201 (900 TT), saldo 100000 -> 98980 y 27 -> 29 estudios antes del aviso. Ante fallo N09 los dos débitos y el desbloqueo de segunda ruta permanecen. Se conserva orden real del algoritmo sin corregirlo.
- I63: presupuesto 3 TT, compra 2 estudios, saldo 0; sin sobregiro. Rutas EC11/12 forzadas sin perk no comprometen TS201 dentro del planner. V completado permite las tres rutas de ritmo: 62 TT y 24 ST en una compra real de diez estudios, 100000 -> 99938 TT. Las rutas se comprueban por estado real del árbol. En VM se cubren además V+Doomed, perk EC, rutas múltiples y triadas como estados sintéticos, sin afirmar alcanzabilidad.

## KPIs y evidencia

| KPI | Resultado |
|---|---:|
| Casos aislados | 41/41 |
| Normales / fallos | 24 / 17 |
| Integraciones nuevas | 5/5 (I59–I63) |
| Acciones de navegador | 19 |
| Errores de página | 0 |
| Cambios de ejecución | 0 |
| Referencias GameUI pendientes | 20 (sin migrar) |

La sonda aislada ejecuta el código real extraído con dependencias dobles: listas, orden aviso/commit, guardas, identidad de excepciones y corte de secuencia ante fallo de commit simulado. En navegador real se ejecutan planner, compra, árbol/caché, moneda y proveedor DOM original; se comprueba estado serializado completo con cambios permitidos y coste de cada compra, presupuesto, max TT, max estudios, ST y orden de IDs. Los avisos conservan mensajes, categoría error, receptor, argumentos y temporizadores reales observados 500/2000 ms, retirada a 2500 ms. Primera ejecución focal cinco escenarios pasó; se amplió I63 para gasto ST positivo y segunda ejecución pasó; las 18 acciones previas coinciden exactamente con la nueva evidencia, añadida una acción. No se duplican resultados anteriores.

Se mantuvieron intactos los archivos de laboratorio, incluido el runner, temporalmente adaptado y restaurado byte a byte durante CI. No se reejecutaron los 122 contratos ni 58 integraciones históricas ni 25 snapshots previos: su certificación previa permanece asociada al runtime idéntico. Se repetirán durante el desacoplamiento. No se entregan partidas reales; no se certifica offline, rutas no ensayadas, alcanzabilidad de todos los estados sintéticos, ni errores reales de servicios externos. El caso de fallo del commit es aislado, no un fallo del commit real del navegador.

## Próximo paso

Implementación conjunta A2: cambiar exclusivamente tres llamadas a GameUI.notify.error por el puerto existente VisualNotificationPresentation.error con import explícito, sin ampliar ni duplicar el puerto. Adaptar prueba aislada para ejecutar adaptador real; contrastar 5 nuevas instantáneas y 25 anteriores, 63 integraciones, suite histórica y reversión exacta del archivo. Reconciliar únicamente contratos estáticos afectados, si procede. No modificar preferencias, algoritmos, compras, TT/ST, offline o reglas de logros. No comenzar B hasta dictamen.
