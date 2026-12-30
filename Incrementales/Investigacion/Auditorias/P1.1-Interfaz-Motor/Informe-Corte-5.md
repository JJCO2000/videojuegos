# P1.1n — Corte 5A: desacoplamiento de eventos y compras genéricas

**Estado:** EV01, EC01 y EC02 certificados en candidato; Corte 5 y P1.1n siguen abiertos por EC03a/b. No se inicia progresión/producción ni P1.2.

Base anterior: `083c08d42deac6c484c2101b38da7d11f41673fc` ([Corte 4](Informe-Corte-4.md)). Candidato exacto de CI: `cc6df02f054fb4f55f565d741957b70a4af98cb8`. [GitHub Actions 52679704738](https://github.com/JJCO2000/videojuegos/actions/runs/52679704738), job 163030555998, conclusión success. El workflow temporal se retira tras la certificación; se conserva [en el commit de CI](https://github.com/JJCO2000/videojuegos/blob/cc6df02f054fb4f55f565d741957b70a4af98cb8/.github/workflows/incrementales-p11n-eventos-economia.yml).

## Decisión de arquitectura y alcance

Se reutilizó el patrón createPort y su adaptador de composición existente. EventPresentation declara dos operaciones distintas: dispatch(event,args) y requestUpdate(). La única implementación se registra en presentation-adapters.js; resuelve GameUI al invocarse, conserva receptor, argumentos y excepciones. No hay bus paralelo, estado duplicado, cola nueva, fórmula nueva ni no-op si no se registra. No se cambió el archivo de composición merge-globals.js, la cola en UI.js, el loop offline, temporizadores, persistencia, adaptadores protegidos, compras comerciales, fórmulas, Benchmarking ni la copia literal de Laboratorio.

| ID | Cambio de ejecución | Estado |
|---|---|---|
| EV01 | EventHub despacha lógica síncrona y luego delega en EventPresentation.dispatch; el adaptador llama a GameUI.dispatch con el mismo arreglo. | Certificado |
| EC01 | Compra única delega actualización después de débito, marca y hook. | Certificado |
| EC02 | Recompra delega actualización después de débito, incremento y hook; guardas intactas. | Certificado |
| EC03a/b | Dos referencias de Currency a TabNotification; afectan bits y visibilidad antes de asignar moneda. | Pendientes, no modificadas |

Cinco archivos runtime: event-hub.js, presentation-ports.js, presentation-adapters.js, puchasable.js, rebuyable.js. Ocho archivos de pruebas/arnés se añadieron o adaptaron dentro del alcance, incluyendo I27. El control de reconstrucción nuevo prueba el hash exacto de cada uno de los cinco blobs previos; no se reemplazan los hashes históricos. El flujo de arranque registra el mismo módulo de adaptadores antes de usar el puerto; el navegador comprueba el registro efectivo.

## Validación real

Primera CI [52679559937](https://github.com/JJCO2000/videojuegos/actions/runs/52679559937): 105/108 PASS, tres fallos de pruebas (AF-N01 y PW-N01, hash exacto del archivo de integración al agregar I27; DUP-03, contexto VM sin el nuevo puerto). Se corrigió el arnés: reversión estricta de I27 al hash del archivo anterior antes de reconciliación histórica y registro del adaptador real en DUP-03. No se cambiaron los valores esperados ni se deshabilitaron pruebas. La segunda CI pasó todos los pasos.

| Control | Antes | Después |
|---|---:|---:|
| Caracterización Corte 4 (misma prueba contra ambos árboles y diff textual) | 12/12 | 12/12 |
| Contratos históricos | 105/105 (evidencia anterior) | 105/105 |
| Contratos nuevos (reconstrucción, registro, delegación y autoridad viva) | — | 3/3 |
| Total contratos | 105 | 108/108 |
| Integrales de navegador | 26/26 (CI 52644347607) | 27/27 |
| Errores del navegador registrados | 0 | 0 |
| Archivos protegidos modificados | 0 | 0 |

I14 confirma 53 identificadores, lógica antes de entrega UI, argumento y eliminación de oyentes. I22 confirma rutas genérica/manual, débito único y guardas. I27 confirma débito exacto (Decimal real), compra única, clase base de recompra sobre instancia real, un UPDATE agrupado y eventos repetidos en orden. I04 offline PASS: saldo 0→20.7957, tiempo 24→20214 ms (incremento 20190), una dimensión adquirida; la evidencia histórica I04 fue 0→20.810119999999998, tiempo 27→20231 ms (incremento 20204), una dimensión adquirida. La diferencia observada es compatible con el reloj real variable del fixture; no es una demostración de equivalencia numérica bit a bit. La CI sigue usando build de diagnóstico con 13 referencias de recursos temporalmente omitidas, 70 solicitudes externas y 35 medios bloqueados; no prueba build completo ni arranque en frío del producto final.

## Inventario después de la intervención

Mismo escáner y unidades de Corte 3. Solo se eliminan las tres ocurrencias inversas GameUI en los tres consumidores seleccionados. Las dos llamadas nuevas del adaptador son internas UI→UI, no cruzan la frontera. Se añadieron 3 importaciones internas hacia el puerto (1 motor→motor, 2 sistemas→motor); ninguna nueva importación inversa.

| Indicador | Corte 3 | Corte 5A | Delta |
|---|---:|---:|---:|
| Fuentes | 743 | 743 | 0 |
| Aristas estáticas internas | 1588 | 1591 | +3 |
| Cruces literales frontera | 226 | 226 | 0 |
| Ocurrencias globales frontera | 6052 | 6049 | -3 |
| Pares direccionales globales de frontera | 1902 | 1899 | -3 |
| Clasificación legítima heredada | 5372 | 5372 | 0 |
| Clasificación indebida estructural | 322 | 319 | -3 |
| Clasificación protegida heredada | 584 | 584 | 0 |
| Total observaciones frontera | 6278 | 6275 | -3 |
| Ciclos estáticos archivo, imports sin resolver, parseo, dinámicos no literales | 0 | 0 | 0 |
| SCC candidata combinada (incluye globales, no prueba ciclo de ejecución) | 609 | 604 | -5 |

La clasificación anterior se ajusta únicamente por las tres ocurrencias verificadas eliminadas; no se recertifica el flujo completo de las otras 6272 observaciones. Los 34 imports núcleo→UI del escáner estático (36 incluyendo adaptadores) se mantienen como composición/protección, no se confunden con los tres globales eliminados. No se deduce independencia runtime general ni SSOT global.

## Siguiente: Corte 5B, EC03a/b

Único paquete siguiente: notificación de umbral de moneda. Antes de editar, verificar contrato sincrónico de clearTrigger/tryTrigger, visibilidad, indicadores persistentes, pestaña actual, exclusión de Pelle y registros; conservar la llamada previa a asignar moneda. Usar C01–C04 como base, añadir prueba Decimal real y persistencia/navegación; no diferirla por microtask. Mantener las 584 observaciones protegidas. Después de certificar Corte 5B, reevaluar todo el paquete de eventos y economía antes de progresión/producción. 
