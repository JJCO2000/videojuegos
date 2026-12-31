# P1.1n — G2: desacoplamiento síncrono N20 (Pelle Strikes)

**Dictamen: certificado.** G1 `c292486178ad58809b0f1a4a78b8924308d2e267`; candidato `891a546045361c78f9600a5a45df12dff35782c0`; [CI](https://github.com/JJCO2000/videojuegos/actions/runs/52874648998).

## Alcance

Sustitución de una llamada GameUI.notify.strike por VisualNotificationPresentation.strike. Se añade una operación a puerto y adaptador existentes, sin nuevo intermediario. El proveedor, cinco configuraciones, guardas, bits, recursos, requisitos, orden de eventos, temporización y texto permanecen. El inversor G2 verifica los tres blobs previos y se encadena una vez antes de F2. Los contratos históricos se conservan.

## Evidencia

100/100 casos aislados exactamente iguales a G1, 4/4 instantáneas específicas (25 acciones) iguales. 133/133 contratos, 90/90 escenarios integrales, 57 instantáneas acumuladas exactas y cero errores registrados. Primer intento aprobado. Se referencia la evidencia inalterada G1 sin duplicar las instantáneas. La regresión offline general y guardado/recarga real pasaron. No se ejecutaron todas las rutas externas de prestigio/compra completas ni simulación offline específica N20.

## Riesgo preexistente

Si falla un paso visual tras comprometer el bit de desbloqueo, los efectos posteriores pueden omitirse y repetir no reintenta. Se preserva exactamente, no se corrige silenciosamente. Separar eventual corrección funcional del cierre de equivalencia.

## Continuidad

20/20 referencias agrupadas (100%) cerradas. GameUI directo en progresión 1 → 0; en sistemas/motor 19 → 18. Las 18 ocurrencias crudas restantes están fuera de progresión: speedrun (1), simulación (7), black-hole (5), automatización (5). No confundir estos números con las 20 agrupadas ni concluir que las 18 son necesariamente indebidas. Siguiente: revisión de alcance y certificación final P1.1n, contrastar inventario de cortes 3–6 y criterios de aceptación, clasificar las restantes legítimas, protegidas o deuda pendiente; no cambiar código sin justificación. No iniciar nueva fase en G2.
