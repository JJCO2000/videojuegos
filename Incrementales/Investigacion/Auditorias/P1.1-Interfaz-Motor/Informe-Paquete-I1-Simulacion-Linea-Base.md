# P1.1n — Paquete I1: línea base de simulación R02–R05

**Línea base aprobada.** No se ha modificado el código de ejecución. Base K2 `9111ffb56b06c51efa010241283a13c8eef0c5c9`; candidato `caafce4c9952b1b06d2d4dab5f35d3b9c09a10ec`. [Ejecución certificada](https://github.com/JJCO2000/videojuegos/actions/runs/52886637464/job/163728354632). El workflow temporal se conserva en el commit candidato y se retira tras la certificación.

| Referencia | Archivo game.js | Comportamiento registrado |
|---|---:|---|
| R02 | 86 | breakInfinity: restricciones, autobuyers, logro, cambio de estado, evento, actualización visual |
| R03 | 412 | realTimeMechanics: memoria, tiempo real, almacenamiento, auto compradores, actualización, retorno temprano |
| R04 | 432 | gameLoop: pausa Speedrun / créditos cerrados, evento BEFORE y actualización sin producción |
| R05 | 643 | gameLoop: producción y actualización; AFTER → UI → lastUpdate → fin de rendimiento |

## Evidencia

- 81 casos aislados: breakInfinity 13, realTimeMechanics 17, gameLoop 31, simulateTime 17, afterSimulation 3. Todos aprobados y reproducidos idénticamente en ambas ejecuciones.
- 5 escenarios reales de navegador (I99–I103), 17 casos, 0 errores de página no esperados. Tres escenarios coinciden exactamente con la primera ejecución. El resto se certificó tras corregir únicamente la sonda.
- Offline real: 2 s/50 ticks fast; 1 s/20 ticks no-fast; progreso y divisa reales, guardia de BlackHole desactivada durante los ticks y restaurada al final. Offline negativo sin efecto.
- VM: límites de ticks, fast, reducción de presupuesto, botones Speed up / SKIP, BlackHole activo y pausado, prioridad recompensas, umbral modal 600 s y rutas de excepción; dobles de dependencias, no prueba de economía real por sí sola.
- Exactitud futura: registrar antes/después, orden, retorno, excepción, contadores, muestras y digest SHA-256 de la traza completa; comparar cada registro/digest y snapshot browser contra la evidencia I1. Mantener los 137 contratos, 98 integraciones y 65 snapshots históricos de K2 para regresión al implementar I2.
- 12 referencias directas conservadas: 4 indebidas pendientes, 7 protegidas (2 escrituras de guardia en simulación, 2 lecturas y 3 llamadas en black-hole.js) y 1 legítima de inicialización. Los blobs de juego, BlackHole, Enslaved, puerto y adaptador se consignan en evidencia; no se modifica ninguno.

## Hallazgos críticos

1. R03: el método Enslaved.storeRealTime tiene su propio reloj. Con lastUpdate=1000, Date.now=2000 y tick=50, los registros avanzan 50 ms pero el depósito real gana 700 ms (eficiencia 70% de 1000 ms) y lastUpdate queda en 2000 antes de la actualización visual. No confundir ambos valores ni duplicar autoridad.
2. R04: actualización visual aun cuando se bloquea la producción; no hay evento AFTER ni incremento de timers.
3. R05: AFTER sucede tras producción y antes de actualización; lastUpdate se escribe después. Si falla la actualización, la producción ya ocurrió y la escritura final de timestamp no ocurre.
4. R02: guardias impiden transición; evento observa nuevo estado antes de la actualización. Excepción visual conserva efectos previos.
5. Simulación offline: fallo temprano puede dejar la guardia de notificaciones en false; se registra, no se corrige en I1. Las siete referencias protegidas no son objeto de I2.

## Primera ejecución y límites

[Primera ejecución](https://github.com/JJCO2000/videojuegos/actions/runs/52886328142): 81 aisladas aprobadas y tres de cinco escenarios browser aprobados; dos fallaron por un fixture que intentaba redefinir un getter no configurable y por una expectativa errónea de lastUpdate en storeRealTime. Se consultó el origen y se corrigió solo la sonda, usando estado real de desafío y verificando el reloj/depósito de Enslaved. Segunda ejecución completa aprobada. No se cambió el motor ni se omitieron casos. Partidas sintéticas, build diagnóstico, red externa y medios bloqueados. No certifica todas las partidas, ciclos activos reales de BlackHole, hibernación real, interfaz de aceleración o modal largo en navegador; esas ramas fueron caracterizadas con dobles. No se repitió la regresión total histórica porque ejecución inalterada; se exige para I2.

## Siguiente

I2: reemplazar únicamente las cuatro llamadas por `EventPresentation.requestUpdate()`, preservando orden, argumentos, retorno y excepción síncronos. No ampliar el puerto ni duplicar datos; repetir la línea base exacta y regresión acumulada. I2 no iniciado.
