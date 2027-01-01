# P1.1n — 7H.3 desacoplamiento final

Estado: **CERTIFICADO Y CERRADO EN EL ALCANCE PROBADO**.

Base certificada 7H.2: d8de0b0ecf32e1ae204223602842cb7e37da9632. Alcance: 43 referencias candidatas, 5 protegidas provisionalmente. Se preservan G101:116, el incremento emoji, G7-F01/F02 y G7H-F01 (TS304). No se modifica la rama principal.

| Paquete | Referencias | Intervención mínima |
|---|---:|---|
| Formato y apariencia | 28 | 22 operaciones de formato existentes/extendidas; seis lecturas visuales a PrestigePresentation |
| Descripciones y autoridades matemáticas | 11 | TextPresentation, sin cambiar operadores, exponentes, guardas ni autoridades |
| Historial y persistencia | 2 | TextPresentation.formatInt, mismo texto almacenado y estructura |
| Simulación amplificada | 2 | TextPresentation.formatInt dentro del callback perezoso |
| Protocolo protegido | 5 | Sin modificación |

Ningún puerto nuevo. Se usan format, formatInt, formatX ya existentes; tres operaciones adicionales (formatPow, formatRarity, formatPercents) delegan al formateador original. Dos operaciones del puerto existente PrestigePresentation reúnen el color base y la consulta al catálogo de apariencia. La única paleta se traslada al adaptador, se conservan los seis métodos públicos de GlyphAlteration y el orden consulta de fondo → regla de desbloqueo → color. No se cambian los umbrales ni el cálculo de sacrificio. Se conserva el parámetro por defecto y la aridad de los métodos base. No se corrigen diferencias matemáticas previas.

Criterios: 48 identidades verificadas por blobs y coordenadas; cinco líneas protegidas idénticas; 43 sustituciones; 0 puertos nuevos; contratos históricos, grafo, 151 escenarios heredados más 8 focales en una regresión tras implementación. Las diferencias dinámicas de WordCycle y el conteo de lotes se excluyen del contraste byte a byte, pero se mantienen los invariantes y valores deterministas. Instrumentación únicamente en checkout desechable, restauración exacta obligatoria.

## Dictamen final

Regresión 53076865473: 158/159 aprobados, cero errores de página; E705 encontró la recompensa aleatoria de Achievement(154) (10 % si el tiempo es ≤5 segundos). Los contratos históricos exigían revertir exactamente los cambios de este corte, además de actualizar fixtures del puerto y los tres nuevos imports. No se relajaron las aserciones: se añadió reversión exacta por blobs y parches y se amplió el fixture. E705 representa una Reality ordinaria y ahora fija seis segundos para excluir esa recompensa; no modifica el juego.

Reintento exclusivo E705 (53077489274): aprobado, 1 Reality, trace [1], 2 glifos. Se combinaron los 158 resultados anteriores del mismo runtime y el reintento. Resultado 159/159, 146/146 contratos, 118 comparaciones históricas exactas y 8 focales normalizadas sin discrepancias; 48/48 referencias cubiertas. Grafo: 747 archivos, 0 ciclos de módulos, 0 importaciones sin resolver, 0 errores de análisis, 229 dependencias cruzadas estáticas y 5736 implícitas. Permanecen los candidatos globales heredados. Restauración exacta del checkout comprobada.

El código del juego no se modificó entre las dos ejecuciones. 43/43 candidatos desacoplados; 5/5 referencias protegidas textualmente intactas. 13 archivos de runtime modificados, 0 puertos nuevos, cinco operaciones adicionales en los puertos existentes.

Conciliación del inventario: 182 desacoplamientos previos hasta 7F.2 + 27 de Automator + 43 de 7H.3 = 252; 24 dependencias legítimas de conversión de Automator y 5 protegidas provisionalmente = 29. Total 281/281 con tratamiento. No confundir 281 tratadas con 281 desacopladas.

G101:116, contador emoji y hallazgos funcionales independientes permanecen sin resolver. La rama principal no está fusionada. Próximo paso: conciliación/certificación final de Corte 7 y P1.1n con evidencias acumuladas; no iniciar una intervención funcional.
