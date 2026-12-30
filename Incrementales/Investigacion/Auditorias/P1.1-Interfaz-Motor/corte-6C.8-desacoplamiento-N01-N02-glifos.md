# P1.1n — Corte 6C.8: desacoplamiento síncrono N01 y N02 (glifos)

**Dictamen:** certificado para la línea base 6C.7 y regresiones ensayadas. Base `ad5ee2bdad78d587433eb6b75c66560711744e62`; candidato `57fe1fae8642318479ea911174f2a3950c0fdb33`; [CI exitoso](https://github.com/JJCO2000/videojuegos/actions/runs/52792327216/job/163408489354). [Dictamen verificable en JSON](evidencia-corte-6C-N01-N02-certificacion.json), [instantáneas congeladas](evidencia-corte-6C-N01-N02-linea-base.json). No duplicamos las instantáneas certificadas: el CI demuestra igualdad exacta y conserva el log.

## Intervención y autoridad

- Único archivo de ejecución: `src/sistemas/produccion/multiplicadores/core/glyphs/glyph-core.js`. Un import de `VisualNotificationPresentation` y dos sustituciones de `GameUI.notify.error` por `VisualNotificationPresentation.error`. La reversión de estas tres operaciones reconstruye byte a byte el blob anterior. No se añade ninguna función ni regla del juego.
- Puerto y adaptador existentes intactos; delegación síncrona al receptor vivo GameUI.notify.error(...args), sin duplicar textos, reglas, cola, temporizadores ni estado. La autoridad de generación, inventario, límite y logros permanece en el motor. Rama modal intacta.
- Se mantienen categoría error en N02, orden de GLYPHS_CHANGED, logros 152 (100 glifos) y 157 (cuatro efectos generados), aviso de logro anterior a N02, y falta de rollback ante excepción posterior al alta. Se preservan IDs, slots protegidos, fuerza, récord, semillas y ausencia de consumo de RNG en los casos ensayados.
- El primer CI pasó alcance y 560 pruebas, pero dos contratos históricos rechazaron la nueva importación y el blob actualizado. Se reconciliaron estrictamente EVENT-01 (reconstruye exactamente los blobs originales tras revertir solo import/2 llamadas) y P0.1 (autoriza exactamente un destino del puerto para glyph-core). No se deshabilitaron pruebas ni se cambiaron los valores esperados de la línea base. El segundo candidato pasó íntegro. La sonda de navegador y el JSON de línea base no se modificaron; la sonda aislada ahora ejecuta el puerto y adaptador reales en VM.

## Validación

| Indicador | Antes | Después |
|---|---:|---:|
| Casos aislados N01/N02 | 560 | 560 |
| Excepciones aisladas incluidas | 196 | 196 |
| Contratos | 122 | 122 |
| Integraciones navegador | 58 | 58 |
| Instantáneas glifos exactas | 4 | 4 |
| Instantáneas históricas exactas | 21 | 21 |
| Errores de página | 0 | 0 |
| GameUI pendientes | 22 | 20 |

23 acciones en I55–I58. Igualdad estructural y JSON serializado exacta de las cuatro instantáneas nuevas; se repiten los seis casos producción, seis U01, cinco visuales y cuatro N19. Estado serializado completo comprobado dentro de cada escenario según la sonda original; inventarios masivos se exportan compactos (no confundir huella FNV1a con prueba criptográfica de igualdad). El runner temporal fue restaurado y el workflow retirado. La línea base no se vuelve a crear.

## Alcance y siguiente

No se modificó el juego original, ni la simulación offline, fórmulas, monetización, guardado, configuración, lógica de logros ni servicios. No se certifican partidas reales, overlay modal (entrada interceptada), Steam real, offline exhaustivo ni estados no ensayados. Las 20 referencias restantes son de progresión; N01/N02 eran las dos de producción del inventario 6C.1. Conteo conciliado contra el inventario histórico (menos U01, N19, N01 y N02), no un nuevo grafo global.

**Siguiente paso: agrupar las 20 referencias restantes por familia funcional, dependencias y riesgo**, reutilizando las evidencias ya certificadas. No iniciar otro desacoplamiento en este corte.
