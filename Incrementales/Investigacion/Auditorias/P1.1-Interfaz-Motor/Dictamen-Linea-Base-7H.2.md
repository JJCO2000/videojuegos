# P1.1n — Corte 7H.2: líneas base agrupadas

Estado: **CERTIFICADO Y CERRADO EN EL ALCANCE PROBADO**.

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

## Dictamen final

Run 53076189733: éxito. H208 confirmada: 150 iteraciones, entrada tras 75, siete actualizaciones, salida y reanudación del final (3.05). Cobertura acumulada exacta **48/48**; 8/8 escenarios focales, cero errores de página; 151 escenarios heredados por identidad del árbol (159 evidencias integrales en conjunto, no una única ejecución de los 159). La restauración exacta y la identidad de laboratorio fueron verificadas.

Los 43 candidatos conservan sus líneas base; los cinco accesos de protocolo permanecen protegidos provisionalmente, no se autoriza su modificación por el mero hecho de estar cubiertos. Se mantienen los hallazgos funcionales independientes. Los datos completos, los commits, las corridas y los contadores individuales constan en Certificacion-7H.2.json. Certificación de los estados comprobados, no de toda progresión natural ni todos los estados del juego.

7H.2 cerrado. Siguiente: planificar desacoplamiento mínimo por paquetes compatibles y una regresión acumulada después de implementar. No iniciado.
