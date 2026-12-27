# AUD-SSOT-02 — Segunda revisión y pruebas pendientes

Fecha: 2026-12-27. Base examinada: 4c34d1e9a9c831ba28f7908eccb5e74bfe545d34.
Referencia original: upstream 5409e320cecef96a917cca1dfb68f1f183e499ca, árbol 3c30b3831f21437c92040cf66fd239a9de68fa73.

## Alcance
Revisión y pruebas exclusivamente; no se modifica código de juego, configuración, rutas ni copias originales. La estructura objetivo continúa siendo un archivo clasificado no ejecutable. Se amplían los contratos SSOT con dos pruebas de integración aislada.

## Resultados de contratos
Node v24.24.0: 10 pruebas, 10 aprobadas, 0 fallos. SSOT-09 utiliza la clase base DimensionState original, las clases Infinity y Time, las expresiones de inicialización del jugador y los métodos de reinicio: compara ocho dimensiones por familia, costos y campos reiniciados frente a la referencia. SSOT-10 cambia temporalmente en VM dos valores del propietario canónico; inicio y reinicio cambian para el nivel seleccionado y los otros siete permanecen invariantes. No se modifica el propietario en disco. Decimal/DC se representan con dobles simbólicos; los multiplicadores usan dobles numéricos acotados. No certifican precisión arbitraria, partida ni runtime completo.
Ejecutar desde Arquitectura-Objetivo: `node --test src/pruebas/contratos/ssot.test.cjs`. Se requiere acceso al Benchmarking congelado o definir BENCHMARK_SOURCE.

## Resolución estática de dependencias
Se cotejó la correspondencia de rutas de los 739 archivos y los nueve módulos SSOT con los originales. Se analizaron 679 archivos JS/Vue del src original con Acorn de Node; en Vue se analiza el bloque script. Se contaron declaraciones import y export con fuente interna relativa o alias @/, resolviendo archivo exacto, extensiones js/vue e index.js/vue. Entre las 1326 referencias preexistentes: 517 resuelven a su destino correcto, 809 no resuelven (348 archivos afectados), 0 resuelven a un destino incorrecto, 0 errores de análisis. Las 7 nuevas declaraciones internas SSOT resuelven. Ejemplo: BackgroundAnimations.vue importa @/components/BlobSnowflakes, cuyo destino clasificado es src/interfaz/componentes/BlobSnowflakes.vue. El análisis no cubre imports dinámicos, CSS, require, assets, comportamiento del empaquetador o configuración de alias futura. package.json está clasificado en adaptadores, no en la raíz. No se certifica compilación.

## Repetición REF-01
15 PASS, 1 FAIL, 3 HALLAZGO, 3 BLOQUEADO (22 grupos). R15: dos rutas de pausa dejan estados diferentes de autoRelease, defecto preexistente reproducido con dobles. R05: cambio hipotético de cardinalidad 8 a 12 produce 12 accesores, pero solo 8 registros; hay cardinalidad base, especialización de 4 para Dark Matter y constantes literales en estado/UI/automatización/migraciones. No debe sustituirse indiscriminadamente un 8 que represente un identificador o regla histórica. R17 y R20: escrituras directas de progreso desde UI y acoplamiento; no toda escritura es duplicación. Se mantienen como hallazgos, no se aprueba una SSOT global.
R19: serialización, carga, migraciones y slots reales, bloqueado por dependencias/runtime.
R21: npm ci --offline --ignore-scripts --no-audit --no-fund en directorio temporal de manifiestos originales: código 1, ENOTCACHED para webpack. No hay build.
R22: partida, compra, prestigio, offline y recuperación real; bloqueado por build/runtime y fixtures de referencia.

## Cierre requerido
1. Resolver referencias y configuración de arranque en la estructura objetivo con alcance autorizado, sin modificar las instantáneas congeladas.
2. Disponer de dependencias exactas del lockfile, en entorno aislado; validar compilación.
3. Ejecutar R19/R22 con fixtures controladas y comparar estados antes/después. Probar magnitudes Decimal, persistencia, compras, reinicios y offline.
4. Revisar cardinalidad y comando de pausa como reglas separadas con pruebas de equivalencia; no se corrigieron en esta revisión.
Criterio: cero referencias internas no resueltas, instalación reproducible, compilación satisfactoria y pruebas integrales verificadas; no declarar SSOT global completa por los 10 contratos aprobados.
