# PMA-01 — Plan maestro de arquitectura y control de cambios

**Estado:** plan operativo v1.0, 2026-12-27. No autoriza por sí solo modificaciones del juego.  
**Base:** [AUD-ARQ-01](Auditorias/AUD-ARQ-01-Antimatter-Dimensions.md), [AUD-ARQ-02](Auditorias/AUD-ARQ-02-Antimatter-Dimensions.md).  
**Referencia de estudio:** Antimatter Dimensions, upstream `5409e320cecef96a917cca1dfb68f1f183e499ca`; snapshot `698b1c60cbc8b18d862f9e6c9c4ff31887711839`; 827 archivos de código y otros recursos incluidos, 15 audiovisuales excluidos. No se altera ni amplía la copia de referencia. La arquitectura objetivo es para experimentos y proyectos propios originales; no busca reproducir un juego existente.

## 1. Objetivo y restricciones de trabajo

Modificar una regla a escala global, de sistema, subsistema o entidad sin duplicar información ni causar cambios no solicitados. Se preserva la separación entre referencia y trabajo experimental. Todo cambio requiere evidencia antes y después, justificación de alcance y autorización de la intervención concreta. Prioridad inmediata: obtener una línea base de referencia, no refactorizar.

## 2. Principios no negociables

1. **General → particular.** Defaults, descriptores y operaciones comunes se definen una sola vez; cada especialización hereda o compone esos contratos. Un override es explícito, tiene ID, ámbito, precedencia, motivo y prueba. No equiparar una entidad concreta con «última entidad» por compartir índice.
2. **Modularidad.** Cada sistema es responsable de una capacidad; los subsistemas se comunican por contratos tipados, con entrada y salida especificadas. Prohibir dependencias circulares entre capas de dominio. Los acoplamientos necesarios entre dominios se coordinan por el motor, eventos de dominio o interfaces abstraídas, no por acceso a detalles del vecino. Las excepciones al grafo se documentan y aprueban.
3. **Fuente única de verdad (SSOT).** Cada parámetro, fórmula, estado, evento y transición tiene dueño identificado. El valor inicial y la regla comparten su fuente de parámetros; las vistas y explicaciones consumen proyecciones/resultado de la misma fórmula. Caché, registro histórico y serialización son representaciones derivadas, no autoridades competidoras. No fusionar números iguales que significan cosas distintas.
4. **Verificación obligatoria.** Una regla se considera cumplida solo con evidencia reproducible. Separar comparación de comportamiento legacy y conformidad con el estándar objetivo. Un defecto preexistente nunca se normaliza como comportamiento deseado.
5. **Preservación del benchmark.** Ningún commit de trabajo modifica Benchmarking. Pruebas externas, lectura de código y ejecución en sandbox temporal. No abrir sesiones reales, nube, anuncios, compras, ni enviar telemetría. No descargar recursos audiovisuales protegidos.

## 3. Arquitectura conceptual objetivo (no estructura impuesta al código original)

```text
src/
├── datos/                         # descriptores y parámetros canónicos
│   ├── generales/
│   └── dominios/
├── formulas/                      # puras: entradas -> resultado + factores
│   ├── generales/
│   └── dominios/
├── sistemas/                      # dueños de las transiciones y reglas de dominio
│   ├── economia/
│   │   ├── recursos/
│   │   ├── costos/
│   │   └── compras/
│   ├── produccion/
│   │   ├── unidades/
│   │   └── multiplicadores/
│   ├── progresion/
│   │   ├── niveles/
│   │   ├── prestigio/
│   │   └── desbloqueos/
│   └── automatizacion/
├── motor/                         # composición, estado de sesión, reloj y comandos
├── adaptadores/                    # persistencia, plataforma, servicios, RNG si aplica
├── interfaz/                       # proyecciones y emisión de comandos
└── pruebas/                        # contratos, escenarios, integración y regresión
```

Esta estructura utiliza responsabilidades, no carpetas por apariencia. El plano de referencia no se reorganiza. En una implementación original se perfilarán necesidades de separación adicional y Worker antes de decidir. Las probabilidades se registran como fórmulas/servicios de RNG con propietario y seed; pueden tener subdirectorio si su volumen lo justifica.

### Jerarquía y precedencia
**General → sistema → subsistema → entidad → excepción explícita.** El default va del nivel más amplio al más específico. Se resuelve una vez por parámetro al instanciar el modelo; un override de entidad no redefine toda la fórmula. Si dos overrides del mismo ámbito y prioridad se contradicen, falla validación. Cada entidad registra qué versión y fuente efectiva está utilizando. Un cambio general debe alcanzar a todos los consumidores sin override aplicable; un cambio específico no debe cambiar los demás.

### Dirección de dependencias
Interfaz y adaptadores exteriores → API de aplicación/motor → sistemas → fórmulas y datos; composición de dependencias en el bootstrap. Las fórmulas no conocen reloj real, I/O, UI ni estado mutable global. El motor emite proyecciones, los sistemas validan comandos; adaptar eventos/servicios externos sin invertir dependencias. El motor no debe importar UI. El estado se modifica a través del propietario designado, con una transacción lógica por comando. Para temporización y aleatoriedad se inyectan reloj y RNG; no se impone Worker sin medir necesidad.

## 4. Registro maestro de autoridad

Cada entrada tendrá ID estable, nombre semántico, unidad, tipo/precisión, dominio, propietario, ruta canónica, consumidores, dependencias, fórmula/parametrización, alcance y overrides, invariante, prueba asociada y versión. Las claves de datos no se redefinen en la UI. Este índice es un registro de trazabilidad, no una segunda copia de los valores ejecutables.

| ID / ámbito | Propietario objetivo | Regla o dato | Invariante inicial | Prueba |
|---|---|---|---|---|
| FAM | Datos de familias | Cantidad, IDs y especializaciones | Accessor, estado, vista y loops consumen mismo descriptor | R02–R05, T02 |
| COST | Datos y fórmula por familia | Precio base, escalado | Creación, reset y cálculo derivan de mismo valor; precio actual es estado dinámico | R06–R09, T03 |
| PROD | Fórmulas de producción | Tasa, factores y tiempo | Desglose calcula desde factores compartidos; unidad inequívoca | R10–R13, T04 |
| ECON | Sistema económico | Saldo, compra, rechazo | Compra atómica; coste y saldo validados; rechazo sin mutación | R14, T05 |
| PROG | Sistema de progresión | Unlock, prestigio, logros | Interfaces llaman al mismo comando; resultado coherente | R15–R17, T06 |
| AUTO | Sistema de automatización | Frecuencia y políticas | Misma regla de compra que vía manual; diferencias de política explícitas | T05–T06 |
| TIME | Motor | Tiempo real, tiempo simulado y ticks | Mismo reloj/seed y condiciones producen trayectoria reproducible | R18, T07 |
| RNG | Servicio de azar | Seed y estado aleatorio | Persistencia y restauración de secuencia; separar azar cosmético | T07 |
| STATE | Motor y dueño por dominio | Persistente, transitorio, derivado | Guardado/carga y reset restauran invariantes | R19, T08 |
| UI | Interfaz | Proyección, formato, comandos | Sin escrituras económicas o de progreso; renderer reemplazable | T06, T09 |
| EXT | Adaptadores externos | Nube, precios comerciales y plataforma | Autoridad declarada, entorno simulado, sin llamadas reales durante pruebas | T10 |

Los R remiten al conjunto de pruebas de referencia inicial; T son objetivos para certificación posterior, no implementados en esta fase. El inventario exhaustivo de símbolos será una etapa separada.

## 5. Paquetes de trabajo, dependencias y puertas de aceptación

| Fase | Contenido | Evidencia exigida / gate |
|---|---|---|
| P0 — Congelación y auditoría | SHA, hashes, dos auditorías, plan, estado de dependencias | Git diff de Benchmarking/Laboratorio vacío; copia de trabajo externa |
| P1 — Línea base | Fixtures de referencia, verificador, pruebas estáticas/aisladas y ejecución integral si disponible | Informe de PASS, FAIL, bloqueo, alcance, versiones y resultados. Si falta runtime integral, gate bloqueado |
| P2 — Contratos y mapa | Catálogo exhaustivo de datos/fórmulas, comandos, estado persistente/transitorio, mapa de dependencias | Propietario por símbolo crítico, consumidores, criterio de equivalencia; plan de corrección aprobado |
| P3 — Jerarquía y SSOT | Experimento original por familia, descriptor y costos | Cambios globales/locales acotados; estado inicial y resets coherentes; sin diferencias no autorizadas |
| P4 — Fronteras | Comandos de dominio y proyecciones; ciclos y escrituras UI | UI no escribe dominios críticos; core sin UI; pruebas de trayectorias y ciclo de vida |
| P5 — Motor | Reloj, RNG, simulaciones, persistencia y precisión | Determinismo con fixtures iguales; migraciones, carga, offline y regresiones verificadas |
| P6 — Certificación | Contraste, revisión, evidencia y rollback | Cero fallos inesperados; desviaciones intencionales aprobadas; referencia intacta |

Orden obligatorio P0→P1→P2→P3/P4→P5→P6. P3/P4 no pueden empezar por mera aprobación de este plan. No se confunde documentación o scaffolding de pruebas con refactorización del juego.

### Contratos objetivo (T)
- T02: familia original ficticia con N entidades; override de una sola entidad no modifica otras; cambio de default afecta exclusivamente consumidores de ese default. Probar N=1,4,8,12, valor inválido y sobrescritura con conflicto.
- T03: un parámetro cambia el precio base para partida nueva/reset; cada fórmula de escalado verifica precisión y monotonicidad cuando aplique.
- T04: mismo factor produce mismo valor y desglose; comprobar límites y orden de efectos.
- T05: fondos insuficientes, exactos, excedentes, compra máxima, manual/auto, repetir comando y rollback.
- T06: mismo estado inicial, comando y reloj desde botón, atajo y API producen mismo estado final; excepciones por política explícitas.
- T07: mismo estado, semilla y secuencia de tiempos generan misma trayectoria; online/offline con idéntica partición de ticks se compara exactamente, con particiones distintas por tolerancia documentada.
- T08: reinicio, save/load, cambio de slot, error de formato, migración, caché invalidada y estado transitorio.
- T09: grafo estático sin ciclos entre capas críticas; análisis de globals/alias; ejecución headless sin renderer.
- T10: servicios externos simulados; sesión y datos comerciales no accesibles; no pruebas de compra real.

## 6. Protocolo de línea base P1

Registrar SHA upstream y del snapshot, árbol de archivos, hash del lockfile, Node, dependencias exactas, fixture y modo (estático, aislado con stubs, integración, E2E). Asegurar que la fuente de prueba sea el benchmark, no una implementación reconstruida. Cuando falte biblioteca real (p. ej. Decimal), una prueba limitada con stub debe decirlo y no sirve para certificar precisión. No mezclar estos modos en un porcentaje de aprobación global.

- R01: integridad de snapshot de 827 archivos y comparación Benchmarking/Laboratorio.
- R02–R05: cardinalidad de familias, accessor, inicialización, vistas y prueba del alcance general usando análisis estático/aislado.
- R06–R09: comparar tablas de costos base con fixture y ejecutar resets de forma aislada; verificar cantidades y flags.
- R10–R13: ejecutar funciones/clases de producción comunes y escalamiento con casos pequeños controlados; contrastar límites y desglose por compras.
- R14: compras de una y múltiples unidades con fondos suficientes/insuficientes en utilidades aisladas cuando posible.
- R15–R17: trayectorias de pausa del mismo estado, requisito y descripción de desbloqueo, autoridad de comandos.
- R18: trazas de reloj y estado transitorio.
- R19: carga/guardado y versiones a través de runtime real; si no es posible registrar bloqueo.
- R20: analizar grafo/autoridad actual y conservar evidencia de deudas.
- R21: comprobar instalación/build/integración con lockfile exacto en directorio temporal; sin descarga de audiovisuales ni servicios externos. Si no están disponibles dependencias, etiquetar bloqueado.
- R22: comparación integral de partidas controladas: creación, compras, producción, reset/prestigio, offline y recuperación de guardado, sin interacción con servicios externos. Bloqueado hasta contar con runtime aislado.

Estados: **PASS** resultado esperado para el modo declarado; **FAIL** divergencia demostrada; **HALLAZGO** deuda observada de conformidad; **BLOQUEADO** requisito de ejecución no disponible. Los resultados observados de defectos legacy se congelan como evidencia, no como contrato deseado.

Precisión: comparar estado canónico por tipo y unidad; para Decimal preservar representación y magnitud, no convertir a Number valores enormes. Para fórmulas deterministas extraídas exigir igualdad bajo mismo tipo/orden de operaciones o tolerancia justificada y predefinida; para simulación offline con distinta resolución registrar diferencias sin presumir equivalencia. Semillas, reloj, tick y conjunto de eventos fijos. Los valores de mocks no son oráculo económico real. Ninguna prueba con stub sustituye un test integral del motor.

## 7. Protocolo para solicitudes futuras

1. Identificar alcance: general/sistema/subsistema/entidad/excepción y propietario.
2. Identificar todos los consumidores y riesgo de efectos colaterales.
3. Registrar criterio de aceptación y escenario de referencia antes de tocar código.
4. Preparar cambios solamente en trabajo original autorizado, aislados y reversibles; mantener commits pequeños.
5. Ejecutar verificación de arquitectura, unidad, integración, regresión y pruebas de invariantes según alcance.
6. Comparar diferencias esperadas/no esperadas. Si el comportamiento deseado corrige un defecto legacy, documentar explícitamente diferencia autorizada.
7. Entregar commit, reportes, riesgos, rollback y prueba de referencia intacta.

## 8. Decisión de avance

P0 se completa al verificar SHA y guardar el plan. P1 debe registrar resultados reales, incluida imposibilidad de instalación/integración si se presenta. **NO GO para modificar Benchmarking ni Laboratorio** hasta contar con baseline integral y autorización del cambio concreto. Incluso con P1 completo, P2 debe preparar contratos antes de intervenciones. Toda prueba y herramienta se guarda en Investigación, fuera de las dos copias.
