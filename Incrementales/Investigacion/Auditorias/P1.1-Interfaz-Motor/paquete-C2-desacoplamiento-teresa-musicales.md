# P1.1n — Paquete C2: desacoplamiento síncrono de Teresa (N21, N22, N23)

**Dictamen:** equivalencia certificada bajo los escenarios ejecutados. Paquetes A, B y C cerrados en el ámbito de las referencias agrupadas.

## Alcance
- Base C1: `ef1436b41c17c32b3cac524137367f974929a8fc`; candidato probado: `cd08fd973300eee816100d720329c6669608f855`.
- Archivo único de ejecución: `src/sistemas/progresion/niveles/core/celestials/teresa.js`.
- N21: GameUI.notify.error → VisualNotificationPresentation.error (inventario/reembolso).
- N22 y N23: GameUI.notify.success → VisualNotificationPresentation.success (creación de glifo musical individual/múltiple).
- Un import, tres sustituciones; no se amplía el puerto ni se crean intermediarios adicionales. No cambios de reglas, textos, costes, divisas, inventario, generación de glifos, orden de ejecución, simulación offline ni datos de configuración. El motor sigue decidiendo el resultado; la presentación lo muestra.
- Reutilización del oráculo C1 sin cambiar la línea base; el contraste aislado cambia únicamente la aserción de ruta en memoria. Las pruebas históricas conservan sus hashes mediante una inversión exacta del cambio y la lista de consumidores autorizados incorpora Teresa.

## Evidencia
- GitHub Actions [run 52832986091](https://github.com/JJCO2000/videojuegos/actions/runs/52832986091), job 163547137263, resultado success.
- 54/54 casos aislados idénticos a C1; cuatro escenarios de navegador I69–I72, 18 acciones, igualdad exacta (incluye estado serializado, trazas, retorno, excepciones, notificaciones, temporizadores y aleatoriedad).
- 125/125 contratos, 72/72 escenarios integrales, 39 instantáneas históricas y actuales iguales; cero fallos observados. Restauración exacta del runner, archivos de dependencias intactos.
- Comprobación de alcance byte a byte: la versión candidata equivale al original más un import y las tres sustituciones; la inversión recupera el blob C1 de Teresa.
- Referencias léxicas GameUI en motor+sistemas 30→27; progresión 12→9. No se afirma que las referencias globales de ensamblaje o uso legítimo sean todas indebidas.
- Evidencia primaria: `evidencia-paquete-C2-N21-N23-certificacion.json`. La certificación se limita al conjunto observado, no demuestra ausencia de todos los defectos; se conserva incluso el comportamiento preexistente en rutas de error y reembolso, sin corregirlo aquí.

## Siguiente paso
11/20 referencias agrupadas cerradas (55%); 9 pendientes. Construir la línea base conjunta del paquete D1/D2 (V N12–N14 y Nameless N15–N16) respetando sus dos subfamilias y sin cambiar ejecución antes de certificar la base.
