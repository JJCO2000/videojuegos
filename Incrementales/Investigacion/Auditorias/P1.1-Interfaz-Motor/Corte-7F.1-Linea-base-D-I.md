# P1.1n — Corte 7F.1: línea base D/I

Base inmutable: 7a48b9d490fc20adf51ab5568a7168274f901782 (7E.2 certificado).
Inventario de 7A: D = 17 referencias, I = 9, 14 identificadores de grupo, 8 consumidores. Los identificadores conservan las líneas históricas; se verifica la línea actual y el blob de cada archivo en el mapa.

## Alcance
* D: tick de simulación, compras AD1/AD2, Tickspeed simple/máximo, DimBoost, galaxia simple/máxima y cambio de modo Automator. Estado persistente y espejo UI, guardas y orden.
* I: cuatro usos de timestamp EC y cinco referencias de Reality (estado de modal, Shift, elección, inventario y mensaje Teresa). No se toca G119-J.
* Se preservan G101:116 y el incremento adicional emoji como intervenciones independientes.

## Evidencia inicial
36 casos aislados de fuente actual, 26/26 referencias con 55 accesos instrumentados en memoria. No son una prueba de todos los estados; se controlan dependencias de economía, reloj, modal y reset. Los escenarios focales reales se ejecutan en Chromium desechable con partidas sintéticas. Los 138 escenarios/146 contratos certificados de 7E.2 se reutilizan por identidad exacta del laboratorio; no se repiten en una rama que sólo añade evidencia de auditoría.

Estado: **línea base en validación**, no se autoriza 7F.2 hasta verificar resultados integrales y documentar limitaciones. No se modifican consumidores, no se fusiona main.
