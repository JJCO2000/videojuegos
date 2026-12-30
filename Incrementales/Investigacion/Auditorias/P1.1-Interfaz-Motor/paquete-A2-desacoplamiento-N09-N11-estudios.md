# P1.1n — Paquete A2: desacoplamiento síncrono N09–N11

**Dictamen: certificado.** Base `57d9fb5e31c8102fd5a52f9b33da2752ca91f984`; candidato `c8d2a11c275da2601ba322dad1d78c276e5fc1fe`; [CI exitoso](https://github.com/JJCO2000/videojuegos/actions/runs/52825544131/job/163521871058). [Evidencia](evidencia-paquete-A2-N09-N11-certificacion.json), [línea base congelada](evidencia-paquete-A-N09-N11-linea-base.json).

## Intervención y SSOT

Único archivo de ejecución `src/sistemas/progresion/desbloqueos/core/time-studies/time-studies.js`: un import explícito y tres sustituciones de GameUI.notify.error por VisualNotificationPresentation.error. El CI acredita reversión byte a byte al archivo de la línea base. Puerto, adaptador y proveedor originales intactos. No cambia texto, categoría, demora, orden, guardas, resultado ni excepción; no crea fuente de verdad ni reglas nuevas.

La prueba aislada usa el mismo oráculo de 41 casos y ejecuta puerto/adaptador reales en VM. La sonda de navegador y JSON de baseline permanecen intactos. Un contrato estático (referencias.test.cjs) se reconcilia únicamente para autorizar exactamente un destino del puerto existente en time-studies.js, conservando las verificaciones de destinos originales y ciclos. Los 122 contratos pasan sin eliminación. El primer CI pasó íntegramente. Runner restaurado, workflow temporal retirado.

## Resultados

| KPI | Antes | Después |
|---|---:|---:|
| Aisladas estudios (24 normales, 17 fallos) | 41 | 41 |
| Contratos históricos | 122 | 122 |
| Integraciones de navegador | 63 (58 históricas + 5 focales) | 63 |
| Instantáneas exactas previas | 25 | 25 |
| Instantáneas estudios exactas | 5 | 5 |
| Errores de página | 0 | 0 |
| Referencias GameUI pendientes | 20 | 17 |

Igualdad estructural y JSON exacta de I59–I63, 19 acciones; 6 producción, 6 U01, 5 visuales, 4 N19, 4 glifos exactas. Regresiones aisladas existentes ejecutadas. Se preservan compras parciales, rutas, N09 temprano/tardío y deduplicación, N10 y N11, costes y límites: 1020 TT descontados antes del aviso tardío incluso cuando el aviso falla; compra de tres rutas por 62 TT y 24 ST; presupuesto 3 TT termina en 0 sin sobregiro. La evidencia no duplica los snapshots ya idénticos.

## Alcance y siguiente

Partidas sintéticas, sin cambios de reglas, economía, configuración, offline, original, guardado ni servicios. No se afirma certificación exhaustiva de offline ni estados no ensayados; fallo de commit cubierto con dobles aislados, notificación real en navegador. El conteo se concilia con el inventario certificado: tres ocurrencias retiradas, 17 restantes todas de progresión; no se repitió grafo global.

**Paquete A cerrado. Próximo: B1/B2, línea base conjunta de logros y mejoras N03, N04, N05, N06, N08**, con subfamilias separadas para conservación de efectos/orden y posterior ampliación bajo demanda de success/reality en el mismo puerto. No iniciar B en este corte.
