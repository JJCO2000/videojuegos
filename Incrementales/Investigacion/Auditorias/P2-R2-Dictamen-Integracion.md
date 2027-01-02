# P2 — R2: dictamen de regresión de integración acumulada

**R2 ejecutado: 159/159 escenarios disponibles; 158 PASS, 1 FAIL. R2 no acreditado integralmente. R3 no iniciado.** Fecha 2027-01-02. [Run 53266009183](https://github.com/JJCO2000/videojuegos/actions/runs/53266009183), job 164955512667, conclusión failure, código bruto 1. Candidato `47743447fc7407fb4bcd8972aee97b488e01761f`; workflow `8ba296354d879012b588c3eea98659ac7f967aaf`. Ningún resultado histórico fue combinado con el resultado nuevo.

## 1. Identidad, alcance y diagnóstico

29 probes verificados por blob y ensamblados según workflow completo `99b0a43e738ab4a27bafef1a675503c6cd159678`, 27 casos directos incluidos en los 159. 159 identidades únicas, 0 faltantes/adicionales, E705 PASS nuevo (1 Reality, trace [1], 2 glifos), E708 exactamente una vez. Instalación con lockfile y navegador histórico Node 22.23.5 / Playwright 1.51.1.

Diagnóstico autorizado: 13 omisiones del catálogo, 14 estilos verificados, build diagnóstico ejecutado; P-05, build normal no certificado. 352 solicitudes externas y 176 multimedia bloqueadas, 0 errores de página reportados. Instrumentación **temporal** existente de 48 referencias en 12 archivos, cobertura 48/48 (ninguna ausente ni adicional); comparación H7 normalizada según criterio histórico: 8/8.

## 2. Conciliación con la evidencia anterior

Fuente: 158 PASS de run 53076865473 más la referencia aislada E705 de run 53077489274 únicamente como oráculo histórico. 154 iguales en bruto; 5 diferencias brutas (cuatro escenarios PASS y uno FAIL). De esas cuatro diferencias PASS, H203 se concilia con la normalización histórica permitida, y tres corresponden a escenarios temporales con aserciones satisfechas, no a igualdad numérica exacta demostrada. Grupos de comparación históricos: 75/75 + 22/22 de 7D2, 8/8 7E2, 7/8 7F2, 5/5 7G2, 8/8 7H3 (normalizado). No sumar grupos y casos.

| ID | Referencia anterior → Observado | Disposición |
|---|---|---|
| I01 | AM tras recarga 1.03 → 1.06502; bought=1 conservado | PASS de compra/serialización/recarga; reloj de recarga no fijado y aserción exige saldo no inferior. Compatible con tick adicional, exactitud no demostrada. |
| I04 | AM 20.80497 → 20.90385; tiempo final 20,226 → 20,288 ms | PASS, intervalo real/sintético no fijado; tiempo y producción varían conjuntamente. No certificar igualdad matemática por esta prueba. |
| I33 | AM 2.0217e43 → 2.031e43; tiempo final 20,208 → 20,298 ms | PASS; umbral, notificación y bit preservados. Variación temporal compatible con aserciones. |
| H203 | Dos cadenas dinámicas de descripción cambian caracteres | PASS; prefijo numérico ×10 idéntico, normalización WordCycle ya prevista; 8/8 grupo H7. |
| F706 | Teresa: 1 Reality → 2 Realities; reporte y bestRunAM idénticos | FAIL bruto; pendiente de disposición, no defecto nuevo del motor demostrado. |

## 3. F706: hipótesis focal, no corrección

El fixture de Teresa en probe-navegador-corte-7f.cjs no fija tiempo de Reality ni comprueba logro 154 o simulación amplificada (a diferencia del fixture E705 existente). La regla original en reality.js añade una recompensa binomial usando Achievement(154).effectOrDefault(0); su logro se evalúa antes del reset con tiempo <=5 s y efecto 0.1. Los blobs de reality.js, normal-achievements.js y del probe F706 son idénticos a los de la corrida histórica completa. El resultado de 2 es compatible con la recompensa aleatoria; no hay traza del draw ni del estado previo del logro para confirmar esa causa. No se cambia RNG, recompensa, prueba, aserción ni economía; no se repite la corrida. Registrar F706 como evidencia insuficiente, asociado a las limitaciones RNG existentes, sin afirmar una regresión funcional introducida.

## 4. Integridad final

La huella del diff antes y después del diagnóstico coincidió. Se restauró la instrumentación de prueba, diff rastreado vacío; el único elemento sin rastrear era node_modules temporal y se retiró. Git status vacío, dist ausente, SHA congelado y árbol de Arquitectura-Objetivo coincidentes. Los árboles originales no se materializaron para ejecutar el juego: sus identidades se verificaron por Git. Main intacta. Ninguna modificación persistente del motor, economía, RNG o fuentes.

[Evidencia cruda y comparación](P2-R2-Evidencia-Integracion.json). [Registro RF](P1-Revision-Historica-y-Delimitacion-P2.md) conserva las incidencias históricas; F706 anotado como hallazgo de prueba pendiente, no corrección aplicada. 

## Próximo paso

No declarar 159/159 PASS ni iniciar R3 automáticamente. Resolver la **disposición** de F706: valorar una comprobación focal de fixture existente que separe Reality ordinaria de recompensa probabilística, sin nuevas reglas, sin relajar aserciones y sólo en arnés descartable, si se autoriza. Conservar el FAIL de primera corrida. Los tres casos temporales se mantienen visibles para P2-008, sin reinterpretarlos como cambio económico ni repetir C03 por defecto.
