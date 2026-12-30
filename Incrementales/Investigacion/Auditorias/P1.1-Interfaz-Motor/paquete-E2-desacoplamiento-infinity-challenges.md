# P1.1n — Paquete E2: N07 (Infinity Challenges)

**Dictamen: certificado.** Base E1: `d39bcddfbe938c4796b546972dfe84fe6ab7fe5f`. Candidato probado: `7382052294fe05f57b13fc3ebfaddcc82d7cfa03`. [CI](https://github.com/JJCO2000/videojuegos/actions/runs/52839107406).

## Contrato y alcance

Una llamada directa a GameUI.notify.infinity pasó a VisualNotificationPresentation.infinity. El puerto existente y su adaptador incorporan una única operación, sin nuevo intermediario. El adaptador preserva receptor y argumentos; el puerto conserva el retorno y las excepciones de forma síncrona. La condición, los requisitos de desbloqueo, la autoridad de economía y el orden de actualización quedan como antes. El proveedor visual y las reglas monetarias no se modificaron. La línea base E1 permanece intacta.

## Evidencia

- 115/115 casos aislados e igualdad exacta de las cuatro instantáneas E1 de navegador (25 acciones).
- 129/129 contratos; 81/81 escenarios integrales; 48 instantáneas exactas acumuladas; cero errores de ejecución registrados.
- Tres archivos de ejecución reconstruibles exactamente al revertir E2; manifiestos y runner restaurados. Las pruebas nuevas comprueban el contrato de la operación y la reversión.
- Primer intento: EVENT-01 falló por doble reversión en una prueba histórica. Se restauró el contrato original para reutilizar la cadena existente de reversión; no cambió el código de ejecución en la corrección. Segundo intento completo aprobado.
- Referencias crudas GameUI en sistemas/motor: 22 → 21; en progresión: 4 → 3. No confundir estos conteos con las 20 referencias agrupadas.

Las instantáneas y los detalles de E1 se reutilizan como oráculo, sin duplicarlas; los marcadores exactos, hashes y límites se registran en `evidencia-paquete-E2-N07-certificacion.json`.

## Límites

La evidencia es finita; la regresión histórica offline pasa pero no hay caso offline específico de N07. El contraste aislado usa exponentes numéricos; el navegador utiliza Decimal real. No se afirma equivalencia universal ni certificación final de P1.1n.

## Continuidad

17 de 20 referencias agrupadas cerradas (85%). Pendientes N17 y N18 (Singularity, paquete F1 línea base conjunta) y N20 (Pelle Strikes, paquete G). En F1 proteger conteo agregado y estado lastNotified, cargas de partida, cero/uno/múltiples hitos, orden de eventos y fallos. No se inicia F1 en E2.
