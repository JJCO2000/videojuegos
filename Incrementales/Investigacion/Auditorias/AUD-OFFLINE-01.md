# AUD-OFFLINE-01 — Verificación preliminar de funcionamiento sin internet
Fecha local: 2026-12-27. Fuente: Arquitectura-Objetivo, base 8984e29308726f219df47824abfe3bd753a00ce0.
Alcance: revisión de fuentes JS/Vue/HTML y evidencia P0.3, no se modifica código ni instantáneas originales.

## Evidencia
P0.3 (run 52196322072): 5/5 escenarios reales y 16/16 contratos, servidor localhost, rutas externas y multimedia bloqueadas, datos sintéticos, sin errores de página. Se verificaron compra con moneda interna, producción, guardado local, recarga, slots/respaldo, migración sintética 24→25, simulación offline y prestigio. Esto no equivale a instalar dependencias desde cero sin internet, iniciar una aplicación empaquetada en modo avión, probar todos los estados ni garantizar que las funciones auxiliares sean offline.

## Inventario inicial de red (búsqueda literal; no exhaustivo)
En fuentes JS/Vue/HTML de src, excluyendo pruebas: 4 archivos con fetch(, 1 con XMLHttpRequest, 22 con URLs HTTP(S), 4 con localStorage., sin coincidencia literal de serviceWorker, indexedDB o navigator.onLine. Una URL puede ser documentación/enlace en lugar de dependencia de ejecución; los patrones no cubren llamadas indirectas, bibliotecas ni rutas dinámicas.
- Motor/intervalos: fetch(version.txt) para comprobar versiones; retorna antes en entorno local.
- Adaptador de plataforma: commit-watcher para actualizaciones y PlayFab/Steam para servicios externos.
- Servicios: cloud-saving.js usa Firebase, condicionado a configuración; payments.js y shop.js contienen llamadas a backend de compras reales.
- Interfaz pública: index.html enlaza Google Fonts; fungame/depression.html contiene importaciones CDN; about.html incluye enlaces/recursos externos. No se descargaron activos.
- Persistencia: GameStorage, localStorage y serializer, comprobados por P0.3 en localhost. El build usa dependencias npm; instalación reproducible en CI con internet verificada, instalación offline sin caché no verificada.

## Requisito propuesto para el laboratorio futuro
Offline-first para el núcleo: matriz de auditoría por archivo/módulo y responsabilidad; enumerar dependencias directas e indirectas; garantizar recursos locales autorizados y excluir o desacoplar servicios opcionales de red. Un paquete autocontenido debe arrancar sin conectividad de internet, sin CDN ni secretos, guardar/restaurar el progreso y tolerar red intermitente sin bloquear el núcleo. Pruebas: inicio en frío, compra/producción, guardado/recarga, restauración, tiempos offline, fallos de servicios y regresión después de cambios. Las funciones de nube, compras con dinero real, enlaces externos y actualizaciones no pueden funcionar realmente sin acceso a sus servicios; deben estar deshabilitadas o degradarse explícitamente.
No se ha certificado el paquete autocontenido ni el 100% de los módulos. Auditoría archivo por archivo y decisión de distribución permanecen pendientes; preservamos el resultado P0.3 bajo su alcance. No se cambia el plan maestro sin acordar el criterio de cierre offline.

## Aclaración de alcance del 2026-12-27
El usuario pide conservar intactas las funciones que requieren conexión y mantener el comportamiento offline existente; no se autoriza deshabilitar, desacoplar ni modificar servicios de red por este criterio. La certificación de un paquete offline autocontenido no se confunde con la preservación del núcleo. P1.1 verifica otra vez I04 bajo bloqueo de red externa y mantiene los servicios, la persistencia y la simulación offline. Ver P1.1-Informe-SSOT.md, CI 52198209008. No se cambia la estrategia de distribución.
