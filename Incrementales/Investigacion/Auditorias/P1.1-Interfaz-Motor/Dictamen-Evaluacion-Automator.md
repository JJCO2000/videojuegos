# Dictamen de evaluación — P1.1n Corte 7G.1, familia E

Base certificada cf8029de26a609f08d7eaee95ddd1111a3dd6f4b. **Evaluación semántica e inventario concluidos dentro del alcance comprobado; no equivale a línea base individual completa ni a desacoplamiento.** Sustituye el estado provisional del informe Corte-7G.1-Evaluacion-Automator.md.

- 51/51 referencias mapeadas a blob, línea y columna, cinco grupos históricos, ocho archivos fuente/proveedor.
- 27 accesos directos a la interfaz recomendados para intervención estructural: 13 funcionales (borrador, undo/redo, traducción y conversión), 12 de proyección (resaltado y scroll), 2 de ciclo de vida (limpieza). Decidir el límite de cada autoridad antes de modificar; no crear intermediarios genéricos.
- 24 dependencias legítimas por intención (23 catálogo de bloques + 1 ID común). No corresponden a la compilación de ejecución, sino al Blockifier de edición visual. La ubicación mixta es la cuestión estructural; comparar reubicación de catálogo/Blockifier sin duplicar metadatos, gramática ni contador. No tienen dictamen de intervención definitivo.
- 5 escenarios focales aprobados acumulados: G701, G703, G704 en primera ejecución y G702, G705 en complementaria. Primera ejecución global no aprobada por fixture incorrecto de pestaña; corregido únicamente el probe. BLOB requiere dos espacios después del literal, y pasó al probar su sintaxis real. Los 23 sitios de catálogo se observaron por consultas de claves en pruebas diferenciadas; contador compartido UIID comprobado. Cero excepciones de página; el TypeError controlado de scroll se registró como resultado, no como excepción no capturada.
- Borrador 10002 caracteres, no guardado; undo/redo en texto y bloques, guarda de pestaña; conversión y desfase de línea; resaltados, limpieza diferida, scroll y gutter. 27 referencias directas todavía sin instrumentación dinámica individual.
- 7F.2: 146 escenarios y 146 contratos reutilizados por identidad exacta de runtime; no reejecutados.
- Hallazgos independientes 7G-F01 (ID 0 falsy, mapeo de línea reproducido) y 7G-F02 (TypeError en estado controlado de editor nulo; alcance natural pendiente). No corregir durante desacoplamiento. G101:116 y contador emoji adicionales intactos.
- Sin modificaciones de consumidores ni main, sin puertos nuevos.

Siguiente: completar línea base individual de los 27 accesos directos y resolver la ubicación de las 24 dependencias mixtas por paquetes; después aprobar un candidato mínimo y contrastarlo. No iniciar modificación en este corte.
