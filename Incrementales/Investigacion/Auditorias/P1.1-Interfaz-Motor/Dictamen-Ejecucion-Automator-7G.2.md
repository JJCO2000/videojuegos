# Dictamen de ejecución — P1.1n Corte 7G.2

**Cerrado y certificado en el alcance probado.** Candidato d54615976e07a8f11ec724e9d2234fbb0ed56a3e, sobre preparación 8d3826885b840939047e68f6ce1665e48c28085f. GitHub Actions run 53058718203, job 164298160958, conclusión success.

- Paquetes A/B/C: 27 dependencias directas eliminadas del backend o reubicadas en presentación; nueve operaciones específicas añadidas a la frontera FunctionalPresentation existente, sin otro puerto. Guardas, buffers, persistencia, límites, compilación, parada y orden de cambios conservados.
- Paquete D: 23 referencias legítimas de catálogo y un ID compartido, reubicados a dos propietarios únicos, explícitos. No se cuentan como 24 errores funcionales. Se preservan los contratos de identidad y los nombres globales de compatibilidad.
- 8 archivos de runtime modificados y 3 nuevos propietarios, 4 archivos de contrato/retrocompatibilidad. Cero cambios a reglas matemáticas, ejecución de comandos o gramática: los dos archivos de comandos/compilación sólo añadieron imports. Se mantienen G101:116, incremento emoji, G7-F01 y G7-F02 intactos, además del original y main.
- 9/9 escenarios aislados coinciden exactamente con las trazas de preparación; 146/146 contratos históricos; una sola regresión integral de 151/151 escenarios (0 errores), 118 comparaciones exactas con evidencias históricas (75 + 22 + 8 + 8 + 5), sin diferencias.
- Grafo: 744 → 747 módulos, 0 ciclos estáticos, 0 imports estáticos sin resolver, 0 errores de parseo. Referencias implícitas entre capas 5832 → 5779 (-53); estáticas explícitas 226 → 229 (+3); escrituras desde UI 163 → 163. Permanecen las SCC implícitas y los candidatos globales históricos: no se acredita una arquitectura completamente desacoplada.
- Corte 7: 182 intervenciones previas + 27 directas de E = 209 referencias de intervención certificadas; 24 conversiones legítimas resueltas por ubicación; 233/281 históricas resueltas. 48 por evaluar (H 28, L 11, J 7, M 2). No se ha iniciado otro corte.

La prueba aislada usa dependencias controladas y no reemplaza el navegador. La equivalencia acreditada se restringe a escenarios comprobados, sin extrapolar a todos los estados posibles.

Registro estructurado: certificacion-ejecucion-automator.json.
