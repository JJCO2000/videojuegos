# P1.1n — Corte 5B.2: desacoplamiento síncrono EC03 y certificación del paquete eventos/economía

**Estado:** EC03a/b certificados. EV01, EC01, EC02 y EC03a/b (5/5 del paquete específico de Corte 5) resueltos. P1.1n sigue abierta: quedan 317 inversiones estructurales candidatas. No se inicia P1.2 ni se modifican progresión/producción en este corte.

Base exacta: 95a1be9ce009952b4643c949e7f648e63f9607fc ([línea base 5B.1](Informe-Corte-5B-Linea-Base.md)). Candidato exacto: f91a702ced8447993268ece1d1fb3fbed3303b9c. [GitHub Actions 52682348068](https://github.com/JJCO2000/videojuegos/actions/runs/52682348068), job 163039208435, éxito en todos los pasos. [Workflow de evidencia](https://github.com/JJCO2000/videojuegos/blob/f91a702ced8447993268ece1d1fb3fbed3303b9c/.github/workflows/incrementales-p11n-ec03-correccion.yml) retirado tras certificación.

## Intervención y alcance

Se añadió AutobuyerNotificationPresentation.refresh() como operación síncrona específica, usando la fábrica de puertos existente y el mismo módulo de adaptadores registrado por composición. El adaptador conserva las dos búsquedas de autoridad vivas y llamadas clearTrigger→tryTrigger, con mismo receptor, orden y propagación de excepciones. Si una autoridad cambia entre llamadas, la segunda resuelve la autoridad vigente, igual que el original. El puerto no contiene estado, cálculo, cola, listener ni guarda nueva; no hay fallback silencioso, microtask ni bus paralelo.

| Archivo runtime relativo a src | Cambio exacto |
|---|---|
| sistemas/economia/recursos/core/currency.js | Un import y sustitución de las dos referencias concretas por una operación bajo la guarda original. Aviso IC, dos lecturas de caché, comparación Decimal, asignación, máximos, récord de Pelle, add y resto del archivo conservados. |
| motor/comandos/core/presentation-ports.js | Puerto específico, una operación, registro único. |
| interfaz/proyecciones/core/presentation-adapters.js | Import ampliado y registro de la delegación síncrona. |

Tres archivos de ejecución, siete archivos de pruebas/arneses. El helper revertir-ec03.cjs revierte los parches y comprueba SHA de blob exacto de los tres predecesores 5B.1. Los helpers de Corte 5A y duplicaciones previas aplican dicha reversión antes de sus parches históricos conservando hashes de origen. Referencias.test autoriza exclusivamente el import explícito del mismo puerto para currency.js. No se toca TabNotification, configuración de notificación, Tabs, caché, player, inicialización, fórmulas, temporizadores, simulación offline, persistencia, compras comerciales, Benchmarking ni copia literal. Diff por alcance exacto aprobado. No se elimina la autoridad de notificación ni se declara independencia funcional total de interfaz.

## Contraste antes/después

Se ejecutaron *los mismos* arneses VM adaptados únicamente para cargar el puerto/adapter real, contra árboles antes y después; se comparó la salida textual y se verificaron las mismas aserciones. No se modificó el probe de navegador I28–I33 ni su expectativa.

| Control | Base certificada | Candidato |
|---|---:|---:|
| 640 combinaciones + 10 casos EC03 | 650/650 | 650/650, misma salida |
| Caracterización eventos/compras anterior | 12/12 | 12/12, misma salida |
| Contratos históricos (incl. 5A) | 108/108 | 108/108 |
| Contratos nuevos 5B.2 | — | 4/4 |
| Contratos totales | 108 | 112/112 |
| Integrales de navegador | 33/33 | 33/33 |
| Errores registrados de navegador | 0 | 0 |
| Pérdida de datos observada en fixtures | 0 | 0 |

Nuevos C5B-01–04: reconstrucción exacta y ausencia de referencia directa; registro ausente/incompleto/duplicado y retorno inmediato; resolución viva por llamada (incluida sustitución de autoridad entre clear/try), receptor y orden; propagación de errores y conservación de efectos previos. Local Node 24 y CI Node 22.

Comparación de los datos estructurados de los dos logs de CI 52681227452 y 52682348068:

| Prueba | Resultado |
|---|---|
| I28 Decimal real, guarda, orden y máximos | detalle idéntico (umbral 1e40) |
| I29 entrada/salida de pestañas | detalle idéntico |
| I30 exclusión de 9 autobuyers comprados | detalle idéntico (caché 0, 0 llamadas) |
| I31 Pelle | detalle idéntico |
| I32 serialización/recarga | detalle idéntico |
| I33 cruce offline | PASS en ambos, mismo umbral 1e40, saldo inicial 1e39, clave/bit/above verdaderos. Base: final 2.0202e43, reloj 25→20226 (20201 ms); candidato: final 2.0171e43, reloj 20→20190 (20170 ms). |

Diferencia offline compatible con variación del tiempo real (31 ms de diferencia de incremento, alrededor de 0.153%); no se declara igualdad bit a bit bajo reloj variable ni se atribuye una causalidad matemática demostrada al reloj solo. I04 histórico y I27 pasan también. El build diagnóstico utiliza recursos omitidos explícitamente por catálogo y red externa bloqueada (86 solicitudes, 43 medios). El runner temporal se restauró y diff limpio; no hay prueba de build completo ni arranque frío. VM utiliza dobles y navegador partidas sintéticas; no certifica todos los estados posibles del juego.

## Inventario de frontera

Mismos criterios y escáneres que Corte 3 y 5A. Se verificó que currency.js contiene cero ocurrencias candidatas de TabNotification; dos referencias fueron trasladadas al adaptador UI→UI, no eliminadas funcionalmente. Una arista literal nueva sistemas→motor; no nueva importación inversa. Métricas observadas en CI:

| Indicador | Corte 3 | Corte 5A/5B.1 | Corte 5B.2 |
|---|---:|---:|---:|
| Fuentes | 743 | 743 | 743 |
| Aristas estáticas internas | 1588 | 1591 | 1592 |
| Cruces literales | 226 | 226 | 226 |
| Ocurrencias globales de frontera | 6052 | 6049 | 6047 |
| Pares direccionales globales de frontera | 1902 | 1899 | 1898 |
| Legítimas (heredadas) | 5372 | 5372 | 5372 |
| Indebidas estructurales | 322 | 319 | 317 |
| Protegidas (heredadas) | 584 | 584 | 584 |
| Total de observaciones de frontera | 6278 | 6275 | 6273 |
| Ciclos estáticos archivo / irresolubles / parseo / dinámicos no literales | 0 | 0 | 0 |
| SCC candidata combinada | 609 | 604 | 604 |

Ocurrencias globales de todo el inventario 15187, igual al Corte 5A; las de frontera bajaron por traslado a UI, no desaparición de comportamiento. Estados candidatos globales no resueltos 52, exportación no registrada 1, múltiples publicaciones 1, sitios dinámicos globales 2; todos sin aumento. No reinterpretar como cero dependencias dinámicas ni ausencia absoluta de ciclos. Clasificación heredada se actualiza por exactamente dos ocurrencias retiradas; no reaudita las restantes.

## Cierre local y siguiente paso

Corte 5 de eventos/economía: 5/5 referencias resueltas y certificadas con regresión acumulada. P1.1n abierta. Siguiente subpaquete según Informe-Corte-3: progresión (161) y producción (42), 203 ocurrencias originales candidatas de D05/D08/D09/D10. Antes de modificar, revisar el inventario de esas dos zonas, identificar familias y efectos (visual, formato, representación y estado), priorizar por riesgo y escoger un primer paquete acotado con línea base. No reabrir auditorías de escrituras P1.1m, referencias AF o Corte 5 ya certificadas. Mantener las 584 protegidas y no comenzar automatización o P1.2.
