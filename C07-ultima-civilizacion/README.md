# Última civilización — C07+08
Laboratorio de estrategia y simulación. La propuesta: descubrir en qué puede convertirse una civilización, especializarla y afrontar consecuencias visibles. Estado: base V0.12 con refactor XXV y catálogos XXVII; no versión comercial.

## Ejecutar
Requiere Python 3 y Node 22+. `npm run build` genera `dist/index.html`, `dist/worker.js`, `dist/ui.js`, `dist/style.css`, `dist/autonomo.html` y motor de pruebas; abrir `dist/autonomo.html` en navegador compatible con Worker. Para desarrollo web multiparte: servir `dist` con un servidor estático. `npm test` comprueba sistema, catálogos y regresión de 10 semillas; no requiere instalar dependencias npm. La prueba browser_refactor.py requiere Playwright y Chromium.

## Android (configuración inicial, no probada)
Capacitor v8: dependencias 8.6.0 propuestas y configuración webDir=dist, appId provisional. Tras instalar Node, Android Studio/SDK y dependencias, generar lockfile validado, `npx cap add android`, `npm run android:sync`, `npx cap open android`. No hay todavía proyecto Android ni APK probado. Referencias oficiales: https://capacitorjs.com/docs/v8/getting-started y https://capacitorjs.com/docs/v8/android . Phaser se mantiene como candidato de representación, no instalado.

## Organización
`src/datos` catálogos y parámetros; `src/ambientes` IDs de biomas; `src/sistemas` reglas; `src/background` orquestación y Worker; `src/diseño` interfaz y registro visual; `src/historia`, `src/dialogos` lectura de eventos. `pruebas/fixtures/motor_V012.cjs` es fixture congelado de regresión, no motor de producción. TinyQueue 3.0.0 conserva licencia ISC en fuente y builds. No copiar código externo sin revisar licencia.

## Limitaciones
Biomas derivados provisionalmente de perfiles anteriores; clima/latitud, clasificación física independiente, tamaños/huella, asignación laboral explícita y rivales/conquista pendientes. ownerId provisional del jugador. Catálogo visual modifica franjas de bioma y puntos, no imágenes definitivas. La regresión excluye únicamente nuevos metadatos explícitos y no prueba diversión. Consultar AGENTS.md.
