# Arquitectura objetivo — Laboratorio

## Índice interno y registro de cambios
- [P1.1m — dictamen de escrituras de frontera (corte 2)](../../Investigacion/Auditorias/P1.1-Informe-Dictamen-Escrituras-Player.md): 164/164 clasificadas; 5 requieren corrección, 4 canalizadas, 141 legítimas y 14 protegidas.
- [P1.1m — inventario de autoridad player (corte 1)](../../Investigacion/Auditorias/P1.1-Informe-Autoridad-Player.md): 2,603 candidatos clasificados sintácticamente, 164 escrituras de frontera a dictaminar; fase abierta.
- [P1.1l — certificación final y cierre](../../Investigacion/Auditorias/P1.1-Informe-Certificacion-Final-Presentacion.md): 66 contratos y 17 integrales aprobados; 847 tratados, 6 canalizados, 9 protegidos.
- [P1.1l — autoridad funcional (corte 4)](../../Investigacion/Auditorias/P1.1-Informe-Autoridad-Funcional-Presentacion.md): 6 referencias canalizadas a P1.1m/n; certificación final pendiente.
- [P1.1l — presentación manual (corte 3)](../../Investigacion/Auditorias/P1.1-Informe-Presentacion-Manual.md): 21 referencias tratadas; 36→15 sitios restantes; fase abierta.
- [P1.1l — catálogo de presentación (corte 2)](../../Investigacion/Auditorias/P1.1-Informe-Catalogo-Presentacion.md): 700 callbacks trasladados; 862→36 sitios de datos a proyección; fase abierta.
- [P1.1l — fórmulas y presentación (corte 1)](../../Investigacion/Auditorias/P1.1-Informe-Formulas-Presentacion.md): 20 proyecciones reclasificadas, 3 factores compartidos, P1.1l aún abierta.
- [P1.1k — contratos compartidos de eventos](../../Investigacion/Auditorias/P1.1-Informe-Eventos.md): 53 identidades canónicas, 408 lecturas globales retiradas y excepción protegida.
- [P1.1j — globales implícitos y acoplamiento ampliado](../../Investigacion/Auditorias/P1.1-Informe-Globales.md): inventario reproducible, 353 accesos globales retirados y pendientes por subsistema.
- [P1.1f–i — desacoplamiento directo núcleo–interfaz](../../Investigacion/Auditorias/P1.1-Informe-Desacoplamiento.md): cierre de 22 inversiones y regresiones.
- [P1.1e — cierre del inventario de escrituras](../../Investigacion/Auditorias/P1.1-Informe-Cierre-Escrituras.md): 31 pendientes tratados, regresión y matriz de dependencias.
- [P1.1d — matriz de autoridad de escrituras](../../Investigacion/Auditorias/P1.1-Informe-Matriz-Autoridad.md): 212 sitios clasificados, 8 corregidos y pendientes explícitos.
- [Recursos visuales y auditivos](src/recursos/README.md): catálogo, subdirectorios e inventario de faltantes.
- [Bitácora de intervenciones](src/recursos/REGISTRO-INTERVENCIONES.md): distinguir modificaciones permanentes, temporales y pendientes.
- [Mapa de incorporación](MAPA-DE-INCORPORACION.md): correspondencia original-clasificado.
- [P1.1 — economía, progresión y ciclos de módulos](../../Investigacion/Auditorias/P1.1-Informe-Economia-Ciclos.md): comandos, auditoría actualizada y evidencias.
- [P1.1 — autoridad de pausa y auditoría de dependencias](../../Investigacion/Auditorias/P1.1-Informe-Autoridad.md): mapa reproducible y registro de escrituras.
- [P1.1 — auditoría de cardinalidad y SSOT](../../Investigacion/Auditorias/P1.1-Informe-SSOT.md): fuente canónica y registro archivo por archivo.
- [PMA-01](../../Investigacion/PMA-01-Plan-Maestro-Arquitectura.md): plan de referencia.

## Estado de la arquitectura
Copia de estudio clasificada por subsistema; la fase inicial incorporó 739 archivos (738 de código/configuración y LICENSE) y excluyó los recursos no-code. Posteriormente se autorizaron modificaciones SSOT específicas, la corrección P0.1 de 809 referencias internas y las correcciones de configuración P0.2. No se incorporó ningún recurso visual o auditivo original del juego ni sustituto. Los directorios hermanos permanecen congelados:
- ../Antimatter-Dimensions/: copia de estudio original intacta.
- ../../Benchmarking/Antimatter-Dimensions/: referencia congelada intacta.

La compilación diagnóstica y la ejecución real de laboratorio en GitHub Actions son satisfactorias dentro de su alcance (13 omisiones temporales; P1.1l certificación final: 66 contratos, 17 escenarios). La compilación completa normal, el paquete offline autocontenido y la SSOT global no están certificados. El catálogo registra faltantes y decisiones futuras sin reproducir recursos. Retiradas 22 inversiones directas núcleo→UI; quedan 31 enlaces de composición, una integración protegida y acoplamiento implícito entre subsistemas. P1.1j: 15,650 candidatos globales tras P1.1j, SCC ampliada de 23 subsistemas; 353 accesos a Decimal retirados sin alterar fórmulas. P1.1k: 15,242 candidatos globales, 408 lecturas GAME_EVENT sustituidas por imports del contrato neutral; 61 lecturas protegidas y alias conservados. La cardinalidad estructural compartida tiene propietario canónico; la generalización de entidades, las excepciones de progresión y la autoridad de transiciones siguen pendientes.

## Verificación
Desde Arquitectura-Objetivo: node --test src/pruebas/contratos/*.test.cjs. Los contratos aislados no ejecutan una partida ni certifican la precisión completa de Decimal. Consultar los informes de auditoría en ../../Investigacion/Auditorias/.

P1.1l corte 1: 15,205 candidatos globales, SCC agregada estática de 19 (recuento corregido) y ampliada de 22 subsistemas; 33 referencias núcleo→UI (32 anteriores y un enlace de compatibilidad reclasificado). Persisten 862 sitios datos/dominio→proyecciones en 33 fuentes; son el siguiente corte de P1.1l. No se certifica SSOT global.

P1.1l corte 2: 700 callbacks trasladados a 31 catálogos, 862→36 sitios de datos/dominios a UI/proyecciones; 15,205 globales sin reducción neta, SCC estática de 19 y ampliada de 22 subsistemas. Quedan 21 referencias de formato, 6 funcionales y 9 protegidas. SSOT global no certificada.

P1.1l corte 3: 21 referencias manuales tratadas, 36→15 (847/862 acumuladas). Restan 6 funcionales y 9 comerciales protegidas; 15,199 candidatos globales, SCC estática de 19 y ampliada de 22. Ver informe del corte 3. No se certifica SSOT global.

P1.1l corte 4: las 6 referencias funcionales restantes quedan clasificadas y canalizadas con IDs AF-01–06 (2 a P1.1m, 4 a P1.1n). No se modifica runtime; siguen 6 deudas funcionales y 9 compras protegidas en el grafo. Ver informe de autoridad funcional. Certificación final registrada en el informe de cierre.

P1.1l cerrada en su alcance (CI 52247702508): 66/66 contratos, 17/17 integrales y 0 errores de página. 847/862 tratados; 6 canalizados a P1.1m/n y 9 compras protegidas, que permanecen en el grafo. P1.1m/n y P1.2 siguen abiertas; no se afirma SSOT global ni build normal completo.

P1.1m corte 1: 2,603 sitios en 329 fuentes clasificados por operación y prioridad. 812 escrituras explícitas, 754 lecturas sintácticas, 1,037 usos a revisar. 164 escrituras de frontera constituyen el primer lote, no defectos confirmados. Runtime intacto. CI 52577532477. P1.1m abierta.

P1.1m corte 2: dictamen estático de 164 escrituras prioritarias en 70 fuentes; 141 legítimas, 14 protegidas, 5 requieren corrección de autoridad y 4 canalizadas a P1.1n. Sin cambio de runtime. P1.1m abierta; siguiente: corregir paquetes de economía/progresión y AF-01/02.

P1.1m corte 3 (2026-12-29): cinco escrituras corregidas (PW-004, PW-001, PW-141/142/143); 70/70 contratos, 18/18 escenarios integrales, cero errores de página, grafo estático sin ciclos ni referencias sin resolver. CI 52586226440; I04 offline PASS. Sin cambios en originales congelados, compras, adaptadores, motor de tiempo ni fórmulas. AF-02 autoridad trasladada, criterio específico pendiente; AF-01 y resto del inventario pendientes. Ver P1.1-Informe-Correcciones-Player.md.

P1.1m corte 4 (2026-12-29): AF-01 y AF-02 resueltas; catálogo y elegibilidad de temas centralizados, logro de noticias usa un único requisito con ambos momentos de evaluación. 74/74 contratos, 20/20 integrales, cero errores de página y ciclos estáticos de módulo; I19 e I20 verifican recarga, I04 offline PASS. CI 52587997820. Primer intento corregido únicamente en selector de prueba. AF-03–06 permanecen canalizadas; P1.1m sigue abierta. Ver P1.1-Informe-Autoridad-Funcional-Player.md.

P1.1m corte 5 (2026-12-29): 594/594 sitios históricos internos en 64 fuentes clasificados; 247 legítimos locales, 330 legítimos transaccionales según revisión estática, 4 duplicaciones confirmadas en dos paquetes (Replicanti/dilatación), 13 requieren evidencia. Verificador local P11M_C5_MATRIX_OK; no hay cambios de runtime ni nueva regresión. Ver P1.1-Informe-Dictamen-Escrituras-Internas.md. P1.1m abierta.

P1.1m corte 6 (2026-12-29): 4 sitios históricos de duplicación tratados en 2 paquetes (DW-182/246 Replicanti, DW-438/444 dilatación). Replicanti protegido intacto; Currency delega y el efecto de ID4 se comparte sin fusionar rutas. CI 52591680183: 77/77 contratos, 22/22 integrales, cero errores de página; I21 e I22 PASS, I04 offline PASS. Conservadas las comparaciones y fuentes protegidas; dos intentos anteriores documentados. 13 pendientes de evidencia y categorías restantes abiertas. Ver P1.1-Informe-Duplicaciones-Player.md.

P1.1m corte 7 (2026-12-29): 13/13 sitios pendientes dictaminados, 10 legítimos y 3 tratados en 2 correcciones (DW-124 validación de slots de presets; DW-515/516 invalidación de caché tras muestreo de glifos, sin alterar fórmula ni RNG). 594/594 del lote histórico tratados; 84/84 contratos, 22/22 integrales, 0 errores de página, I04 offline PASS, CI 52630451771. Los 7 nuevos contratos usan fragmentos reales con dobles; no certifican todos los estados ni toda concurrencia. Alias, mutadores indirectos, consultas y certificación final de P1.1m pendientes. Ver P1.1-Informe-Evidencia-Player.md.

P1.1m corte 8 (2026-12-29): 268/268 candidatos históricos ALIAS_O_VALOR_REVISAR clasificados; 238 valores/lecturas/copias sin escritura por alias, 12 operaciones legítimas, 14 protegidos, 4 canalizados a revisión de límites/escapes (AL-050/051, AL-168/220). P11M_C8_ALIAS_MATRIX_OK 268 150; no modificación de runtime ni nueva regresión; últimas pruebas corte 7 (84/84 contratos, 22/22 integrales). Resto de mutadores, argumentos, escapes, patrones y consultas pendientes; P1.1m abierta. Ver P1.1-Informe-Alias-Player.md.

P1.1m corte 11 (2026-12-29): cinco paquetes resueltos (11/12 sitios históricos + AL-220 heredado), CO-110 canalizado y código protegido intacto. CI 52638545243: 95/95 contratos, 22/22 integrales, 0 errores de página, I04 offline PASS, 0 ciclos estáticos/imports sin resolver. P1.1m sigue abierta hasta certificación final; P1.1n no iniciada. Ver P1.1-Informe-Cierre-Paquetes-Player.md.

P1.1m cerrada en su alcance histórico (2026-12-29): 2,603/2,603 sitios reconciliados, 0 solapamientos y 0 sin disposición; 27 sitios atendidos por correcciones/endurecimiento, 181 protegidos y 5 canalizados. CI 52639581200: 95/95 contratos, 22/22 integrales, I04 offline PASS, cero errores de página y ciclos/imports estáticos sin resolver. CO-110 y AL-202 permanecen exceptuados; no se certifica SSOT global ni build normal completo. P1.1n no iniciada. Ver P1.1-Informe-Certificacion-Final-Player.md.

P1.1n corte 1 (2026-12-29): AF-03/04/05/06 resueltas mediante puerto neutral de observación e intención síncrona, 4/4 referencias directas retiradas de los consumidores. CI 52642808970: 100/100 contratos, 24/24 integrales, 0 errores de página, I04 offline PASS, 0 ciclos estáticos/imports sin resolver. P1.1n abierta; PW-002/003, PW-147/150 y desacoplamiento restante pendientes. Ver P1.1-Informe-Autoridad-Funcional-Interfaz.md.

P1.1n corte 2 (2026-12-29): PW-002/003 y PW-147/150 resueltas (4/4), selección de panel centralizada, consumo de texto explícito con compatibilidad legacy. CI 52644347607: 105/105 contratos, 26/26 integrales, I04 offline PASS, 0 errores de página, 0 ciclos estáticos/imports sin resolver. P1.1n abierta, siguientes dependencias de interfaz/motor. Ver P1.1-Informe-Escrituras-Interfaz.md.
