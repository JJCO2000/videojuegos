# P1.1n — Corte 6B.1: línea base de producción (PR-U01, PR-U02)

**Estado:** línea base certificada dentro del alcance probado. Ninguna modificación de ejecución, Benchmarking, copia literal, persistencia, tiempo, compras comerciales o red. Los dos acoplamientos siguen abiertos; no se ha comenzado 6B.2.

Base exacta `8f83a6eafcf5616483d22dac279d02fe991e11bd`. Candidato de evidencia `80f3b8a6ad555c23f174952da54eaf9d2992280a`. [CI 52684921823](https://github.com/JJCO2000/videojuegos/actions/runs/52684921823), job 163047641403, success. [Workflow reproducible](https://github.com/JJCO2000/videojuegos/blob/80f3b8a6ad555c23f174952da54eaf9d2992280a/.github/workflows/incrementales-p11n-produccion-baseline.yml). [Resultados observados](evidencia-corte-6B-linea-base.json). Los blobs de tickspeed.js y replicanti.js se verificaron también localmente: fbb02f97177a42c2360606d18da392195c813c52 y 6a4a83f569d6af29a1d52e6a43180396532ed291.

## Autoridad y contrato actual

Rutas relativas a Arquitectura-Objetivo/src, líneas base.

| Sitio | Contrato |
|---|---|
| sistemas/produccion/multiplicadores/core/tickspeed.js:48–62 (PR-U01 :60) | Retorna false si no disponible/no asequible. NC9 bump previo; tutorial; débito en antimateria; incremento compras; registra tiempo existente; requisito; NC2 resetea potencia; update; true. |
| tickspeed.js:99–157 | Autoridad de desbloqueo, EC9, Continuum, techo de Infinity sin break, coste escalado, multiplicador, mejoras totales y producción por segundo. No se deben alterar. |
| sistemas/produccion/multiplicadores/core/replicanti.js:305–322 (PR-U02 :315) | Guarda cap, IP y límite eterc8repl distinto de cero; débito del coste efectivo; escala baseCost; asigna nextValue; decrementa límite solo EC8; update; retorna undefined. La compra rechazada retorna undefined sin efectos. |
| replicanti.js:325–487 | Tres subtipos. Chance y galaxias tienen autobuyerTick masivo propio, sin pasar por purchase/update; intervalo hereda bucle del padre, una solicitud por compra, no una por lote. No intervenir esos caminos masivos. |
| interfaz/proyecciones/core/ui.js:120–159 | Proveedor update solicita UPDATE; microtask, cola existente, despacha una actualización tras llamadas agrupadas. |
| motor/comandos/core/presentation-ports.js y interfaz/proyecciones/core/presentation-adapters.js | EventPresentation.requestUpdate ya disponible desde Corte 5. Delegación síncrona hacia la autoridad existente; no crear otro puerto, listener ni cola. |

Tutorial.turnOffEffect puede escribir estado persistido y UI: se preserva intacto. Si update lanza excepción, la compra ya modificó sus estados y propaga error: no introducir rollback, transacción ni fallback silencioso. buyMaxTickSpeed no forma parte de PR-U01; tampoco se modifica automatización.

## Matriz aislada

[caracterizar-produccion.cjs](caracterizar-produccion.cjs), Node v24.24.0 local y Node 22 en CI. **311/311, cero fallos**: 256 combinaciones de ocho guardas/condiciones de tickspeed; 48 combinaciones de compra Replicanti base (cap, asequibilidad, límite, EC8 y descuento simulado), dos autobuyer repetidos, cinco inyecciones de excepciones. Se carga código real de los blobs y se sustituyen dependencias numéricas/sistemas externos por dobles. No se certifica precisión Decimal ni los subtipos reales con esta matriz. Algunos cruces de flags son adversariales sintéticos, no estados alcanzables del jugador. El doble del puerto es solo para permitir comparación futura; la prueba real de composición está en la suite de navegador/contratos.

Comando desde raíz: node Incrementales/Investigacion/Auditorias/P1.1-Interfaz-Motor/caracterizar-produccion.cjs Incrementales/Laboratorio/Arquitectura-Objetivo

## Navegador real

[probe-navegador-produccion.cjs](probe-navegador-produccion.cjs); snapshots exactos y trazas en JSON. Contextos/playwright separados y partidas sintéticas. Se envolvieron update/subtract/tutorial/bump (solo observación y excepciones controladas) y se restauran en finally. I34–I39:

| ID | Resultado |
|---|---|
| I34 | Cinco rechazos sin mutación/update (bloqueado, saldo insuficiente, EC9, Continuum, techo Infinity sin break). Compra real: 3000→2000 AM, coste 1000→10000, compradas 0→1, libres 2, lastBuyTime 123→4242, requisito 0→1, tutorial false; multiplicador 0.8892841262783459, baseValue 790.8262572506409→703.2692372171105, relación perSecond inversa comprobada. Orden tutorial/debit/update/flush. |
| I35 | NC2 dos compras, AM 20000→19000→9000, potencia 0, dos solicitudes y un flush. NC9 coincidencia positiva (1 dimensión) se incrementa solo la coincidente antes del débito, solicitud y flush. |
| I36 | Tres tipos: chance 1%→2%, IP 3e150→2e150, base 1e150→1e165; intervalo 1000→900, IP 3e140→2e140, base 1e140→1e150; galaxias 0→1, IP 3e170→2e170, base 1e170→1e195. EC8 límite 1→0, repetición rechazada. 11 rechazos en total (incluye 2 por cap). |
| I37 | Intervalo auto 100→81, dos débitos/dos solicitudes/un flush. Chance masiva 0.99→1 y galaxia masiva 0→1: un débito cada una, ninguna solicitud de actualización en esa llamada. |
| I38 | Ocho compras manuales en 99,100,999,1000 con EC6 inactivo y activo; compara coste siguiente con cálculo cerrado baseCostAfterCount, débito y contador/update. Factores completos en JSON. |
| I39 | Excepción síncrona inyectada en GameUI.update para ambos sitios: dos excepciones propagadas, divisas y cantidades ya modificadas, sin microtask adicional. |

Primer CI 52684509906 también pasó 39/39, pero NC9 no tenía dimensión coincidente (0), lo que daba una prueba vacua de incremento; se endureció fixture para exigir al menos una coincidencia real, además de incorporar bloqueo Continuum en navegador. Segundo CI certifica versión reforzada, no se oculta la debilidad inicial.

## Regresión y KPIs

| Indicador | Resultado 6B.1 | Exigencia 6B.2 |
|---|---:|---|
| Matriz de flujo producción | 311/311 | 311/311 |
| Contratos | 112/112 | 112/112 o más |
| Integrales históricas y nuevas | 39/39 (33+6) | 39/39 o más |
| EC03 | 650/650 | 650/650 |
| Eventos/economía | 12/12 | 12/12 |
| Errores registrados de navegador | 0 | 0 |
| Cambios runtime | 0 | solo dos sitios objetivo e imports necesarios |
| Referencias objetivo abiertas | 2 | 0 si evidencia y grafo confirman |
| Referencias producción/progresión/globales indebidas | 203/317 | 201/315 si escáner confirma |
| Ocurrencias protegidas | 584 (heredadas) | 584 |

Se restauró runner temporal con cmp y git diff limpio; no se reescaneó inventario porque fuente idéntica. Build diagnóstico con 13 recursos omitidos por catálogo, 98 solicitudes externas y 49 medios bloqueados. No se certifica build completo, arranque frío, todos los multiplicadores posibles, descuentos activos reales, todas las partidas ni comportamiento de simulación offline fuera de escenarios históricos. Igualmente, la matriz numérica no garantiza precisión Decimal. Los resultados reales de navegador capturan las condiciones concretas, no una prueba matemática universal. No se tocaron archivos de ejecución ni suites históricas.

## Siguiente intervención autorizable

6B.2: reemplazar exclusivamente GameUI.update de PR-U01 y PR-U02 por EventPresentation.requestUpdate reutilizando el adaptador existente. Mantener guardas, coste, divisas, estado, restricciones, orden, retornos, excepciones y coalescencia. Ejecutar caracterización antes/después, comparar snapshots deterministas, repetir suite acumulada y escaneo de frontera. Investigar cualquier diferencia sin adaptar expectativas por conveniencia. No tocar buyMaxTickSpeed, tutorial, bulk chance/galaxias, ni otras 201 referencias.
