# P1.1n — F1: línea base N17 y N18 (Singularity)

**Dictamen: línea base certificada, código de ejecución intacto.** Base `2bfe350095a4a24ce96a822367aca39bd9855624`. Candidato `c93f07200729f2900fcfeae1b0dc181555d259d1`. [CI](https://github.com/JJCO2000/videojuegos/actions/runs/52872038584).

## Autoridades y comportamiento

- N17 y N18 son dos ramas síncronas del mismo oyente SINGULARITY_RESET_AFTER. N17 informa un hito; N18 agrupa varios; ningún aviso cuando el conteo es cero. Ambas usan GameUI.notify.blackHole, duración predeterminada 2000 ms.
- La autoridad de requisitos está en el catálogo existente; el oyente consulta los umbrales derivados de éste. No hay nuevas reglas ni duplicación en ejecución.
- lastNotified registra la última cantidad de singularidades notificada, no un contador de hitos. lastCheckedMilestones es un estado distinto (hitos vistos). GAME_LOAD sincroniza lastNotified con la moneda, sin cambiar lastCheckedMilestones.
- Condensación: guardas de recursos y Pelle, evento BEFORE, reinicio de energía oscura, crédito de singularidades, procesamiento de citas, evento AFTER; el aviso sucede después del crédito y antes de avanzar lastNotified. Si el aviso lanza una excepción, el marcador no avanza y el siguiente evento puede reintentar. No se propone cambiar tal comportamiento.
- El aviso N17/N18 no se silencia por showBlackHoles=false: se comprobó también el autobuyer real con esta bandera.

## Evidencia

24/24 casos aislados; 129/129 contratos; 32/32 escenarios de navegador (27 generales y cinco F1, 27 acciones específicas); cero errores registrados. I82 umbrales/agrupación, I83 carga/errores/reintentos, I84 condensación/guardas/orden, I85 bandera y autobuyer, I86 guardado y recarga reales. El primer intento falló en una medición por temporizador ajeno de 2000 ms al probar 1e99; la segunda sonda limita la observación al receptor y agrega recarga real. El resultado completo queda en evidencia-paquete-F1-N17-N18-linea-base.json.

## Límites y próxima acción

No se hizo simulación de tiempo offline dedicada a Singularity: I85 prueba la bandera y autobuyer real, I04 prueba el offline general. No se repitieron los 48 snapshots previos de E2 (ya certificados; ejecución intacta). En F2 reutilizar las cinco sondas, comparar exactamente evidencia F1 y todas las líneas base acumuladas; ampliar una sonda offline real si se requiere certeza sobre ese flujo. Incorporar blackHole al puerto existente y migrar ambas llamadas, sin cambios en catálogo, moneda, guardas, formato, duración ni marcadores. No iniciar F2 todavía.

Progreso: 17/20 (85%) desacopladas y certificadas; dos preparadas para F2; una pendiente (N20). No confundir línea base con desacoplamiento.
