# P1.1n — 7H.3 desacoplamiento final

Estado: implementación candidata; **no certificado hasta superar la regresión integral**.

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
