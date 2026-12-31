# P1.1n — F2: desacoplamiento síncrono N17 y N18 (Singularity)

**Dictamen: certificado.** F1 `b02f26ca4d080afd66966112d261af64274c18a7`; candidato `46fc2763af94203d0788dbf295ca976bb01ea0cc`; [CI](https://github.com/JJCO2000/videojuegos/actions/runs/52872850692).

Dos llamadas al mismo oyente SINGULARITY_RESET_AFTER pasan de GameUI.notify.blackHole a VisualNotificationPresentation.blackHole. Únicamente se añade esta operación al puerto y al adaptador existentes. El proveedor visual, catálogo, umbrales, moneda, guardas, agrupación, formato, duración y ambos marcadores siguen intactos. El registro de notificación se actualiza después de entregarla, igual que antes; una excepción se propaga síncronamente y permite el reintento sin adelantar el marcador.

## Evidencia

24/24 casos aislados exactamente iguales a F1, 5/5 instantáneas navegador de F1 (27 acciones) exactamente iguales. 131/131 contratos, 86/86 escenarios integrales, 53 instantáneas acumuladas exactas, cero errores registrados. Pruebas inversas verifican los hashes de los tres archivos de ejecución anteriores; el inversor F2 se encadena una vez antes del de E2 y no se debilitan los contratos históricos. La línea base F1 se mantiene sin cambios: se referencia su evidencia en lugar de duplicar instantáneas idénticas.

## Alcance y límites

Referencias crudas a GameUI en sistemas/motor 21 → 19, y en progresión 3 → 1. La prueba offline histórica y la recarga real pasaron; la condensación automática con la bandera showBlackHoles=false también. No se realizó una simulación offline de tiempo transcurrido específica de Singularity. La evidencia es finita y no certifica universalmente el juego.

## Continuidad

19 de 20 referencias agrupadas (95%) cerradas. Única restante de este conjunto: N20, Pelle Strikes. G1: construir línea base antes de modificar, identificando requisitos y guardas, estado, idempotencia, orden de notificación/eventos, fallos y reintentos. G2: reutilizar puerto y operación strike si la evidencia lo autoriza. Después revisar alcance completo y certificar P1.1n; las 19 referencias crudas restantes no son las 19 referencias agrupadas cerradas. No iniciar G1 en F2.
