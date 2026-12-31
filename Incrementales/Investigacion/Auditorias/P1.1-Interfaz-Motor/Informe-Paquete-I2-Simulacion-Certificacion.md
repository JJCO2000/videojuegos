# P1.1n — Paquete I2: certificación del desacoplamiento síncrono de simulación

**APROBADO en el alcance certificado.** Base I1 `de1eaabcb1cfc2493d2eee52c138335d32370968`, candidato `0feb923a80e0928df1eb9ae8a28ce5ef682c52d4`. [GitHub Actions 52887835926](https://github.com/JJCO2000/videojuegos/actions/runs/52887835926/job/163732293062) satisfactorio. El workflow temporal se preserva en candidato y se retira tras certificación.

## Alcance exacto

| Referencia | game.js (línea I1) | Ruta |
|---|---:|---|
| R02 | 86 | breakInfinity |
| R03 | 412 | realTimeMechanics |
| R04 | 432 | gameLoop, pausa |
| R05 | 643 | gameLoop, tick normal |

Cambio único de ejecución: game.js, un import más cuatro sustituciones de `GameUI.update()` por `EventPresentation.requestUpdate()`. Blob I1 `1240d6fe9c6380f543c2a5734548be810ffdc454` → I2 `3fd0dba94ef710a6f8f2157490c4e3e8baf39a2b`. El nuevo inversor valida las cuatro sustituciones y reconstruye el blob previo byte por byte. Se verifican exactamente los blobs del puerto, adaptador, black-hole.js y enslaved.js, y se mantienen las tres referencias restantes en game.js. El puerto conserva su operación ya registrada, resolución del receptor en vivo, resultado y excepción síncrona. No hay otro intermediario, nueva operación, nueva fuente de información ni cambio de fórmulas.

## Resultados

| Indicador | Resultado |
|---|---:|
| Observaciones I1 aisladas, proyección y SHA-256 de traza completa | 81/81 exactas |
| Escenarios navegador I99–I103 / casos | 5/5; 17/17 exactos |
| Contratos históricos + dos nuevos | 139/139 |
| Integraciones acumuladas | 103/103 |
| Snapshots acumulados comparados | 70 |
| Fallos de contrato / errores inesperados | 0 / 0 |
| Fuentes / referencias de módulo | 743 / 1614 |
| Cruces explícitos / candidatos implícitos | 226 / 6011 |
| Ciclos estáticos, imports no resueltos, errores de parseo | 0 |
| Referencias directas GameUI en motor y sistemas | 12 → 8 |
| Referencias indebidas del inventario P1.1n | 4 → 0 |

Regresión acumulada ejecutada, no solamente heredada. I1 permanece inalterado. Se conservan los casos esperados de excepción: R02 transición previa, R03 depósito y timestamp de Enslaved, R04 pausa sin producción, R05 producción antes de AFTER y UI; `lastUpdate` posterior a la presentación. Offline real: 2 segundos/50 ticks fast, 1 segundo/20 ticks no-fast, 90→92.06 y 90→91.03 respectivamente, guardias restauradas. Comparación byte a byte de toda la transformación prevista; no se cambian otras reglas.

## Inventario residual

8 referencias directas: 7 protegidas —2 escrituras de guardia de notificaciones en game.js y 2 lecturas/3 notificaciones en black-hole.js— y 1 legítima de inicialización en game.js. No se eliminan para alcanzar cero artificialmente. La deuda identificada queda en cero; los candidatos del escaneo global no son violaciones confirmadas por sí mismos. Próximo paso: revisión y certificación final de P1.1n, sin iniciar cambios adicionales.

## Primera ejecución y límites

[Primera ejecución](https://github.com/JJCO2000/videojuegos/actions/runs/52887682065): 81 observaciones I1 idénticas; EVENT-01 rechazó el nuevo hash de game.js por su criterio histórico de archivo protegido. Se incorporó solamente el inversor exacto de I2 a dicho contrato y a las cadenas de regresión históricas. El hash original sigue siendo obligatorio tras invertir I2; todos los demás checks y protecciones se mantienen. Segunda ejecución completa 139/139 contratos, 103/103 integraciones, 70 snapshots exactos. Sin modificaciones posteriores al código certificado.

Partidas sintéticas, build diagnóstico, medios y red externa bloqueados. El arnés aislado utiliza dobles de dependencias, los escenarios de navegador ejercitan motor real y algunas condiciones controladas. No es una garantía sobre todas las partidas, simulación real prolongada, ciclos activos de BlackHole ni todas las combinaciones posibles. Se conserva la semántica de errores heredada; no se corrige incidentalmente. I2 cerrado; certificación final P1.1n aún no iniciada.
