# P1.1n — Paquete K2: certificación del desacoplamiento síncrono Automator

## Dictamen

APROBADO en los escenarios certificados. Candidato `d6ccb28f187234dc9117c67400cb55cbd1000586`; línea base K1 `5770630821c35b556a7e8fba22e37aea94b244cc` (evidencia blob `644f6c409b3c2d51cb3d46449f5352afd8fdd95b`). [GitHub Actions 52885055942](https://github.com/JJCO2000/videojuegos/actions/runs/52885055942/job/163722986037) concluido con éxito. El flujo temporal está preservado en el commit candidato y se retira después de la ejecución, sin cambios posteriores al código certificado.

## Alcance

- R16: importación de script, notificación `automator()` mediante el puerto existente.
- R17: detención por no-ops consecutivos, reutiliza `error()`.
- R18: comando NOTIFY, reutiliza la nueva operación `automator()` del mismo puerto.
- Cuatro archivos de ejecución: backend, comandos, puerto y adaptador. Dos imports, tres sustituciones de llamadas, una operación agregada al puerto existente, una delegación en adaptador. Comparación byte a byte de cada transformación permitida; inversión exacta de los cuatro blobs previos.
- No se crean intermediarios, colas, fórmulas, estado ni catálogos. El motor conserva la autoridad del script, requisitos, registro y orden. El adaptador delega argumentos, receptor, retorno y excepciones sin capturarlos ni diferirlos.
- El código de ejecución de los paquetes anteriores, el original preservado, los manifiestos y la línea base K1 permanecen intactos. Los contratos históricos son conservados con inversión exacta de K2; se añaden dos contratos.

## Certificación

| Indicador | Resultado |
|---|---:|
| Casos aislados exactos (importación 54, step 40, NOTIFY 60) | 154/154 |
| Escenarios navegador I95–I98 / casos | 4/4; 29/29 |
| Contratos históricos y nuevos | 137/137 |
| Escenarios integración acumulados | 98/98 |
| Capturas exactas acumuladas | 65 |
| Errores registrados de runtime / fallos de contrato | 0 / 0 |
| Referencias directas GameUI en motor y sistemas | 15 → 12 |
| Referencias indebidas pendientes | 7 → 4 |
| Protegidas / legítima | 7 / 1 |
| Fuentes del grafo / referencias de módulo | 743 / 1613 |
| Cruces explícitos / candidatos implícitos | 226 / 6015 |

Se contrastan las 154 observaciones y las cuatro integraciones K1 con igualdad estructural y serialización idéntica. El contrato verifica que la operación usa el receptor vivo de GameUI.notify, conserva argumentos y retorno, propagación síncrona de errores y registro único; no se sustituyen reglas de negocio por simulaciones en el motor. Regresión acumulada ejecutada de nuevo. Escaneo y restauración del runner aprobados. El inventario de candidatos globales no se convierte automáticamente en deuda confirmada.

## Riesgos heredados y límites

El script se crea antes de notificar; una excepción de presentación conserva ese efecto parcial. La detención por el límite de pasos/no-ops conserva la distinción entre instrucción pendiente y fin exacto, y su orden de notificación, log y stop. NOTIFY guarda el log después de notificar; una excepción y reintento pueden repetir presentación. No se corrigen estos comportamientos en K2. Las pruebas usan scripts/partidas sintéticos; el arnés aislado tiene dobles de dependencias, el navegador ejecuta compilador real con scripts de texto y build diagnóstico, medios/red externa bloqueados. No certifica editor de bloques ni todos los comandos, partidas, rutas offline o arranques posibles.

## Próximo paso

K2 cerrado. Paquete I1: preparar conjuntamente la línea base de las cuatro referencias pendientes R02–R05 de simulación, respetando las siete protegidas y una legítima. No iniciar implementación hasta contar con línea base certificada. Ver evidencia estructurada adjunta.
