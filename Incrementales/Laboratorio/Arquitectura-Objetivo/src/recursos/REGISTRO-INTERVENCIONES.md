# Bitácora inicial de intervenciones y faltantes
Fecha local: 2026-12-27. Ámbito: Arquitectura-Objetivo. Las instantáneas Benchmarking y Laboratorio/Antimatter-Dimensions permanecen intactas.

## Historial
- Clasificación inicial: 739 archivos incorporados; recursos no-code no incorporados. Referencia: MAPA-DE-INCORPORACION.md.
- SSOT: centralización de costos iniciales, factor de compras, logros compartidos y requisitos concretos; ver AUD-SSOT-02.
- P0.1: se ajustaron 809 rutas en 348 archivos, con 1326 referencias originales y 7 nuevas verificadas. Ver P0.1-Informe.
- P0.2 inicial: se añadió rutas-build.cjs y preflight.cjs, se modificaron vue.config.js y los hooks pre/post-build, se añadió compilacion-rutas.test.cjs. No cambiaron los manifiestos.
- P0.2 CI anterior: se instalaron 1391 paquetes y se cotejaron las 41 dependencias directas; el build normal falló en FadeAway.vue. Se sustituyó únicamente dentro del proceso temporal CI cada una de las 10 expresiones CSS url(...) por none; **no se escribieron, generaron ni recuperaron las imágenes**. El archivo se restauró y el dist diagnóstico se eliminó. Evidencia: P0.2-Continuacion-CI.
- P0.2 catálogo (esta intervención): se añadieron README de arquitectura actualizado, src/recursos/README.md, catalogo.json, REGISTRO-INTERVENCIONES.md, README visual y auditivo, build/diagnostico-recursos.cjs y recursos.test.cjs; se modificaron build/rutas-build.cjs y vue.config.js para referenciar el catálogo y copiar los archivos públicos existentes. No se crearon recursos visuales o sonoros, ni se modificaron permanentemente los componentes, ni las reglas del juego. Las pruebas nuevas verifican referencias y permisos de omisión.
- El perfil diagnóstico nuevo lee específicamente 10 referencias CSS y 3 referencias HTML desde el catálogo; omite solo esas rutas durante la ejecución temporal, restaura las fuentes y elimina la salida. Los demás hallazgos son inventario, no autorización de sustitución. La copia de estilos públicos se verifica en CI.

## Estado por recurso
La **fuente única de detalle** es catalogo.json. Cada entrada vincula su ruta histórica y todas las referencias detectadas, su estado, y una casilla destinoPropio pendiente de decisión. Este registro describe las intervenciones, sin duplicar listados de recursos. Las rutas dinámicas, CSS públicos, HTML, y llamadas de audio muestran que los 13 faltantes iniciales no eran exhaustivos. Para nuevos cambios añadir fecha, archivo, motivo, resultado, recursos afectados y evidencia verificable; actualizar únicamente la entrada canónica correspondiente.

- Primera verificación CI por catálogo (run 52195020088): 16/16 contratos, 41 dependencias coincidentes, 13 omisiones declaradas y Webpack exitosa; la prueba de copia exacta falló en stylesheets/fontawesome/css/all.css. Las fuentes se restauraron. Se añadió info.minimized=true a la configuración de CopyWebpackPlugin para conservar el archivo público sin una posible minificación posterior. La nueva verificación debe comprobar los bytes; no se da por aprobada anticipadamente.
