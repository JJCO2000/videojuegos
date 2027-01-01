# P1.1n — Corte 7H.2: líneas base agrupadas

Estado: preparación y ejecución focal; **no certificado hasta obtener evidencia de la ejecución**.

Base: 4d7018df4db34d892a0ff82f7b6c2a1314fbec95 (7H.1); laboratorio idéntico al corte 7G.2 (e5733a3d1dfd63bb6b5b180ee0d217cc3dc0e089). Se reutilizan las 151 pruebas de navegador certificadas de 7G.2 por identidad del árbol; no se afirman reejecutadas. Se revalida el mapa y compara la caracterización controlada de 7H.1 byte a byte.

| Paquete | Referencias | Escenarios focales |
|---|---:|---|
| Formato y apariencia | 28 | H201, H202 |
| Descripciones y autoridades matemáticas | 11 | H203, H204 |
| Historial y persistencia | 2 | H205 |
| Simulación amplificada y final | 7 | H206–H208 |
| Total | 48 | 8 |

Instrumentación desechable, 48 coordenadas exactas en 12 archivos, verificando blobs. Cada lectura registra exclusivamente su identificador al evaluarse; no se agrega ningún puerto. Los escenarios deben cubrir sus referencias asignadas y no provocar errores de página. El flujo restaura íntegramente los archivos temporales al terminar; no modifica consumidores persistentes. No repite auditorías históricas.

Los escenarios de color, Pelle y Sacrifice incluyen estados controlados declarados; no constituyen una progresión natural de principio a fin. H206–H208 conservan el planificador Async real, la entrada real de Reality, el procesamiento de glifos y los callbacks; fuerzan únicamente duración del lote y cantidad amplificada para observar Quick, Skip, finalización normal y pausa/reanudación de GameEnd. No prueban la progresión natural hasta desbloquear una Reality amplificada. La protección provisional se mantiene hasta el dictamen. Los dos formatos por defecto de GlyphEffectConfig requieren una configuración de prueba, pues el catálogo actual proporciona explícitamente el formato primario.

Primer intento integral: run 53075679381, dos escenarios superados (H204 y H205, seis referencias), cuatro fallidos por defectos del arnés. Se archiva evidencia-parcial-7h2.json y se omite su reejecución: no se altera el runtime, la instrumentación ni los dos escenarios anteriores. Los resultados observados se conservarán íntegros, incluida cualquier falla.

No resolver G101:116, contador emoji, G7-F01/G7-F02 ni G7H-F01 (divergencia descripción/autoridad Sacrifice con estudio 304). No fusionar principal, modificar consumidores ni iniciar intervención.

Segundo intento: run 53075960890, añade H201, H202, H203, H206 y H207 aprobados (48/48 identidades en total, siete escenarios aprobados, cero errores de página). H208 detecta una hipótesis incorrecta del arnés: en la ruta normal de 150 iteraciones el primer lote no tiene por qué tener 100 iteraciones. Tercer intento: ejecutar exclusivamente H208 con el intervalo correcto; combinar con las siete evidencias anteriores.
