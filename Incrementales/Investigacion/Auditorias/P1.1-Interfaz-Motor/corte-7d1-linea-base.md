# P1.1n — Corte 7D.1: línea base de navegación y citas
Padre certificado: 87a05d102ad4f5bc95ffb7e5796fb7164a29e257 (7C.2). Alcance: 33 ocurrencias, 20 grupos, 18 consumidores. Mapa con SHA Git de cada consumidor, línea original y vigente, multiplicidad. Proveedor real tabs.js: 29a6b0e19e3537ecaab19f50e812fcf148d4f5cc. No se modifica runtime.
## Clasificación funcional
- 3 consultas de autoridad: G051:186 y G060:75/86. La disponibilidad de la pestaña decide si se solicita o inicia un reto; no es exclusivamente visual.
- 6 consultas de pestaña abierta para citas: G073:248, G078:146, G083:354, G084:130, G095:450, G098:165. Son disparadores de efectos de cita, no órdenes de navegación.
- 5 referencias de contingencia del bucle: G006 y G007. Respeta el límite de créditos, excluye tienda y conserva la mutación de orden de Tabs.all.reverse(), distinta del reverse sobre copia de subtabs.
- 3 referencias de salida Enslaved: G116:830 y G117:830 (dos consultas distintas). Restaurar flag antes de evaluar visibilidad; cortocircuito OR; recálculo de Automator después.
- 16 órdenes directas restantes: la navegación es presentación, pero decidir cuándo y dónde se emite depende de progresión, retos, compras, quiet/auto, prestigio, perks, hitos y modo celestial. No convertirlas en autoridades nuevas.
## Resultados
71 escenarios de fragmentos reales extraídos de fuentes verificadas por blob SHA; instrumentación por aparición léxica, 33/33 con al menos una ejecución; dos ejecuciones idénticas. Tres segmentos parciales delimitados: bucle, recompensa inicial de Eternity, rama RU10 (no se ejecuta el resto de esas funciones). Dependencias simuladas; no equivale a cobertura integral ni a 100% de ramas. Las pruebas fijan trazas y varias escrituras, no toda la partida.
Se reutiliza certificación 7C.2 (108 escenarios integrales, 145 contratos) únicamente como antecedente del mismo runtime; la comprobación focal ejecuta I109–I111, no repite toda la auditoría anterior. I111 emplea coordenadas de vista sintéticas y delega en citas reales: valida enrutamiento, no desbloqueo natural de cada celestial.
## Condición de cierre
Verificar ejecución focal y sus límites; no cerrar 7D.1 ni iniciar 7D.2 automáticamente si falla o queda evidencia pendiente. No modificar consumidores ni crear puertos nuevos en 7D.1.
