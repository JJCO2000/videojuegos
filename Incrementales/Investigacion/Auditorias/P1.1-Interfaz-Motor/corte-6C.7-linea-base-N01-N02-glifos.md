# P1.1n — Corte 6C.7: línea base específica de N01 y N02 (glifos)

**Dictamen:** línea base certificada para las rutas ensayadas. No se desacopló código de ejecución. Base `e1e12b7a38815b1161ee76245ea86e1cbee5b44a`; candidato `c7496eabc159e97bd18dbae3b58bd41f6c49f21d`; [CI exitoso](https://github.com/JJCO2000/videojuegos/actions/runs/52789570018/job/163398975678). [Evidencia congelada](evidencia-corte-6C-N01-N02-linea-base.json).

## Autoridad y comportamiento
- `src/sistemas/produccion/multiplicadores/core/glyphs/glyph-core.js`, método `Glyphs.giveCursedGlyph`, blob original `ade0d05e76580eb17c73e40c01b6945508d2a937`. N01 y N02 se conservan como llamadas directas a GameUI.notify.error. La guarda de espacio libre no protegido tiene precedencia sobre el conteo de glifos activos más inventario; si es cero se llama a Modal.message.show con closeEvent GLYPHS_CHANGED, sin crear ni avisar por N01/N02.
- Con espacio y conteo >=5, N01 produce un aviso error con format(5) y no cambia inventario. Con espacio y conteo <5, N02 crea primero el glifo, emite GLYPHS_CHANGED al completar el alta y después muestra el aviso error, incluso siendo éxito. No corregir esa categoría en este corte.
- Generador real determinista: tipo cursed, fuerza 3.5, nivel y rawLevel 6666, effects 15; ID máximo de activos e inventario más uno, primer espacio no protegido libre. Registro histórico de fuerza solo aumenta; bandera unseen actualizada; glyphs activos no se alteran. Cuatro semillas y Math.random permanecen sin consumo en los casos ensayados. El puerto futuro no debe poseer reglas ni estado de glifos.
- Efectos funcionales descubiertos de GLYPHS_CHANGED: logro 157 (cuatro efectos generados) y logro 152 (100 glifos en inventario). Fuente: `src/datos/dominios/progresion/core/secret-formula/achievements/normal-achievements.js` y `src/sistemas/progresion/desbloqueos/core/achievements/normal-achievement.js`. Se modifica solo el bit esperado cuando corresponde; aviso success y ACHIEVEMENT_UNLOCKED preceden a N02. Los estados ya desbloqueados y los desbloqueos nuevos se prueban por separado. Un fallo del proveedor N02 posterior al alta no revierte el glifo ni el logro ya concedido; un fallo previo del generador o alta no genera el aviso N02. No se altera el código de logros ni la integración Steam.

## Evidencia
560 casos aislados (140 modal, 210 límite, 210 creación; 196 excepciones incluidas) y 23 acciones en cuatro integraciones I55–I58. En navegador real, el estado serializado completo se compara exactamente con el estado esperado independiente, incluyendo IDs, inventario, récord de fuerza y bits permitidos; ninguna escritura no esperada. Se conservan mensajes, receptor, argumentos, orden, retorno undefined, identidad de excepción, clases DOM y temporizadores del proveedor (500/2000 ms, retirada 2500 ms). Los inventarios masivos se comparan completos en memoria; la instantánea exportada los resume con conteo, FNV1a, primer y último elemento; no afirmar igualdad criptográfica de dicha huella.

| KPI | Antes | Después |
|---|---:|---:|
| Contratos | 122 | 122 |
| Integraciones reales | 54 | 58 |
| Instantáneas anteriores exactas | 21 | 21 |
| Nuevas instantáneas | 0 | 4 |
| Aisladas N01/N02 | 0 | 560 |
| Errores de página | 0 | 0 |
| GameUI pendientes | 22 | 22 |
| Cambios de ejecución | 0 | 0 |

Regresión acumulada: 177 N19, 79 visuales, 51 U01, 311 producción, 650 monetarias, 12 eventos/economía. 6 producción + 6 U01 + 5 visuales + 4 N19 exactas. Las primeras tres ejecuciones sirvieron para corregir instrumentación del temporizador y explicitar logros legítimos del evento; ninguna modificó el juego ni se certificó prematuramente. La cuarta pasó íntegra. El runner desechable quedó restaurado byte a byte. El workflow temporal se retiró.

## Alcance y decisión
Fixture sintética y navegador aislado; el modal se intercepta en su entrada para caracterizar argumentos, no se prueba su overlay efectivo. No se certifican ingresos legítimos a cada estado sintético, arranque frío, simulación offline, partidas reales, Steam real ni servicios externos. Ningún cambio en Laboratorio, juego original, configuración, guardado, economía, reglas, monetización, proveedor, puerto o adaptadores. No repetir auditorías previas: 22 referencias restantes (20 progresión, 2 producción), métricas del grafo sin cambios por identidad de archivos de ejecución.

**Siguiente corte 6C.8:** sustituir exclusivamente las dos llamadas N01/N02 por el puerto síncrono existente VisualNotificationPresentation.error; actualizar la sonda aislada para probar también ruta adaptador real. Contrastar las cuatro instantáneas nuevas y las 21 históricas exactamente, mantener código de logros y modal sin cambios y volver a verificar los 122 contratos, 58 integraciones y cero cambios de autoridad matemática. No iniciar otro paquete hasta certificar el candidato.
