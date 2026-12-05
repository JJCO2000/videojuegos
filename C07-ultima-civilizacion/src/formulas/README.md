# XLI — Fórmulas por dominio
Una fuente editable por parámetro o fórmula; el registro `datos/formulas.js` declara el archivo propietario y símbolos, no duplica números. `datos/registro.js` exporta `formulaDomains` y los vínculos existentes. JavaScript sin gráficos; `sistemas/` aplica efectos al estado; Worker ejecuta el motor; renderer solo proyecta. `build.py` concatena módulos en el orden explícito para las pruebas y distribución: los archivos todavía no son módulos ES independientes con import/export. No editar dist ni motor generado.

| Cambio buscado | Fuente |
|---|---|
| Precios, costo de terreno, tiempo de obra, reparación y auxilio | `formulas/costos.js` |
| Participación laboral, demanda y prioridad de sectores | `formulas/trabajadores.js` |
| Nacimientos, mortalidad base y estrés demográfico | `formulas/poblacion.js` |
| Lagos, inundación, agua potable | `formulas/ambiente.js` |
| Calendario climático legacy | `formulas/clima.js` |
| Transporte de contaminación y residuos | `formulas/contaminacion.js` |
| Efecto de estrés, conflicto e inundación en producción | `formulas/produccion.js` |
| Extracción y parámetros de mineral | `formulas/materiales.js` |
| Demanda y puntuación comercial | `formulas/comercio.js` |
| Desgaste de infraestructura | `formulas/infraestructura.js` |
| Descontento y auxilio | `formulas/sociedad.js` |
| Progreso científico | `formulas/ciencia.js` |
| Tasas de eventos, rareza, expansión | `probabilidades/catalogo.js` |
| Riesgo de viaje, perfiles de mortalidad | `probabilidades/migracion.js` |

Pendientes de extracción integral: fórmula de producción de cada sector, asignación individual, balances de intercambio, generación geográfica, condiciones de expansión, demografía y migración completas, avance de obras. Se localizan por `datos/registro.js` → `systems`; catálogos de biomas, capacidades y tecnologías conservan sus propietarios (`ambientes/catalogo.js`, `datos/entidades.js`, `datos/reglas.js`). Los cálculos de producción material/económica todavía usan algunas funciones lectoras de sistemas; no afirmar aislamiento completo ni migración ESM. Costos de ciencia en puntos por tecnología son datos de tecnología, no fondos; la fachada `RULES` conserva su API y referencia los valores canónicos.

Pruebas: `npm run build && node pruebas/formulas.cjs`; regresión `node pruebas/regresion_auditoria.cjs <motor generado del commit 02e2bf83>`. Laboratorios XXXIX/XL validan hashes del core histórico: reproducirlos en su commit, no cambiar sus manifiestos ni presentar sus parámetros como reglas activas. No se alteró balance ni se activó Phaser/Capacitor.

## XLII — Extensión de la separación
El índice ahora contiene 16 dominios y 64 símbolos. `produccion.js` posee las fórmulas de producción/ingresos/emisión/remoción; `trabajadores.js` el reparto individual y cobertura dañada; `poblacion.js` flujos enteros con arrastre; `geografia.js` altura, relieve y lluvia inicial; `expansion.js` demanda determinista; `probabilidades/catalogo.js` probabilidad efectiva de expansión; `comercio.js` excedentes, transferencia e ingreso; `materiales.js` consumo y rendimiento. Los sistemas conservan validación, secuencia, mutación y contabilidad. No se declara separación completa de balances, algoritmos de red, reglas de elegibilidad ni conversión a ES modules.

## XLIII — Límites y redes
`redes.js`: Dijkstra/recorrido de ruta sin mutación del estado; cache en `sistemas/economia.js`. `expansion.js`: condiciones y demanda, recibe resultado del validador. `costos.js`: ritmo actual de obra (un ciclo por tick), no activa trabajo o consumo progresivo. `ambiente.js`, `contaminacion.js`, `materiales.js`: agregaciones de balances. `poblacion.js`: población total y necesidad; `comercio.js`: valoración y mercado. `probabilidades/migracion.js`: redondeo de fallecidos con sorteo suministrado. Sin cambio de balance. No convertir cada operación elemental en módulo ni migrar a ES modules sin prueba específica.

XLVII: `dificultad.js` es fuente única de multiplicadores deterministas de balance; `datos/mantenimiento.js` identifica consecuencias y referencias visuales. No mezclar perfiles históricos de mortalidad con los nuevos.

## LII — Dificultad
`dificultad.js` contiene exclusivamente `wear` y `scarcity` por ID, y las dos funciones de multiplicación existentes. Los nombres y etiquetas se derivan en `datos/registro.js`; no son parámetros físicos. `reference` es control de laboratorio, no una dificultad adicional en la interfaz. El registro visual de mantenimiento es independiente: el Worker lo activa para asentamientos; las simulaciones lo omiten por defecto. Las reglas comunes de ciencia, reparación y expansión no dependen del ID de dificultad. La calibración LI sigue como evidencia experimental; no se activa una campaña de mantenimiento sin su autorización explícita.

## LXXIV — Control de propiedad y contratos
Las probabilidades integradas de guerra, escisión y Mutación se localizan en `probabilidades/catalogo.js`; `formulas/civilizaciones.js` contiene factor de orientación y reparto de fondos; catálogo de orientación en `datos/orientaciones.js`; cotización exterior en `formulas/comercio.js`. `datos/contratos_formulas.js` registra firma y unidades de símbolos indexados. Dependencias aún a nivel de dominio; no afirmar grafo individual exhaustivo. El build y pruebas verifican propietario único. Sin cambiar valores o representación.
