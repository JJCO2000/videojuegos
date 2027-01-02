# P2 — R1: dictamen de regresión de contratos existentes

**PASS en el alcance R1; R1 cerrado, R2 no iniciado.** Fecha 2027-01-02.

Candidato congelado `47743447fc7407fb4bcd8972aee97b488e01761f`; workflow `0849250231a7de6f4c8037eae9eb68f6fe10c72e`; [run 53259404502](https://github.com/JJCO2000/videojuegos/actions/runs/53259404502), job 164934718567, success. Node 22.23.5, instalación original mediante lockfile sin hooks para A07, checkout aislado y lectura de las referencias textuales existentes. La versión evaluada es el candidato, no el commit de CI o documentación.

## Contratos

| Control | Resultado |
|---|---|
| Archivos previstos/ejecutados | 39/39; cada blob coincide con el manifiesto R0 |
| Casos históricos / observados | 146/146 |
| PASS / FAIL / omitidos / cancelados / TODO | 146 / 0 / 0 / 0 / 0 |
| Nombres faltantes / adicionales / duplicados | 0 / 0 / 0 |
| Orden de nombres | Exactamente el mismo que TAP histórico del job 164359191685 |
| Salida del runner | 0 |

La comparación se efectuó con los nombres emitidos por la nueva corrida, no se reutilizaron PASS históricos. [Evidencia](P2-R1-Evidencia-Contratos.json) conserva los 39 blobs y 146 nombres observados. [Inventario R0](P2-R0-Inventario-Regresion.json) sigue siendo la referencia del plan.

## A07: verificador de autoridad matemática existente

- Exit 0, Decimal 2.0.0 (versión de lockfile).
- Reconstrucción exacta verificada de los 4 archivos relativos al manifiesto A07 respecto de la base `31e1aa2090c32259fc739d094cd61ec8b3b47eb1`, **sólo en memoria para comprobar identidad**, sin restaurar ni revertir el código.
- Igualdad exacta de resultados Decimal y orden de lectura en la matriz existente: 15,552 comprobaciones ID, 15,552 TD, 2,016 EC11, 2,448 agregados, 10,368 de actividad y 31,104 de orden. Son contadores del verificador, pueden solaparse; no sumarlos como escenarios independientes. No se certifica toda la economía ni todos los estados posibles.

## Integridad y disposición

- SHA y los árboles protegidos coincidentes. Diff de archivos rastreados vacío. Único contenido no rastreado antes de limpieza: node_modules generado en CI. Tras su retirada, git status vacío, dist ausente, HEAD y árbol reorganizado intactos.
- Main idéntica a `a0f1f093125cc8b84cef273c68cc7eba9cf7a3ff`. Los cambios remotos acumulados desde el candidato consisten sólo en workflows CI y documentación.
- 0 divergencias nuevas en las pruebas ejecutadas; no se alteraron aserciones, fuentes, economía, RNG, guardados ni correcciones históricas. El registro RF canónico no requiere nuevas entradas en R1.
- P-05 (build normal bloqueado) permanece. No se ejecutó juego ni navegador, no se acreditó la integración funcional R2, ni se repitieron pruebas de A/B/C fuera del verificador requerido.

## Próximo paso

R2: corrida fresca de integración acumulada, con I01–I27 y los 29 probes en orden histórico para el universo de 159 casos (no sumarlos como pruebas adicionales), evitando duplicar E708 y ejecutando E705 en la misma corrida. Usar el diagnóstico de recursos existente en CI desechable, sin convertirlo en acreditación de build normal. Retener resultados brutos y registrar diferencias sin intervenir el motor.
