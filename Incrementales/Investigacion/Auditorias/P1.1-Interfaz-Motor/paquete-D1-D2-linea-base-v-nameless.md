# P1.1n — D1/D2 línea base conjunta V y Nameless

**Dictamen:** línea base certificada, no se ha desacoplado aún ninguna de las cinco referencias. Base `273881499b014b54ca5294b2945201d535b06fa8`, candidato `6ee838a8584334270470984a883d090bd6a37070`. Código de ejecución intacto; se agregan solamente sondas y evidencia en Investigación.

| ID | Propietario | Operación a reutilizar | Orden a preservar |
|---|---|---|---|
| N12 | VRunUnlockState.tryComplete | success | registro/copia de glifos, incremento del nivel, mensaje, actualización de Space Theorems, diálogos elegibles |
| N13 | VUnlockState.onUnlock / BitUpgradeState.unlock | success | requisito y bit, descripción, mensaje |
| N14 | V.unlockCelestial | success | bit, mensaje 10000 ms, diálogo; llamada directa repetida mantiene mensaje |
| N15 | Enslaved.initializeRun | error | limpiar runs, activar run y reiniciar flags, recalcular errores, stop si RUN y hay errores, mensaje, diálogo |
| N16 | EnslavedProgressState.giveProgress | success | si pista conocida sin progreso, descontar tiempo, mensaje 10000 ms; después marcar progreso |

No unificar las reglas de las dos subfamilias: únicamente sustituir el acceso directo a presentación por el puerto síncrono existente en D3. No cambiar textos, duración, fórmulas, reglas de desbloqueo ni manejo de errores.

## Certificación
- [Run 52835163366](https://github.com/JJCO2000/videojuegos/actions/runs/52835163366), job 163554535223, success.
- 52 casos aislados, cinco escenarios I73–I77 con 25 acciones; 125 contratos y 77 escenarios integrales aprobados; 39 instantáneas históricas idénticas.
- Se verifican estado, secuencia, argumentos, DOM/clases, temporizadores, retornos, excepciones y rutas de mutación serializada. Las cuatro sondas I74–I77 también coinciden exactamente con el primer intento.
- Primer intento: I73 falló por observación incompleta de diálogos activados durante el mismo ciclo; se corrigió únicamente la sonda, sin alterar ejecución. Las 72 pruebas precedentes y las otras cuatro focales habían pasado.
- Límite: diálogos observados como llamadas y errores del compilador del Automator controlados; se ejecuta la detención real y el proveedor visual real. No se prueba exhaustivamente todo el árbol de logros ni el parser. Riesgo estático N12: con un logro hard bloqueado y un récord artificialmente suficiente, el continue del while podría no avanzar; no se fuerza ese estado ni se acredita su alcanzabilidad.
- Evidencia inmutable: `evidencia-paquete-D1-D2-N12-N16-linea-base.json`.

## Próximo paso
D3: implementar conjuntamente las cinco sustituciones y contrastar exactamente contra esta base. Se mantiene el avance de desacoplamiento en 11/20 (55%); 9 referencias aún pendientes.
