# P1 — Revisión histórica de diferencias funcionales y delimitación de P2 estratégico

**Dictamen: revisión histórica documental y de Git ejecutada; P1.2 conserva cierre sólo acotado. P2 estratégico delimitado, no iniciado.** Base `c47bd65c88e7b0451c8a9d42be2559967d77a91b`; main `a0f1f093125cc8b84cef273c68cc7eba9cf7a3ff`. Ninguna modificación o reversión de fuentes. El usuario ratifica que el objetivo es organizar el código existente (SSOT/general→particular), no actualizar ni construir otro motor. Esta revisión no crea criterios de certificación ni cambia la disposición de los 35 originales.

## 1. Integridad y método

Se consultó el historial completo devuelto por GitHub para el path Incrementales/Laboratorio/Arquitectura-Objetivo en esta ascendencia: 142 commits únicos (100+42, siguientes páginas vacías), que incluyen fuentes, pruebas, documentación y configuración. Se revisaron sus mensajes, la conciliación P1.1, los informes de intervención y diffs focales de los commits pertinentes; **no se ejecutó una revisión semántica exhaustiva de cada diff de los 142 commits**. No repetir escáneres, simulaciones ni pruebas de regresión ya registradas. Los resultados abajo son diferencias identificadas por fuente/registro, no número exhaustivo de defectos.

Integridad por SHA de árbol, comparación de `856d18f63d19d2d2f824a4a488d1018bdcba4061` (clasificación de copia literal) con base actual:

| Directorio | Antes | Actual |
|---|---|---|
| Incrementales/Benchmarking/Antimatter-Dimensions | 3c30b3831f21437c92040cf66fd239a9de68fa73 | idéntico |
| Incrementales/Laboratorio/Antimatter-Dimensions | 3c30b3831f21437c92040cf66fd239a9de68fa73 | idéntico |
| Incrementales/Laboratorio/Arquitectura-Objetivo | 6ba18512851af467b795e22688fb1bca0bc3bd73 | 2c6ee0c4be1cf61be8b53d49f9aaab3db9615de2 |

No confundir original literal intacto con equivalencia universal del laboratorio reorganizado.

## 2. B02-F01: diferencia económica confirmada

Fuentes: [dictamen previo](P1.2.3-Dictamen-Decisiones-B02-F01-F02.md), [dictamen de corrección](P1.2.3-Dictamen-Correccion-B02-F01-y-Cierre-B.md), [evidencia del run](P1.2.3-Resultado-Correccion-B02-F01.json) y [diff b4e4a69f](https://github.com/JJCO2000/videojuegos/commit/b4e4a69fb0c2608658fe260de3a597781f2a9819). El único archivo de producción modificado fue antimatter-dimension.js. Antes del parche, al limitar la cantidad comprada por bulkLeft, se deducía el precio del último lote calculado para el máximo sin tope, no del último lote efectivamente adquirido. Después se usa el último lote alcanzado cuando el límite vincula. No se cambia escala/cálculo del máximo, orden de mutaciones o política F02 en los casos comprobados.

| Estado B101 con 200,000,000 AM | Previo | Candidato |
|---|---:|---:|
| Unidades | 20 | 20 |
| Débito total | 100,000,100 | 100,100 |
| Saldo | 99,999,900 | 199,899,900 |

Diferencia de saldo 99,900,000 AM, API y autobuyer. El run histórico 53173100429 registró 52/52 comprobaciones, cinco escenarios; no se repitió. No equivale a balance histórico: altera un resultado en condiciones específicas aun cuando sea una corrección de defecto. F02, aproximación del último lote en compra no limitada y Tickspeed, se conserva; no corregir junto con F01.

Comprobación actual: blob pre-corrección e03bed32ba391c8c5b3d6ad2a2278c4292f989ed; candidato y base vigente c33e589e8d5b84ca598feea8681f402af3571e17, idénticos. Las dos copias literales del archivo comparten a0ae3809855ae447cb7383a97628399df339434b y conservan el débito original. El registro histórico afirma autorización; la conversación recuperada contiene una recomendación de autorizar F01 y conservar F02, no se verificó una confirmación inequívoca adicional. No inferir que la autorización sea inexistente, pero tampoco ampliar su alcance. **Clasificación: excepción económica demostrada, pendiente de ratificación bajo la regla de preservación actual.** No revertir ni volver a corregir automáticamente.

## 3. Otras intervenciones con diferencia de conducta documentada

| Corte / identidad histórica | Qué cambió o puede cambiar respecto de legacy | Disposición |
|---|---|---|
| P1.1 R15, [5aac711b](https://github.com/JJCO2000/videojuegos/commit/5aac711bae5beabfbb0b73c367e312697cd98828) / [Autoridad pausa](P1.1-Informe-Autoridad.md) | Pausa desde cabecera/teclado/Automator/API conservaba auto-release, desde pestaña lo desactivaba. La autoridad común adoptó la política de pestaña para toda pausa deliberada exitosa; pausa automática conserva flag. Actual black-hole.js mantiene la condición. I07/PAUSE históricos; diferencia funcional, no mero alias. | Ratificar política o restaurar diferencia original sólo por autorización separada. No tocar tiempo/offline. No se verificó autorización literal adicional en conversación recuperada. |
| P1.1 economía/progresión [35db6a87](https://github.com/JJCO2000/videojuegos/commit/35db6a87d20d173d4b5ceb1805d46c7e31f22242) / [informe](P1.1-Informe-Economia-Ciclos.md) | Seis operaciones delegadas a dueños V, Enslaved (pistas y estudio secreto), GalaxyGenerator y Glyphs. Importes y fórmulas conservados, pero se endurecieron guardas de disponibilidad/fondos/repetición y orden de inserción/consumo de glifo. Informe declara rechazos adicionales de solicitudes obsoletas o repetidas. | Cambio contractual en bordes documentado; no afirmar equivalencia para peticiones antes aceptadas. No retirar guardas masivamente. |
| P1.1d [ee73cf59](https://github.com/JJCO2000/videojuegos/commit/ee73cf597c42802f0da64af03cf50a4b26d98273) / [informe](P1.1-Informe-Matriz-Autoridad.md) | NewsHandler.hasSeenNews: lectura antes marcaba bit mediante OR-asignación; ahora AND y límite correcto. Cambian consultas y posibles desbloqueos de noticias. Actual motor/estado/core/news-ticker.js conserva AND. | Corrección funcional confirmada, aparte de reubicación posterior de NewsHandler. Ratificación de excepción de progreso/noticias. |
| P1.1d, mismo commit/informe | Se retiraron cuatro escrituras raíz redundantes de opciones (noticias/animación), PreviousSpeedrunTab dejó de mutar ID persistente al mostrar récord, BlackHole.setInversionStrength añade validación entera/rango/desbloqueo vigente. | Diferencias de efectos laterales/entradas fuera del control; no son cambio de fórmula, pero no equivalencia byte a byte de estado o entradas excepcionales. |
| P1.1e [cb852ff7](https://github.com/JJCO2000/videojuegos/commit/cb852ff7fde7e45d507303049628ee9d5cec5d46) / [cierre escrituras](P1.1-Informe-Cierre-Escrituras.md) | Automator: reparación y rechazo de IDs inválidos, detener ejecutor al borrar su script, elección válida, fallback de bloques, eventos y caché. Glyphs: aislar preset de ficha activa/copia y validación de slots. | Cambios de identidad, recuperación y errores, no rediseño de comandos/multiplicadores. Revisar sólo si se exige reproducir esos casos. |
| P1.1e mismo commit | AutoGlyphProcessor endurece importación de filtros y pesos, invalida chequeo al editar; el informe reconoce que puede cambiar momento de evaluación automática. CreditsContainer override temporal 33 ms sin cambiar preferencia persistida. | Diferencias de política de validación/efecto temporal. No se demuestra aquí una diferencia económica natural por cada guarda. No alterar reglas de autosimulación. |
| P1.1m corte 7 [b0c4281e](https://github.com/JJCO2000/videojuegos/commit/b0c4281eb92c167490e3d20bf900e02e33d807fc) / [EVID-06](P1.1-Informe-Evidencia-Player.md) | Importador de Automator rechazó índice 6 que ampliaba arreglo de 6 slots, campos ausentes, IDs inválidos/duplicados antes de mutar. Regresión negativa reproducida. | Cambio funcional de aceptación de entradas no canónicas, no mera referencia. |
| P1.1m corte 7 / EVID-07 (mismo commit/informe) | Sacrificio amplificado Reality ahora invalida una vez caché logTotalGlyphSacrifice después del lote; antes quedaba obsoleta. Se preservan resultados del muestreo y fórmulas, pero recomputación cambia el derivado observado. Actual reality.js conserva invalidación. | Corrección funcional de coherencia confirmada; no cambiar RNG, caché adicional ni balance. |
| P1.1m cortes 9/11 [límites alias](P1.1-Informe-Limites-Alias-Player.md) / [cierre paquetes](P1.1-Informe-Cierre-Paquetes-Player.md) | Historial copia records y achievementTimes, presets/getters/constantes/caminos devuelven snapshots en lugar de referencias vivas en consumidores elegidos; operaciones canónicas conservan estado y valores. | Contrato de identidad/alias cambia deliberadamente; equivalente en escenarios verificados, no afirmar igualdad ante escritura externa previa. Teresa reutiliza concesión 1–6 con guardas/orden preservados. |
| P1.1n, [AF-03–06](P1.1-Informe-Autoridad-Funcional-Interfaz.md) y cortes posteriores | Puertos de presentación validan proveedor y fallan explícitamente si no registrado/duplicado, delegan al proveedor real; no se acreditan todos los estados de arranque inválido. | Contrato de integración, no evidencia de nueva fórmula o cambio económico. No crear puertos adicionales. |

No contar filas como defectos disjuntos: algunas contienen varias operaciones, otras cambian únicamente bordes/identidad. El hallazgo funcional de pausa, noticias, importación, caché y sobrecobro está documentado con evidencia previa; los efectos potenciales de validaciones no demuestran por sí solos daño a una partida normal. No revertir toda P1.1 por la existencia de excepciones. No se ha verificado un mensaje separado de autorización por cada cambio histórico; los informes registran sus condiciones y pruebas.

## 4. Reorganizaciones que no deben deshacerse por confusión

- [4c34d1e9](https://github.com/JJCO2000/videojuegos/commit/4c34d1e9a9c831ba28f7908eccb5e74bfe545d34): centralización de costos base ID/TD en parámetros canónicos, IDs de logros compartidos y factor de compras AD, requisito Enslaved. Diffs revisados conservan expresiones, tipos de costo y valores en alcance.
- [P1.1 cardinalidad](P1.1-Informe-SSOT.md): descriptor 8/4, 64 consumos, no generalizar a N=12 sin diseño nuevo. [P1.1m correcciones player](P1.1-Informe-Correcciones-Player.md): PW-004, PW-001, PW-141/142/143 delegaciones/operaciones preservadas respecto a su predecesor. [Duplicaciones Replicanti/dilatación](P1.1-Informe-Duplicaciones-Player.md): misma autoridad, políticas distintas conservadas.
- [A07-F01/F02](https://github.com/JJCO2000/videojuegos/commit/d3b60ff7d376e49f67c624319e65c6b8760a9645): exponentes/multiplicadores ID/TD compartidos por cálculo y desglose, sin cambio intencionado de operación, límite ni valor. No confundir estos F01/F02 con B02-F01/F02.
- [Conciliación final P1.1](Conciliacion-General-P1.1.md) y [P1.1n](P1.1-Interfaz-Motor/Dictamen-Final-P1.1n.md): autoridades y delegaciones, pruebas en sus alcances. 7G.2 y 7H.3 conservaron reglas y no crearon otro motor. [G101:116, emoji, 7G-F01/F02, 7H-F01/F02, CO-110, AL-202] ya dispuestos en los informes; no fueron correcciones funcionales aplicadas por esos cortes. C02/C05-F01 persistencia RNG, C03-R2P/R2K y G1-R-F01 siguen registrados, no implementados ni autorizados para corregir. Las evidencias de P1.2 C/D son focales/documentales.

Clasificación según trazabilidad, no afirmación universal de equivalencia semántica de cada diff. Revisión de P1.1n por dictámenes certificados; sin nuevo escaneo. P0.2 corrigió empaquetado de estilos (no regla económica); build normal continúa limitado por recursos excluidos.

## 5. Recuperación de hoja maestra y delimitación de siguiente etapa

Se leyó completo el documento estratégico **Plan_maestro_incrementales_v1_1.docx**, del 29-12-2026, 14 páginas, y su versión v1 de 6 páginas. La v1.1 agrega la matriz §12 y protocolo §13; §1–3 preservan código, SSOT y general→particular, §5 restringe la auditoría a identificar responsabilidades, eliminar dependencias indebidas y centralizar autoridades; T04–T07 estratégicos quedan sujetos a P2. §2, §7 y §13 exigen cierre de la etapa previa, evidencia y aprobación.

Diferenciar ambos planes vigentes:
- [PMA-01](../PMA-01-Plan-Maestro-Arquitectura.md) v1.0 técnico: P0 congelación/auditoría, P1 línea base, P2 contratos/mapa, P3 jerarquía, P4 fronteras, P5 motor, P6 certificación; los T02–T10 son obligaciones objetivo, no numeración estratégica.
- Plan estratégico v1.1: P0 preservar/comprobar original, P1 auditoría arquitectónica (P1.1 reorganización, P1.2 certificación acotada), **P2 certificación funcional del primer proyecto de referencia**, N1 reutilización visual (cero cambios motor), N2 paramétrica, N3 modular, M1 investigación monetización/M2 implementación eventual, V1/E1 propuestas, N4 editor opcional. No iniciar N1 ni rediseñar motor en P2. La referencia es material de estudio; no construir ni publicar una reproducción de un juego existente. Proyecto propio original para reutilización.

P1-001/002/003: propietarios, duplicaciones, regla central; reutilizar registros y pruebas acotadas A01–A07. P1-004/005/007: escrituras, ciclos y referencias; preservar dictámenes P1.1n y D con sus límites. P1-006: ausencia de cambio involuntario; las diferencias identificadas en §2–3 hacen necesario ratificar las excepciones. El cierre acotado aprobado de P1.2 no acredita los siete requisitos estratégicos universalmente; no se lo convierte en autorización de P2 ni se renumera PMA-01. La siguiente actividad es **preparación de P2 estratégico**, sólo vinculación de criterios, versión y evidencia, con puerta de decisión de excepciones.

## 6. Mapa preliminar de los doce criterios P2 (estratégico, no ejecución)

| ID | Prueba del v1.1 §12 | Evidencia heredada a reutilizar | Límite mínimo a precisar |
|---|---|---|---|
| P2-001 | Iniciar partida | I06; A01/A03/A04/A05 | Estado inicial en build diagnóstico; completo normal pendiente. |
| P2-002 | Comprar mejoras | I01/I08/I21–22; B01–B08, B02-F01 | Distinguir original y excepción económica; no reejecutar hasta decidir oráculo. |
| P2-003 | Calcular producción | I15, A06/A07, C03 | Comparar función/partición igual y tipos reales en alcance; no cambiar modelo. |
| P2-004 | Multiplicadores | I15/I17/H203–204, A07 | Valor efectivo vs potencial, A08 separado; no generalizar resultados certificados. |
| P2-005 | Prestigio | I05/I12/H206–208 | Umbrales synthetic y ampliada acotados, no toda progresión; nota caché EVID-07. |
| P2-006 | Guardar y cargar | I01–I03/I19–22/H205; C06–C08 | Versiones y estados ensayados; RNG integral y guardados reales excluidos. |
| P2-007 | Cerrar y reabrir | Recarga I01–I03 | Recarga de navegador no demuestra cierre/reapertura completa en todos los entornos. |
| P2-008 | Tiempo offline | I04, I2, C03/R2 | Perfil diagnóstico, particiones y políticas originales; no prueba paquete offline normal. |
| P2-009 | Pausar y reanudar | I07; PAUSE-01–04; C01/C03 | Diferencia R15 de pausa deliberada pendiente ratificación; automática separada. |
| P2-010 | Automatizaciones | I10/I21–22/G701–705, B06/B08 | Operaciones homologadas, no todos los relojes/estados; validar excepción F01. |
| P2-011 | Valores extremos | A05 series, A07 límites, B02F01-SCALE | No afirmar cobertura universal de magnitudes o combinaciones. |
| P2-012 | Regresión | Certificaciones históricas de P1.1, A/B, C focal | No comparar contra una referencia mutable. Distinguir identidad del original, equivalencia acotada frente al predecesor y excepción funcional aprobada. |

No se asignan PASS nuevos ni se reejecutan pruebas. En P2 la meta es comprobar lo que existe, no arreglar cada hallazgo. Se usará la comparación de referencia original y copia experimental, más estado/tiempo/seed y evidencia ya existente donde aplique. Si una discrepancia es legado, se registra y se conserva; si es una desviación introducida no ratificada, se canaliza a decisión. No usar tolerancias para ocultar discrepancias deterministas. Sin nuevas capas, puertos, configuración, generalización N, cambio de RNG o balance, conexión online, descargas de recursos excluidos ni publicación.

**Disposición ratificada por el usuario (2027-01-01):** las correcciones históricas y cualquier diferencia funcional que se detecte pasan al registro de revisión funcional futura; estudiar individualmente, no revertir en bloque ni corregir ahora. La ratificación es de la separación de alcance, no aprobación automática de cada resultado corregido. Se autoriza preparar P2 y se acuerda la necesidad de una regresión integral del alcance existente; las discrepancias deben quedar visibles y la certificación integral continúa condicionada. P-05 sigue separado y protegido; A/B certificación acotada, C/D límites conservados, G2–G6 suspendidos. Véase [preparación P2](P2-Preparacion-Regresion-Integral.md).

Control de esta intervención: 0 ejecuciones nuevas, 0 cambios de código o economía, 0 reversiones, sin fusión. Rama de trabajo sólo recibe este documento; main intacta.

## 7. Registro de revisión funcional futura (canónico, no backlog de implementación actual)

El usuario solicita destacar lo ya corregido para poder revisarlo después. Se conserva cada cambio en la copia experimental **tal como está** hasta su revisión individual. Las siguientes entradas indexan las evidencias y efectos descritos en §2–3; no son un mandato de corregir, revertir ni ratificar económicamente, ni un conteo de defectos disjuntos. Sus IDs históricos no se renumeran.

| Entrada de seguimiento | Intervención histórica aplicada o diferencia de contrato | Estado para revisión futura |
|---|---|---|
| RF-01 / B02-F01 | Débito de compra masiva limitada (§2, 99,900,000 AM de diferencia en B101) | Aplicada; destacada, autorización económica específica pendiente de ratificación inequívoca. |
| RF-02 / R15 | Pausa deliberada y auto-release (§3) | Aplicada; revisar política original/actual por ruta. |
| RF-03 / P1.1 economía/progresión | Guardas de seis comandos de dominio y rechazos adicionales | Aplicadas; distinguir entradas normales y obsoletas/repetidas. |
| RF-04 / P1.1d | NewsHandler.hasSeenNews: consulta sin mutar historial | Aplicada; diferencia observable de consultas y posible desbloqueo. |
| RF-05 / P1.1d | Opciones redundantes, proyección de récord, validación Black Hole | Aplicadas; diferencias de efectos laterales/entradas. |
| RF-06 / P1.1e | Recuperación/selección/borrado de Automator, presets glifos | Aplicadas; identidad, eventos, guardas y casos inválidos. |
| RF-07 / P1.1e | Validación filtros/pesos, invalidación de chequeo, créditos 33 ms | Aplicadas; contratos y eventual momento de evaluación. |
| RF-08 / EVID-06 | Importación Automator, slots válidos y registros completos | Aplicada; rechazo de entrada antes aceptada. |
| RF-09 / EVID-07 | Invalidación de caché de sacrificio amplificado Reality | Aplicada; recomputación de derivado anteriormente obsoleto. |
| RF-10 / P1.1m cortes 9/11 | Snapshots de alias y contenedores | Aplicadas; cambios de identidad/contrato de referencia. |
| RF-11 / P1.1n AF-03–06 y posteriores | Fail-fast de proveedor de presentación | Aplicada; condición de integración inválida, no cambio económico demostrado. |

Por separado, los hallazgos **no corregidos** ya enumerados en §4 y en la [conciliación de alcance](P1.2-Conciliacion-Alcance.md) (B02-F02, C02/C05-F01, C03-R2P/R2K, G1-R-F01, G101:116, emoji, 7G-F01/F02, 7H-F01/F02, CO-110, AL-202 y demás protegidos) conservan su disposición; no clasificarlos como cambios aplicados. D05 es limitación arquitectónica, no error de juego demostrado. No crear proyecto de reparación a partir de esta lista.

Procedimiento para toda diferencia nueva en P2: registrar identidad, fuente/commit/fixture, regla original, resultado previo y actual, alcance, clasificación (legado, diferencia introducida, evidencia insuficiente o equivalencia), posible efecto y prueba asociada. Añadir a este registro si es realmente una diferencia funcional nueva, sin duplicar un caso ya identificado. **Toda corrección futura requiere decisión individual, preservación de las reorganizaciones que funcionan, diff mínimo y regresión autorizada.** No modificar el criterio de prueba para ocultar diferencias; los casos siguen visibles en los resultados crudos. Este registro pertenece al plan de revisión funcional posterior, no a la reorganización SSOT vigente ni a un permiso de implementación.

### Observaciones de P2 — R2 (2027-01-02)

- **F706 — FAIL de prueba pendiente de disposición, no una corrección aplicada ni un defecto nuevo del motor probado.** En el mismo candidato se esperó una Reality y se observaron dos, con reporte y récord de Teresa conservados. Proveedor y logro 154 sin cambios respecto de la corrida histórica; existe una recompensa probabilística compatible con el resultado y el fixture no la aísla. No se constató el draw concreto. Mantener separado de C02/C05-F01 (persistencia RNG), sin autorizar cambios ni asignar una nueva RF de intervención aplicada. [Dictamen y resultados crudos](P2-R2-Dictamen-Integracion.md#3-f706-hipótesis-focal-no-corrección).
- I01, I04 e I33: PASS con diferencias numéricas brutas en condiciones de tiempo no fijado; conservar como limitación de equivalencia temporal para P2-008 (no una corrección económica ni un nuevo defecto confirmado). H203: diferencia dinámica ya prevista por la normalización histórica. Consultar [evidencia R2](P2-R2-Evidencia-Integracion.json) sin replicar cifras aquí.
