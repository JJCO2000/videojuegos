# P1 — Conciliación general de P1.1 frente a PMA-01

**Dictamen:** paquetes P1.1 ejecutados y certificados en sus alcances, con excepciones expresas. **P1.1n cerrado; P1.2 (certificación global SSOT) pendiente y no iniciada. P1 no certificado globalmente.**

Base inmutable de conciliación: `5e6a8bf8446e7fe56c506529a71f32d2c11e106a`. Main observado: `a0f1f093125cc8b84cef273c68cc7eba9cf7a3ff`. Se contrastan 21 archivos por blob y 12 ejecuciones históricas de CI (jobs success) sin ejecutar juego, reauditar fuentes ni modificar runtime. El [PMA-01](../PMA-01-Plan-Maestro-Arquitectura.md) v1.0 llama P1 a la línea base y P2 a contratos/mapa; los dictámenes posteriores P1.1l/m definen P1.2 como certificación global SSOT. La nomenclatura posterior se conserva para la siguiente etapa, sin declarar que P1.2 equivale a P2 del PMA ni renumerar retrospectivamente los primeros paquetes.

## 1. Conciliación de intervenciones

| Paquete | Informe | CI confirmada | Contratos | Escenarios integrales | Resultado en alcance |
| --- | --- | --- | --- | --- | --- |
| P1.1 inicial — cardinalidad | [evidencia](P1.1-Informe-SSOT.md) | [52198209008](https://github.com/JJCO2000/videojuegos/actions/runs/52198209008) | 21/21 | 6/6 | Descriptor canónico; 64 consumos, 22 consumidores, 8 plantillas; no generalización arbitraria N. |
| P1.1 inicial — pausa | [evidencia](P1.1-Informe-Autoridad.md) | [52199582833](https://github.com/JJCO2000/videojuegos/actions/runs/52199582833) | 25/25 | 7/7 | Autoridad común de pausa manual; política automática preservada. |
| P1.1 inicial — economía/progresión | [evidencia](P1.1-Informe-Economia-Ciclos.md) | [52201128081](https://github.com/JJCO2000/videojuegos/actions/runs/52201128081) | 32/32 | 8/8 | Seis comandos seleccionados; dos SCC de módulos originales resueltas. |
| P1.1d | [evidencia](P1.1-Informe-Matriz-Autoridad.md) | [52202390630](https://github.com/JJCO2000/videojuegos/actions/runs/52202390630) | 36/36 | 8/8 | 212 sitios de escrituras clasificados; 8 corregidos; 25 + 6 fachadas canalizadas. |
| P1.1e | [evidencia](P1.1-Informe-Cierre-Escrituras.md) | [52203527574](https://github.com/JJCO2000/videojuegos/actions/runs/52203527574) | 46/46 | 10/10 | 31 pendientes de escrituras/fachadas tratados. |
| P1.1f–i | [evidencia](P1.1-Informe-Desacoplamiento.md) | [52205368920](https://github.com/JJCO2000/videojuegos/actions/runs/52205368920) | 52/52 | 12/12 | 22 inversiones retiradas; composición y Discord protegido. |
| P1.1j | [evidencia](P1.1-Informe-Globales.md) | [52237684671](https://github.com/JJCO2000/videojuegos/actions/runs/52237684671) | 54/54 | 13/13 | 353 sitios Decimal retirados de capas bajas; inventario global restante. |
| P1.1k | [evidencia](P1.1-Informe-Eventos.md) | [52239286062](https://github.com/JJCO2000/videojuegos/actions/runs/52239286062) | 57/57 | 14/14 | 53 identidades; 408 lecturas globales migradas, 61 protegidas y una publicación. |
| P1.1l | [evidencia](P1.1-Informe-Certificacion-Final-Presentacion.md) | [52247702508](https://github.com/JJCO2000/videojuegos/actions/runs/52247702508) | 66/66 | 17/17 | 847 de 862 tratadas; 6 canalizadas a m/n y 9 protegidas. |
| P1.1m | [evidencia](P1.1-Informe-Certificacion-Final-Player.md) | [52639581200](https://github.com/JJCO2000/videojuegos/actions/runs/52639581200) | 95/95 | 22/22 | 2603/2603 históricas con disposición; CO-110 y AL-202 excepciones. |
| P1.1n | [evidencia](P1.1-Interfaz-Motor/Dictamen-Final-P1.1n.md) | [53078674372](https://github.com/JJCO2000/videojuegos/actions/runs/53078674372) | 146/146 reutilizadas | 159/159 reutilizados | 322 = 293 retiradas + 24 legítimas reubicadas + 5 protegidas provisionales; AF-03–06 y PW-002/003/147/150 resueltas. |

Las cantidades son acumulativas en cada etapa y usan universos distintos: no sumar 212, 862, 2603 ni 6278 como referencias únicas ni calcular porcentaje global de P1 por número de pruebas. En P1.1n, 159 escenarios acumulados corresponden a 158 en la corrida conjunta y un reintento focal, no una nueva corrida de 159 durante el cierre. Las pruebas respetan el alcance de sus fixtures; no acreditan todos los estados posibles.

## 2. Conciliación de las autoridades de PMA-01 §4

| ID canónico | Estado de conformidad global | Evidencia y límite |
| --- | --- | --- |
| FAM | Parcial | Cardinalidad 8/8/8/4 canónica, I06 y contratos SSOT; no demuestra N configurable, precedencia/overrides ni migración por N. |
| COST | Parcial | R06–09, SSOT-09/10 y pruebas de compra/reset; precisión extrema y catálogo exhaustivo de costos/escalado no certificados. |
| PROD | Parcial | R10–13; factores compartidos P1.1l y compras/producción P1.1n; falta matriz global fórmula–desglose y excepciones (7H-F01). |
| ECON | Parcial | P1.1 economía/ciclos, EVID/PLAYER/PACK y regresiones de compra; autoridad/atomicidad certificadas en comandos ensayados, no en todo el dominio. |
| PROG | Parcial | Comandos, requisitos, citas, AF, PW y prestigio probados; toda trayectoria natural y todos los desbloqueos no certificados. |
| AUTO | Parcial | Replicanti/dilatación y Automator tratados; falta demostración global de manual/auto y políticas, 7G-F01/F02. |
| TIME | Parcial | Pausa deliberada/automática e I04, simulación I2 y H3; no determinismo integral con reloj/particiones iguales o tolerancias predefinidas para todas las simulaciones. |
| RNG | Parcial | R18 reproducibilidad aislada; contratos de glifos conservan fórmula/RNG; falta prueba integral seed, persistencia y trayectoria. |
| STATE | Parcial | I01–03/recarga/migración, P1.1m/n y excepciones; matriz completa de formatos/migraciones y revisión CO-110 no certificadas. |
| UI | Parcial | P1.1d–n, 22 inversiones históricas, 293 retiradas de inventario posterior; no sumar inventarios, 34 aristas directas visibles, SCC y cinco protecciones provisionales; headless sin renderer no demostrado. |
| EXT | Protegido / limitado | Red y medios bloqueados en perfil de diagnóstico; adaptadores/compras/cloud fuera de cambio. T10 parcial por aislamiento, no certificación de cada servicio real. |

Los once ámbitos tienen evidencia parcial/protegida, pero no se acredita ninguno como exhaustivamente certificado en todo el juego. No equivale a decir que las intervenciones locales fallaron. La etapa P1.2 debe definir cobertura trazable por propietario e invariante, reutilizar el inventario existente y registrar las excepciones con motivo, no crear otra fuente ejecutable de datos.

## 3. Puertas T02–T10, PMA-01 §5

| Contrato objetivo | Estado | Alcance que falta demostrar |
| --- | --- | --- |
| T02 | Parcial | SSOT e I06; N=1/4/8/12, override/conflicto y propagación ejecutable no certificados. |
| T03 | Parcial | SSOT-09/10 y reset/compra; no todos los precios, precisión, escala y monotonía. |
| T04 | Parcial | P1.1l y P1.1n; falta matriz global de factores/límites/orden y 7H-F01. |
| T05 | Parcial | Compras exactas/rechazo/manual-auto seleccionados; no todas las transacciones/repetición/rollback. |
| T06 | Parcial | Pausa, comandos, AF/PW y escenarios P1.1n; falta paridad de todas las entradas con reloj igual. |
| T07 | Parcial | R18, I04, I2, H3; falta trayectoria integral determinista con seed y particiones de ticks. |
| T08 | Parcial | I01–03, presets, recargas y player; falta matriz completa, CO-110 protegido. |
| T09 | Parcial | Cero SCC estáticas de archivos e imports sin resolver; no independencia del grafo agregado/dinámico ni arranque headless. |
| T10 | Protegido / parcial | Perfil aislado bloqueó red y medios; sin compras, nube o servicios reales; falta contrato completo de adaptadores según autorización. |

R01 tiene respaldo de integridad de snapshots y el cierre de 7 verifica Benchmarking desde su base. R05 y R15 recibieron intervenciones específicas de cardinalidad y pausa; R17/R20 recibieron sucesivas matrices y desacoplamientos. R19/R22 dejaron su bloqueo original para los escenarios P0.3 I01–I05 y regresiones posteriores, no para todas las migraciones y trayectorias. R21 tiene build diagnóstico con dependencias exactas y 13 omisiones temporales, no build normal certificado. La línea REF-01 histórica no se sobrescribe ni se convierte en aprobación universal.

## 4. Deudas arquitectónicas / criterios pendientes

| ID | Objetivo | Destino propuesto | Criterio mínimo |
| --- | --- | --- | --- |
| P-01 | Registro de autoridad exhaustivo (PMA §4) y SSOT global | P1.2 | Catálogo de fuentes críticas, propietarios, consumidores, scope y criterio de aceptación; reutilizar matrices P1.1; no duplicar valores. |
| P-02 | Jerarquía general→particular y overrides | P1.2 / posterior diseño original | Distinguir descriptor local de generalización; comprobar T02/T03 en modelo original autorizado; no cambiar cardinalidad existente. |
| P-03 | Fronteras, relación direccional agregada y dependencias dinámicas | P1.2 | P1.1j propuso revisar 296 relaciones agregadas; Corte 7 certifica 281 referencias individuales, no acredita por sí mismo esa matriz. Recuperar correspondencia existente, evaluar únicamente faltantes y composición. No asumir todo cruce indebido. |
| P-04 | Determinismo, precisión y persistencia integral | P1.2 / gate posterior | Reutilizar I01–I04, I2, H3; completar solo T03/T07/T08 no cubiertos, sin cambiar fórmula, reloj o serialización. |
| P-05 | Build normal y paquete offline autocontenido | Gate separado protegido | 13 omisiones temporales, 14 estilos; R21 permanece parcial. Requiere activos originales autorizados o proyecto propio, entorno reproducible; no reconstruir recursos excluidos. |
| P-06 | Hallazgos candidatos de globales | P1.2 | 52 candidatos no resueltos, 1 export no registrado, 1 publicación múltiple, 2 dinámicos; comprobar solapamiento y clasificación. P1.1j reportó Guard.isTimeSpan/fuzzyMatch sin cobertura; verificar vigencia de evidencia antes de decidir. |

Métricas al cierre P1.1n: 0 ciclos estáticos de archivos, 0 imports estáticos sin resolver y 0 errores de parseo; 34 enlaces estáticos núcleo→UI, 163 escrituras UI, 5,736 referencias cruzadas implícitas, 229 estáticas. SCC combinada de módulos 605, SCC estática de subsistemas 20, SCC combinada de subsistemas 22. Desde post-I2 bajan los cruces implícitos 275, suben los estáticos 3 y crecen SCC 604→605 y 19→20. Una SCC agregada no es recursión de ejecución demostrada; tampoco se declara conformidad con el grafo objetivo. No contar candidatos como errores ni imponer eliminación masiva.

## 5. Registro de decisiones funcionales y protección

| ID | Situación existente | Tratamiento |
| --- | --- | --- |
| G101:116 | Compatibilidad de guardado no canónico; defecto reproducido | Decisión funcional independiente |
| emojiBulkExtra | Incremento adicional del contador emoji conservado | Decisión sobre semántica, no corrección silenciosa |
| 7G-F01 | ID cero de bloque | Decisión funcional independiente |
| 7G-F02 | Lectura temprana altura editor; alcance natural no demostrado | Primero demostrar alcance natural |
| 7H-F01 | Sacrifice/TS304: divergencia de descripción y cálculo | Decidir intención y preservar matemática hasta autorizar |
| 7H-F02 | Diferencia intencional de contratos Pelle | Conservar, no clasificar como defecto |
| CO-110 | Comparación de partidas usa player global | Canalizado a guardados/nube; no modificar sin autorización |
| AL-202 | Excepción protegida de cosméticos | Mantener protección; revisar solo si autorizado |
| G087:46 y G119-J:486/512/527/530 | Cinco dependencias provisionales intactas | Evaluar justificación en P1.2, no retirarlas automáticamente |

No se cambian estas decisiones ni se reabren paquetes ya certificados. Compras, servicios conectados, guardados reales y copias congeladas quedan fuera del alcance. Los 584 protegidos históricos de P1.1n, 9 de P1.1l y 181 de P1.1m no se suman como identidades disjuntas. Las cinco referencias protegidas provisionalmente no son cinco defectos confirmados.

## 6. Siguiente paso (solo propuesta)

**P1.2 — Certificación global de SSOT y conformidad arquitectónica.** Primero preparar matriz de aceptación por once autoridades y nueve contratos T, fijar criterios verificables y las exclusiones autorizadas, contrastar evidencia previa y determinar huecos. Priorizar contradicciones funcionales demostradas y fronteras críticas, sin introducir capas, puertos ni cambios económicos que no resuelvan una dependencia concreta. Agrupar comprobaciones compatibles; solo si la matriz identifica huecos, proponer pruebas focalizadas o una regresión acumulada justificada. Incorporar decisiones sobre hallazgos independientes mediante autorizaciones separadas. No comenzar P2 ni las fases de generalización, implementación o producción por la sola aprobación del inventario.

**Estado:** conciliación documental P1.1 concluida; P1.2 no iniciada; gate global P1 pendiente. Main no fusionada. El [registro estructurado](Conciliacion-General-P1.1.json) contiene hashes y ejecuciones consultadas para reproducir los fundamentos del dictamen. No se declara una nueva certificación conductual.
