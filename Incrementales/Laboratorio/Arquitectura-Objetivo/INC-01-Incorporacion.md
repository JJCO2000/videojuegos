# INC-01 — Primera incorporación de código reutilizable

**Estado:** 9 módulos ejecutables incorporados; 23 pruebas aprobadas. Entorno: Node v24.24.0. Sin dependencias npm externas. No se alteran los 827 archivos de Benchmarking ni los 827 de Laboratorio/Antimatter-Dimensions, y no se implementa una réplica del juego.

## Procedencia y decisiones

Los dos algoritmos genéricos siguientes se adaptaron desde el código de estudio MIT, manteniendo el copyright y texto íntegro de licencia en [LICENSE-UPSTREAM-MIT](LICENSE-UPSTREAM-MIT). Fuente fijada: upstream `5409e320cecef96a917cca1dfb68f1f183e499ca`; árbol de las copias `3c30b3831f21437c92040cf66fd239a9de68fa73`.

| Origen | Destino único | Adaptación |
|---|---|---|
| [extensions.js:110–112](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/extensions.js#L110-L112), blob `a10e94c462c1fde82f504bd573bc03b2edac8deb` | src/datos/generales/secuencias.mjs | Export nombrado, input de enteros naturales seguros, límite explícito; sin modificar Array.prototype ni Array |
| [math.js:549–556](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/math.js#L549-L556), blob `decc6c6235c13658887c22213e4622a44cf735cd` | src/formulas/dominios/probabilidades/xorshift32.mjs | Export nombrado, estado explícito, validación de semilla no nula representable en 32 bits; no criptográfico |

Los otros 7 módulos son implementaciones originales genéricas, sin balance, mecánicas particulares, texto, arte, música ni interfaz del juego de estudio. No se copiaron clases completas con dependencia global. La política de exactitud para el prototipo se eligió como BigInt de unidades enteras y resto temporal: esto **no** es equivalente a Decimal del juego de referencia. No usar para predecir su balance. El límite de 10,000 compras/entidades y 100,000 elementos del rango son límites operativos independientes, no parámetros extraídos del juego; ajustarlos de forma explícita según requisitos futuros.

## Qué funciona en este primer paquete

- Entradas tipadas; catálogo inmutable y resolución general → familia → entidad, con fuente de cada parámetro y conflictos de excepción rechazados. No se ha implementado aún toda la jerarquía de cinco niveles del PMA-01.
- Cardinalidad del catálogo genera estados y proyecciones; no existe un límite de ocho fijo en los sistemas.
- Una función de costos exactos por lote sirve también para precio unitario y búsqueda de compra máxima.
- Una transición de compra sirve a manual y máxima; recibe estado explícito y devuelve copia inmutable, sin alterar el anterior.
- Tasa por segundo × tiempo con residuo exacto de milésimas; el estado conserva el resto de la división.
- RNG no criptográfico con estado retornado explícitamente. No usa reloj ni fuente de azar global.
- Proyección de entidades de solo lectura con valores BigInt convertidos a texto para transporte.

## Registro de fuentes únicas

Consultar [REGISTRO-SSOT-01.md](REGISTRO-SSOT-01.md). Las representaciones derivadas del catálogo/estado son inmutables; no son configuraciones independientes.

## Pruebas realizadas

```bash
cd Incrementales/Laboratorio/Arquitectura-Objetivo
npm test
```

El ejecutor usa Node estándar; no requiere npm install. La suite de regresión lee las dos funciones autorizadas desde el Benchmarking local. En un checkout completo usa la ruta relativa por defecto; para pruebas temporales se pasa BENCHMARK_SOURCE apuntando a esa copia. El análisis de contratos usa Acorn integrado en Node 24.24.0, API interna y fijada por versión; no se ha probado otros Node.

| Grupo | Pruebas | Resultado |
|---|---:|---|
| Unitarias | 12 | 12 PASS |
| Contratos | 9 | 9 PASS |
| Regresión de utilidades MIT | 2 | 2 PASS |
| Total | 23 | 23 PASS |

- Paridad de rango: 60 casos válidos en su contrato restringido; RNG: 1,600 pasos exactos en ocho semillas.
- Costos: 108 comparaciones contra una suma independiente; casos de fondos, factor 1, cero, límites y magnitudes grandes.
- Tiempo: 12 casos de particiones, producción y residuos comparados.
- Descriptor: cardinalidades 1, 4, 8 y 12, aislamiento local, precedencia y conflicto, mutaciones rechazadas.
- Grafo: analiza imports/reexports estáticos de los 9 módulos con AST; rechaza importación dinámica/require y algunas dependencias globales directas, verifica dirección de capas y exportaciones nombradas sin duplicados. No sustituye un análisis semántico completo de alias o flujos indirectos.
- La primera ejecución encontró un fallo del chequeo de desbordamiento en rango por redondeo de Number; se cambió a comparar cantidad-1 con MAX_SAFE_INTEGER-inicio, luego se superaron las 23 pruebas. Se repitió con npm test: 23/23.

## Límites y siguiente fase

La línea base REF-01 de la aplicación estudiada sigue parcialmente bloqueada. No se ha ejecutado ni certificado el juego completo, persistencia/slots, motor integrado, progreso offline real, API de compras ni interfaz funcional. El paquete INC-01 es una biblioteca independiente, no un juego. La prueba integral de referencia no se declara superada.

Siguiente paquete: contratos de motor para comandos, estado y reloj; más pruebas de integración originales, y posteriormente persistencia aislada. No incorporar reglas particulares del juego estudiado ni cambiar sus copias. Cada incremento requiere registro de autoridad, alcance y pruebas.
