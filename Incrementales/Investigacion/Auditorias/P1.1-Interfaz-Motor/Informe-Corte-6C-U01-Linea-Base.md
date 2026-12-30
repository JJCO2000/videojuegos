# P1.1n — Corte 6C.2: línea base de U01 (multiplicador de Infinity Points)

**Dictamen:** línea base de las rutas caracterizadas certificada; no desacoplamiento. Base de ejecución exacta `25c547221bf2faaab730d001cd09008c5037b602`. Candidato de prueba `7aea601394c1e0b8dc3807153753c24a0f06f121`. [CI exitoso](https://github.com/JJCO2000/videojuegos/actions/runs/52774910929/job/163348845891). La comparación de alcance del workflow y restauración final son exitosas: cero modificaciones de ejecución del laboratorio. Se conserva [evidencia exacta](evidencia-corte-6C-U01-linea-base.json), [prueba aislada](caracterizar-ipmult.cjs) y [sonda de navegador](probe-navegador-ipmult.cjs). La configuración temporal del workflow se elimina tras la prueba; su ejecución permanece consultable.

## Fuentes y alcance

Se inspeccionaron la clase InfinityIPMultUpgrade (infinity-upgrades.js, blob `9dd411d63557761082ca3377020c62b0e35a9a44`), sus datos (blob `8d48b8f9b276be5e62dde6f69dbbea38049b569a`), el auto (blob `0a5868c73f85058923ecd1054314092f97ad64a3`) y el botón manual (blob `3bc6b9fb8b72ddc1c10e66d4f2fd4784e69e521c`). U01 es una única solicitud GameUI.update después del débito y contador. El botón manual máximo y el tick automático delegan a buyMax; en navegador se ejecutó la autoridad manual buyMax y el tick automático, no un clic DOM. Sin cambios a fórmulas, costes, divisas, automatizadores, original, simulación offline, guardado, servicios o interfaz.

## Evidencia observada

| Prueba | Resultado |
|---|---|
| I40 | Cuatro guardas × tres rutas de entrada; sin débito, contador, bump, update ni flush. Igualdad saldo-coste: 10 IP → saldo 0, contador 1, efecto 2. |
| I41 | 100 IP → 90 y ×2; lote válido de 3 con 1110 IP → 0 y ×8. Con TS181 no se invoca bump. Big Crunch bloqueado o ajuste desactivado: se invoca bump pero objetivo permanece 100. Compra alta en n=2999999: siguiente coste 1e3000010. |
| I42 | Cruce de umbral n=2999998 → 3000001: dos lotes (1 y 2), dos updates síncronos, un flush; objetivo 100→800. Snapshots manual/auto exactamente iguales. Saldo final 8.99999999989e+3000010. |
| I43 | Límite de coste: individual n=3299998→3299999; buyMax con fondos 1e6000001 desde el mismo n compra dos niveles y termina en 3300000. Efecto final individual 4.8379474006473e+993398; máximo 1e1000000. Rechazo de compra posterior al cap. |
| I44 | Excepción de update propagada: saldo 90, contador 1, objetivo 200 ya comprometidos; sin flush. |
| I45 | buyMax dentro de cada tramo, conteo, débito, saldo, bump, actualización y flush. |

### Hallazgos adversariales

1. **Asimetría heredada en el límite.** Con idéntico estado inicial n=3299998 y saldo 1e6000001, la individual se detiene en n=3299999 (coste siguiente 1e6000000, saldo 9.9999999999e+6000000). buyMax llega a n=3300000 (coste siguiente 1e6000010, saldo 8.9999999999e+6000000). Se ejecuta un lote de dos con la guarda al inicio; el cálculo de asequibilidad con clamp y Decimal admite ese lote. No se afirma que la diferencia sea intencional ni se corrige aquí. La transición y ambos resultados son parte del contrato observado para 6C.3. Cualquier corrección funcional requiere decisión separada.
2. **Redondeo preexistente.** Débito del lote bajo en cruce: 9.999999999999998e+2999998 en vez del valor ideal 1e2999999. El contraste con suma matemática independiente admite error relativo 1e-12 en esos extremos, pero la comparación con esta línea base futura será exacta (cadena Decimal, estado, orden y receptor), sin tolerancia adicional.
3. **Cap de coste y efecto no son el mismo.** El coste se bloquea en n=3299999, la configuración del efecto alcanza 1e1000000 si n>=3300000; Effarig tiene un cap condicional en datos. No se activó ese contexto específico en el fixture y no se certifica aquí su comportamiento. Si se amplía la intervención, debe caracterizarse en su propio contexto antes de afirmar cobertura completa.

### Orden obligatorio para 6C.3

Guarda → bump opcional (si no TS181; receptor y argumento) → débito geométrico → incremento de contador → solicitud visual síncrona → flush existente. En rechazo no hay solicitud, y dos lotes requieren dos solicitudes pero un flush. Si update lanza, el estado anterior ya está comprometido y la excepción se propaga. No convertir en evento asíncrono, no cambiar buyMax a if/else, no deduplicar solicitudes ni alterar el límite, la precisión o la autoridad matemática. Usar EventPresentation.requestUpdate existente si conserva exactamente los efectos y resolución viva. Contrastar los seis snapshots completos, no solo resultados PASS.

## KPIs ejecutados

- 51 casos aislados propios U01 (48 combinaciones de guardas/regímenes/TS181, 3 adicionales), 0 fallos.
- 311 producción, 650 monetarias, 12 eventos/economía; 0 fallos.
- 115 contratos, 115 pasan.
- 45 integraciones en navegador, 45 pasan (39 históricas, 6 nuevas), 0 errores de página. Seis snapshots de producción coinciden exactamente con 6B.
- 0 cambios de ejecución, 0 dependencias desacopladas; sigue habiendo 24 referencias directas GameUI pendientes de 6C.1. Sin nueva medición global de frontera, por no alterar ejecución.
- Primera ejecución: 39 anteriores pasan, seis nuevas fallan por conversión implícita al construir diagnóstico. Segunda: cuatro nuevas pasan, dos fallan por redondeo de referencia y traza acumulada. Tercera: completa. No se ocultaron los intentos; se corrigieron únicamente herramientas de prueba.
- Diagnóstico con recursos aislados; no es certificación de arranque frío ni de todos los contextos posibles. No se expone una partida real ni se ejecutan servicios comerciales.

**Siguiente:** 6C.3, desacoplamiento de la única llamada U01 y contraste exacto de línea base, con extensión específica de Effarig si se requiere cerrar esa cobertura. No intervenir las otras 23 referencias, no iniciar P1.2.
