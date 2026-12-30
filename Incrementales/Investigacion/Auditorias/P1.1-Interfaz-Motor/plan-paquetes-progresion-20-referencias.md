# P1.1n — agrupación de las 20 referencias pendientes (posterior a 6C.8)

**Estado: plan de trabajo; ninguna implementación iniciada.** Base verificada `c9b30724ad03fd09eee7854864a7fd1dbae44008`. Inventario fuente: [inventario 6C.1](inventario-corte-6C-GameUI.tsv). Certificaciones cerradas: U01 (6C.3), N19 (6C.6), N01/N02 (6C.8). Se conservan IDs y evidencia histórica; las etiquetas pendientes del TSV original son la fotografía histórica, no el estado actual.

## Conciliación

Las 20 filas restantes fueron verificadas directamente contra los 11 archivos de ejecución en la base: 20/20 coincidencias de blob, línea y operación; ninguna referencia extra en esos archivos. Todas pertenecen a progresión. 18 riesgo alto y 2 medio (N09, N13) según inventario. No se repitió el grafo global ni la auditoría de referencias cerradas. Distribución por método: error 5, success 8, reality 3, infinity 1, blackHole 2, strike 1. Duraciones: 17 por defecto, 1 de 7000 ms, 2 de 10000 ms.

## Siete paquetes propuestos en orden de ejecución

| Paquete | Familia y referencias | Archivos | Riesgo | Justificación |
|---|---|---:|---|---|
| A | Estudios temporales N09–N11 | 1 | 2 alto, 1 medio | Mismo algoritmo de compra y advertencia; reutiliza exactamente el método error ya certificado. |
| B | Logros N03–N05 + mejoras N06/N08 | 4 | 5 alto | Desbloqueo por bits/guardas, métodos reality y success; familias internas independientes B1 (logros) y B2 (mejoras). Extender solo las dos operaciones necesarias del puerto existente. |
| C | Teresa, glifos musicales N21–N23 | 1 | 3 alto | Compra común, reembolso de perk point, inventario y RNG; reutiliza comprobaciones de glifos de 6C.8 y logros de B. |
| D | V N12–N14 + Nameless N15/N16 | 2 | 4 alto, 1 medio | Ambos usan avisos y citas de celestiales; D1 (V) y D2 (Nameless) conservan escenarios, checkpoints y reversión independientes. No unificar sus reglas distintas. |
| E | Infinity Challenges N07 | 1 | 1 alto | Aislado: aviso de 7000 ms entre clearTrigger y tryTrigger, llamado antes de escribir antimateria; depende de EC03 y del setter económico. |
| F | Singularidad N17/N18 | 1 | 2 alto | Mismo listener y marcador lastNotified; aviso agregado 0/1/N tras reset; frontera offline particular. |
| G | Pelle Strikes N20 | 1 | 1 alto | Aislado: hook de bit, recursos/reset especial id 5, navegación y evento; usa evidencia Rifts precedente. |
| **Total** | **20 referencias, 9 familias** | **11** | **18 alto, 2 medio** | **7 paquetes, 9 subfamilias de validación** |

El orden es una recomendación, no un cambio de arquitectura: A prueba reutilización sin ampliar interfaz; B aporta success/reality para C y D; C aprovecha pruebas de inventario y logros; D reutiliza categorías y contratos de citas; E/F/G quedan aislados por impacto económico, offline o reset. No se presupone que V y Nameless compartan reglas; solo coordinación de pruebas y entrega. Si un subpaquete no supera su línea base o exige una intervención distinta, se separa antes de implementar o fusionar.

## Criterios funcionales a cubrir antes de cada modificación

- **A — N09/N10/N11**: preferencias dimensión, segunda ruta, pace, rutas ya seleccionadas, límites y listas parciales, advertencia condicional/deduplicación, retorno y excepción; ninguna compra extra ni variación de coste. Usar llamadas reales a buyStudiesUntil.
- **B1 — N03/N04/N05**: automático/manual/secreto; idempotencia, bits correctos, requisitos, casos especiales de bump/modal/caché; Steam solo rama manual, sin invocar servicio real, speedrun y evento según orden original. Distinguir fallo del aviso con bit ya escrito. Reutilizar 6C.8 para los logros 152/157 disparados por glifos y comparar sus cuatro snapshots.
- **B2 — N06/N08**: guardas Reality/IM, requisitos, bits, lock antes/después y excepción; conservar evento de compra como ruta distinta. No combinar las reglas de requisitos entre tipos de mejora.
- **C — N21/N22/N23**: compra rechazada, Pelle doomed, inventario lleno/protegido, reembolso original (compra genérica descontó y aumentó contador antes), uno/múltiples/cero cuando sea alcanzable, semilla y orden RNG, IDs/slots, logros, coste y EventPresentation.requestUpdate posterior. Registrar resultado tras falla en aviso, no ajustar reembolso o límite por conveniencia.
- **D1 — N12/N13/N14**: completar 0/1/N niveles, guardas de dificultad, récords, contadores, total y citas; descripción dinámica una vez, aviso de desbloqueo 10000 ms. Preservar condiciones de bucle sin corregir anomalías no autorizadas. Si existe bucle no terminante en estado sintético, aislar con timeout, no certificar ese estado como alcanzable.
- **D2 — N15/N16**: inicio de run, revalidación y parada Automator solo si RUN y errores, orden con cita; pista comprada/no comprada, progreso existente/nuevo, cambio de zeroHintTime, bit posterior y aviso 10000 ms. No reestructurar automatización.
- **E — N07**: autoIC, sin siguiente reto, desbloqueado/completado, fronteras del umbral y varios retos. Verificar orden clearTrigger, aviso 7000, tryTrigger, EC03 y escritura de antimateria; fallo de aviso impide pasos posteriores como antes.
- **F — N17/N18**: GAME_LOAD inicializa lastNotified, reset y recurso preceden al listener, 0/1/N hitos, formato y agregado, marcador posterior al aviso, reintento tras excepción, rutas offline que disparen o no el evento. No retocar economía ni política de notificación.
- **G — N20**: bit/guarda del hook, aviso anterior a apertura de rifts, reset especial del id 5, navegación y evento; comprobar recursos de forma exacta en caso especial y fallo parcial. Conservar rutas de Pelle certificadas.

## Política de economía de trabajo y SSOT

1. Baseline focalizada por paquete y subfamilia antes de modificar ejecución, reutilizando el arnés existente y snapshots de fases previas. Solo revisar dependencias llamadas por el escenario; ampliar contexto cuando haya prueba de una dependencia relevante.
2. Migrar exclusivamente llamadas directas a VisualNotificationPresentation. Ampliar métodos del mismo puerto bajo demanda (B success/reality, E infinity, F blackHole, G strike), mantener argumentos/rest parameters, receptor vivo, retorno y propagación síncrona; no replicar categoría, texto, tiempos, cola, lógica ni reglas. A/C/D no necesitan otros métodos si B se certifica.
3. Contrastar candidato exactamente con su propia baseline y las 25 instantáneas acumuladas (6 producción, 6 U01, 5 visuales, 4 N19, 4 glifos), más las que se incorporen. Mantener 122 contratos, 58 integraciones y regresiones acumuladas, añadiendo únicamente escenarios que falten. Verificar diff/reversión estricta y cero nuevos ciclos prohibidos/imports sin resolver por el control existente; no realizar grafo completo en cada paquete.
4. Una certificación integrada por paquete cuando las subfamilias pasen, con cambios reversibles separados. No promover a main si alguna no pasa. Conservar log y referencias a evidencia sin duplicar instantáneas idénticas. No reemplazar verificación por ahorro de créditos.
5. Después de G: escaneo global final, conciliar inventario 24 -> 0, confirmar P1.1n; conservar dependencias protegidas y no iniciar P1.2 hasta dictamen. No tocar original, partidas reales, servicios, compras en línea ni ampliar funcionalidad.

Plan de 7 entregas frente a 20 individuales (65% menos entregas teóricas; no es ahorro medido de tiempo/créditos). Las pruebas focales siguen siendo necesarias, y una separación adicional por riesgo o fallo podrá aumentar el número de entregas. En este corte solo se documenta la agrupación; no se ejecutan pruebas nuevas ni se modifica el runtime.
