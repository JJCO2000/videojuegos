# P1.1n — Paquete B1/B2: línea base conjunta de logros y mejoras

## Dictamen
CERTIFICADA dentro de los escenarios focales. Ningún cambio en código de ejecución, reglas, configuración del juego, partidas originales ni servicios externos. CI: [ejecución 52826745371](https://github.com/JJCO2000/videojuegos/actions/runs/52826745371), job 163525934417, commit de prueba `bf145ab184509e323354d8965a361f003e7b11e7`, base certificada `3860f729e745b708a412ef8b07ba46a5518ee134`. Restauración exacta del runner y diff de Laboratorio vacío. Los archivos de prueba son exclusivamente de investigación; el workflow temporal se retira antes de integrar.

## Alcance, autoridad y orden síncrono
| Referencia | Autoridad actual | Orden observado |
|---|---|---|
| N03 | AchievementState.unlock(auto) | Bit de logro → efectos especiales, si aplican → aviso reality → tiempo speedrun, si aplica → invalidar poder → evento ACHIEVEMENT_UNLOCKED |
| N04 | AchievementState.unlock() | Bit → efectos especiales → aviso success → activación Steam (doble aislado) → tiempo speedrun, si aplica → invalidar poder → evento |
| N05 | SecretAchievementState.unlock() | Bit secreto → aviso success → evento; sin llamada Steam ni invalidación directa de poder |
| N06 | ImaginaryUpgradeState.tryUnlock() | Puerta IM + disponibilidad + requisito → bit de disponibilidad → aviso reality → liberar bloqueo |
| N08 | RealityUpgradeState.tryUnlock() | Reality alcanzada o estudio Reality comprado + disponibilidad + requisito → bit → aviso reality → liberar bloqueo |

Se preservan los bits vecinos, el registro de tiempos (redondeo hacia abajo y conservación de valor no nulo/no cero según la condición existente), los efectos de IDs 85/93 (autobuyer), 55 (modal solamente pre-Reality), 148/166 (caché de glifos), y el contador de arrastre de árbol de perks en logros secretos. No se crean nuevas reglas ni catálogos. La sonda del navegador reutiliza los IDs 152/157 ya examinados en glifos, con estado desechable: no reaudita sus requisitos de glifos.

Desbloquear no es comprar: bits de compra y divisas RM/IM permanece iguales en I67/I68; ningún evento REALITY_UPGRADE_BOUGHT. La condición, cálculo, coste y compra propiamente dichos no son refactorizados ni certificados nuevamente en este corte.

## Evidencia reproducible
- 38/38 casos aislados (se ejecuta la clase existente extraída sin reescribir su cuerpo; dependencias como dobles explícitos).
- I64–I68: 5/5 escenarios Playwright, 25 acciones; DOM real, clase de notificación, argumentos, temporizadores solicitados [500,2000] ms; bits, divisas y bloqueo; excepción síncrona y repetición. Sin errores del navegador; 10 solicitudes externas y 5 multimedia bloqueadas por el entorno aislado. El modal 55 se intercepta (no se valida renderizado); el tiempo se controla (no se mide reloj de pared); Steam real no se invoca como servicio externo. Para N06/N08 el navegador controla las dependencias de etapa y requisito; los predicados completos del catálogo no se reauditan. La sonda aislada cubre adicionalmente la vía de estudio Reality, error del requisito, errores de Steam/caché/evento y arrastre de perks.
- El fallo inyectado de una notificación deja el bit ya grabado; para N06/N08 el bloqueo queda activo y la repetición retorna sin liberarlo. Es comportamiento preexistente, no recomendación de diseño ni nueva funcionalidad; cambiarlo queda fuera del desacoplamiento de equivalencia.
- Evidencia exacta de estados seleccionados, trazas y DOM: `evidencia-paquete-B-N03-N06-N08-linea-base.json`. Las 38 pruebas aisladas registran el conjunto completo del estado sintético de su fixture; el navegador registra campos seleccionados, no el guardado global completo. No se afirma cobertura universal.
- Se reutiliza la certificación A2 (122 contratos, 63 integraciones y 30 instantáneas exactas históricas); no se repite porque el runtime es idéntico. Las pruebas focales B no se contabilizan como nuevas pruebas integradas permanentes todavía.

## Criterios para B3 (pendiente)
Reutilizar el puerto síncrono de notificaciones existente, sin duplicar decisión, sin mover condiciones ni escrituras, conservando orden, tipos y argumentos, identidad de excepción, efectos especiales, tiempos y DOM en los casos probados. Contrastar cada evidencia focal de modo exacto y ejecutar la certificación acumulada, incluyendo offline. No cambiar compras/servicios externos. Las cinco referencias siguen presentes; 17 directas de progresión todavía pendientes del desacoplamiento. Tras B3 certificado se esperan 12, sujeto al escaneo real. No iniciar otro paquete antes de B3.
