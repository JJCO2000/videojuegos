# P2 — R0: congelación e inventario de regresión integral

**Dictamen: preparación documental conforme; preflight ejecutable pendiente (R0 no acreditado completamente).** Fecha 2027-01-01. No se han ejecutado pruebas funcionales ni cambiado fuentes, resultados esperados, economía, RNG, guardados, recursos o workflows. La rama de trabajo conserva el candidato y main queda intacta. La siguiente acción es validar el entorno CI de forma aislada, no iniciar R1 sobre un entorno no verificado.

## 1. Identidad inmutable de la versión evaluada

- Repositorio `JJCO2000/videojuegos`; rama `p12/certificacion-paquete-d`.
- Candidato congelado: `47743447fc7407fb4bcd8972aee97b488e01761f`; árbol raíz `0ff2ea758ab33f6f8a2b92dd83be2c544418d330`. El eventual commit de documentación no es un candidato nuevo de runtime. La ejecución deberá referirse al SHA congelado, no a HEAD móvil.
- Main al inicio: `a0f1f093125cc8b84cef273c68cc7eba9cf7a3ff`.
- Benchmarking y copia literal de Laboratorio: ambos árboles `3c30b3831f21437c92040cf66fd239a9de68fa73`, idénticos entre sí y a los del plan P2.
- Arquitectura-Objetivo: `2c6ee0c4be1cf61be8b53d49f9aaab3db9615de2`, idéntico al plan P2.
- Árbol recursivo remoto completo: 3,806 entradas, sin truncamiento. El workspace local no es un checkout.

## 2. Preflight documental

| Control | Resultado |
|---|---|
| Manifiesto y lockfile | 41 dependencias directas declaradas (24 + 17), todas con entrada instalada esperada y especificaciones raíz coincidentes en lockfile v2. 1,393 entradas incluida la raíz (1,392 no raíz). No equivale a npm ci ejecutado. |
| Herramientas históricas | GitHub Actions Ubuntu 24.04, Node 22 (22.23.5 observado en log 53077489274), checkout con historial completo, npm ci sin scripts, Playwright 1.51.1 aislado del proyecto y Chromium correspondiente. |
| Herramientas locales | Node 24.24.0, npm 11.21.3; lanzador Chromium presente pero el binario requerido no existe. Playwright resuelve globalmente, no se comprobó 1.51.1. No existe checkout local. No usar este entorno como prueba equivalente. |
| Recursos | Catálogo existente: 61 entradas (56 ausentes y 5 dinámicas); 84 referencias catalogadas, sus archivos fuente existen. 13 omisiones diagnósticas catalogadas verificadas literalmente en fuentes; 14 hojas de estilo enlazadas presentes por ruta (normalizando query de styles.css). No se descargó multimedia ni se restauraron recursos. |
| Política de diagnóstico | Preflight existente, rutas, lock y diagnóstico de recursos referenciados por blob en el manifiesto; el diagnóstico requiere CI desechable y elimina dist/restaura fuentes. El runner bloquea solicitudes externas y multimedia. Ni preflight ni navegador fueron ejecutados. |
| Build normal | No certificado; conservar limitación P-05. Un diagnóstico con omisiones no reemplaza un build normal. |

## 3. Inventario congelado (sin repetir auditorías)

Ver [manifiesto exacto](P2-R0-Inventario-Regresion.json) para rutas, blobs, IDs y títulos de referencias históricas. Los resultados históricos sólo definen cobertura; no constituyen resultados de esta versión.

| Bloque | Inventario |
|---|---|
| R1 | 39 archivos de contratos y 54 archivos auxiliares (no sumar como pruebas); 146 nombres TAP históricos recuperados del job 164359191685. Ningún .test.cjs cambió desde el runtime certificado P1.1n; sí cambiaron tres auxiliares. Descubrir y confirmar casos efectivos en R1. Verificador A07 de autoridad existente como agregado, con referencia git fija y matriz original. |
| R2 | I01–I27 directos, incluidos en 159 identidades históricas, más 29 probes en orden original. 158 PASS históricos y E705 FAIL inicial/PASS focal posterior; una nueva corrida completa debe conservar su propio resultado. El duplicado E708 se omite como en el ensamblaje histórico (ya emitido anteriormente). |
| R3/A | 7 comprobaciones de verificar-paquete-a, 3 del complemento y P12A-C01; referencias y oráculos existentes. A07 pertenece al bloque R1, no se duplica. |
| R3/B | 25 escenarios lógicos iniciales y complementarios: B101–109 y B201–216. B102R y B213R son fixtures focales distintos, no nuevos éxitos del caso original. 5 escenarios de B02-F01/F02 (52 checkpoints históricos). La evidencia matemática de 12 filas queda como referencia, no nueva ejecución. |
| R4 | C024: 5; C03: 6; C03-R2: 3; G1: 4; G1-R residual: 44. Se conservan las pruebas y tamaños existentes; no extender RNG ni simulación. |
| R5 | Conciliación de doce criterios estratégicos, candidato versus original por separado; registro RF canónico. No iniciado. |

El workflow vigente 7H.3 sólo reintenta E705 y combina resultados previos: **no utilizarlo como corrida total**. El ensamblaje original completo está identificado por commit 99b0a43e738ab4a27bafef1a675503c6cd159678. Reutilizar exactamente los probes y fixtures previstos en entorno desechable; ningún cambio de motor ni relajación de aserciones. Si un arnés queda ligado a una versión antigua, registrar bloqueo o adaptar sólo el arnés temporal con trazabilidad. Conservar estados PASS/FAIL/BLOQUEADO/NO_EVALUADO. No sumar escenarios con checks, probes o resultados históricos.

## 4. Gate de ejecución de R0

1. Checkout CI aislado del SHA congelado con historial completo; verificar árboles, limpieza y permisos de sólo lectura.
2. Reproducir entorno histórico (Node 22, preferir versión observada 22.23.5); instalar lockfile mediante npm ci sin scripts; ejecutar preflight existente y comprobar rutas y dependencias.
3. Comprobar instalación separada de Playwright 1.51.1 y lanzamiento de Chromium en contexto descartable, sin lanzar el juego todavía. Revisar política de recursos y bloqueo de red externa.
4. Registrar versiones reales, código de salida y evidencia de ejecución. No autorizar sustituciones de contenido. Verificar que las fuentes se conservan.
5. Sólo tras este gate iniciar R1. Si falla, registrar el motivo; no corregir el motor o modificar dependencias para fabricar un PASS.

R0 no acredita P2, no reabre A/B/C/D ni inicia N1. Las diferencias antiguas (B02-F01/F02, C03, RNG y restantes) se conservan en sus referencias y en el [registro RF](P1-Revision-Historica-y-Delimitacion-P2.md). No se autorizan nuevas correcciones ni reversión indiscriminada.
