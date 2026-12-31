# P1.1n — G1: línea base N20 (Pelle Strikes)

**Dictamen: línea base certificada, ejecución intacta.** F2 `6b915395730071777f0cda78ae1ba34cd758bfde`, candidato `7ce804be845ea6ccc7d97c4223b5894635f68b0f`. [CI](https://github.com/JJCO2000/videojuegos/actions/runs/52874021610).

## Autoridades y condiciones

N20 es una llamada al proveedor visual GameUI.notify.strike, compartida por cinco configuraciones del catálogo. BitUpgradeState.unlock exige canBeUnlocked; PelleStrikeState lo define como Pelle.isDoomed y bit no activado. El motor escribe el bit antes de onUnlock; no se duplica el requisito del catálogo. Los activadores reales se inventariaron por git grep: Infinity mediante Big Crunch válido después de recompensas; Power Galaxies al comprar postGalaxy; Eternity después de reset de antimateria y antes de evento AFTER; ECs al superar 114 Time Theorems comprados (no equivale a completar 115 EC); Dilation mediante tres llamadas, en modal, animación y ruta de dilatación. Su evidencia estática queda en JSON. No se rediseñan estas rutas en G1.

## Orden y fallos

Bit nuevo → aviso strike (2000 ms por defecto) → collapsed.rifts=false → resetResourcesForDilation únicamente ID 5 → Tab.celestials.pelle.show → evento lógico PELLE_STRIKE_UNLOCKED y su proyección existente. El quinto Strike fija registros AM/IP/EP, reinicia EP y maxEP mediante Currency.eternityPoints.reset. Con fallo en la notificación, el bit ya está comprometido y el resto no sucede; con otros fallos, se mantienen las escrituras previas y los pasos posteriores se omiten. Repetir trigger no reintenta los efectos tras comprometer el bit. Preservar este comportamiento en G2 y registrar como riesgo preexistente, no corregir silenciosamente.

## Evidencia

100/100 casos aislados; 131/131 contratos; 31/31 escenarios de navegador (27 generales y 4 N20, 25 acciones específicas); cero errores registrados. I87 guardas y bits, I88 fallos y repetición, I89 recursos del quinto Strike, I90 guardado/recarga reales. Primer intento aprobado. Sin cambios de ejecución. Los registros completos y hashes están en evidencia-paquete-G1-N20-linea-base.json.

## Límites y continuidad

Las pruebas directas de los cinco strikes y los activadores estáticos no constituyen prueba integral de todas las rutas externas. Fallos inyectados previos a cada operación elegida, no todas las fallas parciales internas. Offline general aprobado; no simulación de N20 exclusiva. No se repite toda la regresión F2 porque la ejecución permanece intacta. G2 debe reutilizar las sondas, añadir strike al puerto y adaptador y sustituir exclusivamente la llamada N20; contrastar exactamente contra G1 y todas las líneas base acumuladas. Si el riesgo parcial requiere mejora, separar de la equivalencia. 19/20 referencias (95%); una preparada. No iniciar G2.
