# P1.1n — Corte 6C.5: línea base N19 (Rifts)

**Dictamen:** línea base de N19 certificada, sin desacoplamiento ni corrección funcional. Base de ejecución `b7cf385ed580764606ee82510f4cbf27f2426767`; candidato reforzado `1e987bb1de3d887e09ad555e29a6fed7317f3f54`. [CI final exitoso](https://github.com/JJCO2000/videojuegos/actions/runs/52780990953/job/163369568446), [primera ejecución exitosa](https://github.com/JJCO2000/videojuegos/actions/runs/52780417436/job/163367593643). [Evidencia completa reforzada](evidencia-corte-6C-N19-linea-base.json), [matriz aislada](caracterizar-n19-rifts.cjs), [sonda real](probe-navegador-n19-rifts.cjs). La segunda ejecución añade saldos no nulos y porcentaje gastado no nulo al fixture; la primera tenía saldos cero. Cero cambios de ejecución, workflow temporal eliminado y restauración exacta verificada.

## Alcance y SSOT

N19 está en `src/sistemas/progresion/niveles/core/celestials/pelle/rifts.js` (blob `c5ca527d6aea16ee8f165fcadb7fa4a48b4fa125`): RiftState.toggle lee las banderas de los cinco Rifts (vacuum, decay, chaos, recursion, paradox) desde player; si el objetivo está inactivo y la cantidad activa es exactamente 2, llama al proveedor GameUI.notify.error con un solo argumento y no escribe la bandera. Cualquier otra rama conmuta exclusivamente la bandera del objetivo. Ambas retornan undefined. No contiene débito, fill, progreso de hitos ni actualización explícita. El texto se decide en el dominio y se muestra en el proveedor común; no crear un segundo contador, estado, política de límite ni sistema de notificación. Configuración de rifts blob `7fde858a810a0a65a34c52efdbfd6d542a693cf2`, player `b49ffe889c4537f81d1057abc5b4b0876913f27d`; proveedor `0b9e7a875921b5c3d957c6780e452115142ff869`, intactos.

Se inspeccionó PelleRift.vue (blob `80121c6487de0cd8fb48d9acd55a73efd247fd1d`) que muestra la barra si hay strike, y PelleRiftBar.vue (blob `03d308ee782294335d016d2534b1fca4ee5f73a9`) que proyecta isMaxed incluyendo Galaxy Generator y no delega toggle si isMaxed. Dos pruebas aisladas ejecutan su método real. El navegador llama directamente a la autoridad RiftState; no se certificó clic DOM manual ni todas las combinaciones de presentación. No trasladar ni duplicar esa guarda por intuición; no se evalúa fill ni gameLoop.

## Matriz exhaustiva de banderas

Cinco booleanos → 32 configuraciones; cinco objetivos → 160 llamadas por matriz. Se ejecutaron en aislamiento y navegador real con los mismos totales. Cada caso en navegador tiene estado completo serializado con GameSaveSerializer.jsonConverter (incluye Sets y valores Infinity), comparación exacta y snapshot antes/después de flags, fill, reducedTo, porcentaje gastado, IP, replicanti, EP, DT y porcentaje restante de decay. El fixture final usa IP=1e120, Replicanti=1e250, EP=1e80, DT=1e60 y porcentaje gastado=0.125; decay disponible=0.375. Todos los otros campos del snapshot coinciden y el estado serializado solo cambia el booleano objetivo en ramas permitidas.

| Rama | Casos | Efecto |
|---|---:|---|
| Objetivo inactivo, exactamente dos activos | 30 | Rechazo, ninguna escritura, un aviso error, retorno undefined |
| Activación permitida | 50 | Solo bandera objetivo true, ningún aviso |
| Desactivación | 80 | Solo bandera objetivo false, ningún aviso |
| Subconjunto activaciones desde más de dos activos | 25 de 50 | Se permiten por guarda de igualdad exacta; estados sintéticos, no nueva regla |
| Total | 160 | 160/160 exactos |

En los estados con 0–2 activos (80 pruebas), 25 activaciones, 25 desactivaciones y 30 rechazos. En estados con 3–5 activos (80 pruebas), 25 activaciones desde estados anómalos y 55 desactivaciones. No se afirma alcanzabilidad legítima de más de dos activos. El riesgo observado es preexistente, no corregir en este corte ni durante desacoplamiento; revisar como intervención funcional separada si se demuestra alcanzable. La rama directa también conmuta Chaos lleno y sin strike (fixture sintético), mientras la barra no delega cuando se proyecta maxed. No confundir autoridad directa con interacción accesible al usuario.

## Evidencia de presentación y excepciones

- I51: matriz exhaustiva, 30 avisos de error con receptor, un argumento, estado previo intacto, clase y texto DOM exactos, entrada 500 ms, salida 2000 ms desde append, eliminación 2500 ms. Las 130 ramas permitidas no llaman al proveedor ni programan temporizadores. Cero GameUI.update/dispatch.
- I52: secuencia 0→1→2 activos, intento de tercero rechazado, desactivación, nueva activación y apagado; los estados resultantes concuerdan. También prueba directa maxed/sin strike sin afirmar accesibilidad de UI.
- I53: dos rechazos generan dos avisos separados incluso con idéntico texto; se mantiene retorno undefined aunque el proveedor devuelva sentinel. Si la interfaz no está inicializada, el aviso se reintenta 500 ms; al inicializar en t=1000 el aviso se entrega aunque la configuración haya cambiado, sin reevaluar N19. El proveedor no escribe el estado ni genera update/dispatch.
- I54: excepción del proveedor y de append se propagan con identidad; falta de contenedor lanza TypeError. En los tres casos el estado completo sigue igual. Con contenedor ausente, desactivar un Rift activo sigue funcionando, sin solicitud visual.
- Casos aislados adicionales: cinco excepciones de receptor con estado intacto, diez con GameUI ausente (cinco rechazados propagan, cinco permitidos no acceden), dos de delegación de barra. 160+5+10+2=177/177.

Línea base del proveedor común I46–I50 se preserva exactamente. Futuro desacoplamiento: conservar texto ya evaluado, un argumento sin duración explícita, receptor vivo, llamada síncrona y propagación de excepción, guardas, retorno y notificaciones repetidas; usar/elaborar un único contrato de notificación visual sobre el proveedor existente, sin confundir con EC03 ni crear una cola adicional. No cambiar equality a >=, UI guard, límites, recursos, fill, hitos ni estado offline en 6C.6. Exigir igualdad exacta de los cuatro snapshots N19, incluidos 160 casos, y las 17 instantáneas históricas.

## KPIs y limitaciones

177/177 aisladas N19, 79/79 visuales, 51/51 U01, 311/311 producción, 650/650 monetarias, 12/12 economía/eventos. 118/118 contratos, 54/54 integraciones (50 previas, 4 nuevas), 0 errores de página. Comparaciones exactas previas: visual 5/5, U01 6/6, producción 6/6. 0 cambios de ejecución, 0 dependencias eliminadas; siguen 23 avisos directos (21 progresión y 2 producción). Sin reescaneo de grafo por ausencia de cambios; métricas heredadas de 6C.3: 6044 referencias globales de frontera, 314 indebidas candidatas, 584 protegidas. No se certifican porcentajes de error en partidas reales, ni drenaje, ticks, offline, acceso pantalla, guardado real o arranque frío. Los estados anómalos y saldos de la matriz se inyectaron exclusivamente en contextos descartables.

**Siguiente:** 6C.6, desacoplamiento síncrono N19 (único sitio) con contraste exacto ante esta línea base y el proveedor común. No iniciar P1.2 ni corregir hallazgos funcionales accidentalmente.
