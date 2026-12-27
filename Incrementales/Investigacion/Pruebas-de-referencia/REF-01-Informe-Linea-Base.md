# REF-01 — Primera línea base de referencia

**Fecha:** 2026-12-27.  
**Plan:** [PMA-01](../PMA-01-Plan-Maestro-Arquitectura.md).  
**Evidencia:** [ejecutor](REF-01-ejecutar.cjs) · [resultados estructurados](REF-01-resultados.json).  
**Upstream:** `5409e320cecef96a917cca1dfb68f1f183e499ca`. **Árbol de las dos copias:** `3c30b3831f21437c92040cf66fd239a9de68fa73`.  
**Lock SHA-256:** `a7d27a1d257542f8d11b0df9bc7147a800b064841ca39e400ff782a577ba1bee`; Node v24.24.0; Acorn 8.19.0; npm 11.21.3.

## Dictamen: P1 parcial — NO GO

22 grupos: 15 PASS, 1 FAIL, 3 HALLAZGO, 3 BLOQUEADO. Se ejecutó una segunda pasada sin repetir la instalación: los otros 21 grupos devolvieron exactamente la misma evidencia JSON. El número de grupos PASS no es un porcentaje de calidad o cobertura. No se ejecutó toda la aplicación; no se autorizan modificaciones.

| ID | Grupo | Modo | Estado |
|---|---|---|---|
| R01 | Integridad de las dos copias | hash Git + disco | PASS |
| R02 | Cuatro familias y cardinalidad de accessors | aislado: clases originales/DC simbólico | PASS |
| R03 | Cardinalidad de estado y autobuyers iniciales | aislado: fragmentos originales/DC simbólico | PASS |
| R04 | Cardinalidad de vistas | estático: plantillas | PASS |
| R05 | Propagación de 8 a 12 (solo subclase desechable en VM) | aislado + estático | HALLAZGO |
| R06 | Costos iniciales por familia | aislado: literales y DC simbólico | PASS |
| R07 | Reset Infinity: 8 tiers, costo, cantidad y flags | aislado: método real/DC simbólico | PASS |
| R08 | Reset Time: 8 tiers, costo, cantidad y compra | aislado: función real/DC simbólico | PASS |
| R09 | Coincidencia tabla estado vs dominio | aislado: representación simbólica, no precisión Decimal | PASS |
| R10 | Producción por diff | aislado: métodos originales, Number pequeño | PASS |
| R11 | Producción a moneda y dimensión destino | aislado: métodos originales, Number pequeño | PASS |
| R12 | Escalamiento de costo y umbral | aislado: clase original, Number pequeño | PASS |
| R13 | Factor por compra en motor vs desglose | aislado: prefijo AST real y función de desglose | PASS |
| R14 | Compra helper: cero, exacta, múltiple y acumulada | aislado: función original, Number pequeño | PASS |
| R15 | Equivalencia del comando pausa (tab vs común) | aislado: funciones originales y stubs explícitos | FAIL |
| R16 | Validación y texto de desbloqueo en límites | aislado: funciones originales y formatting stub | PASS |
| R17 | Operaciones de progreso en componentes | estático: casos manualmente auditados | HALLAZGO |
| R18 | RNG aislado reproducible y estado de reloj transitorio | aislado + estático | PASS |
| R19 | Serialización, carga, migraciones y slot real | integral | BLOQUEADO |
| R20 | Grafo de módulos y escrituras | estático + reejecución auditoría 02 | HALLAZGO |
| R21 | Instalación offline y build | instalación aislada | BLOQUEADO |
| R22 | Integración de partida, compra, prestigio, offline y recuperación real | integral | BLOQUEADO |

## Evidencia seleccionada

- R01: 827 archivos por copia con árbol Git fijado. Se verificó cada blob usando las reglas .gitattributes (normalización LF/CRLF) y se comparó además el hash SHA-256 bruto de ambos checkouts. La primera tentativa de hashing sin filtros produjo una falsa diferencia por CRLF; se corrigió el método, no el código del juego. Los dos directorios coinciden.
- R02–R04: cardinalidades 8/8/8/4 del estado y accessors; autobuyers 8/8/8; seis vistas con 8 y una vista Dark Matter con 4. Se ejecutaron inicializadores y constructores extraídos del código original sin ejecutar sus módulos completos. El enum AUTOBUYER_MODE se obtiene de su declaración real; no se inventa.
- R05: una subclase efímera de Antimatter con dimensionCount 12 generó 12 accessors, mientras el estado permaneció con 8. Confirma la falta de propagación del descriptor general. No se modificó la clase del repositorio ni se ejecutó una partida de 12 niveles.
- R06–R09: 16 costos base de plantilla, dominio y reset coinciden; se verificaron cantidad, bought y banderas de Infinity y cantidad/bought de Time. Comparación de literales y representaciones simbólicas, no prueba numérica real de Decimal.
- R10–R11: tasa controlada de 20/s dio [0, 1, 20, 50] con diffs [0, 50, 1000, 2500] ms; producción hacia moneda y dimensión destino con 500 ms actualizó 7→17 y 5→15.
- R12: fixture baseCost=10, baseIncrease=10, costScale=10, purchasesBeforeScaling=2; costos por compra [0..4] = [10,100,1000,100000,100000000] usando operaciones finitas pequeñas. No se certificó precisión Decimal de valores extremos.
- R13: factores de compra calculados por el prefijo del motor y la función de desglose coinciden en 5 casos controlados (1, 2, 2, 4, 8; incluye continuum). No se ejecutó el resto de la función de multiplicador.
- R14: helper original bulkBuyBinarySearch, fondos 9,10,109,110,1110, precios escalonados 10,100,1000; resultados null, 1/10, 1/10, 2/110, 3/1110 (cantidad/costo). No prueba una compra real ni efectos secundarios.
- R15: mismo estado inicial con auto-release=true, callback común vs tab, ambos pausados; tab conserva false, común true. Se clasifica FAIL de equivalencia, reproducido de nuevo con stubs. El resultado legacy no equivale a la semántica deseada; requiere decisión explícita y prueba integral antes de autorizar una corrección.
- R16: requisitos del desbloqueo aislados con niveles/rareza (4999,100), (5000,99), (5000,100), (5001,100) dan false,false,true,true y las marcas de la descripción coinciden.
- R17: cinco componentes de UI con operaciones sobre progreso detectadas por expresiones de código previamente auditadas. Estático, no cobertura de todas las rutas posibles.
- R18: xorshift32 del código real, seed 123456 reproduce cinco estados firmados idénticos; identificar estado transitorio de reloj complementa pero no certifica determinismo de gameLoop.
- R20: se reejecutó AUD-ARQ-02 sobre el benchmark; 679 archivos, 1326 aristas internas, ciclos de 8/3 módulos, 169 sitios mutadores candidatos en UI. No se afirma que sean 169 defectos.

## Reproducción

Desde una copia de JJCO2000/videojuegos que contenga los snapshots y estas herramientas, usar Node v24.24.0. El script revisa el árbol de las dos copias de HEAD. Si se modifica el árbol del Laboratorio más adelante, R01 de igualdad original fallará por diseño; separar entonces la certificación del benchmark de la comparación de experimentos y no actualizar silenciosamente esta evidencia congelada.

```bash
node Incrementales/Investigacion/Pruebas-de-referencia/REF-01-ejecutar.cjs . --install-offline > /tmp/REF-01-resultados.json
```

El resultado esperado hoy es código de salida 1: contiene FAIL o BLOQUEADO. Redirigir la salida fuera del benchmark; no se escribe dentro de las copias. El análisis usa AST y VM con ejecución de fragmentos del código autorizado, solo dependencias controladas; no se descargan audiovisuales, no se ejecuta navegador ni se conecta a servicios reales. El verificador requiere el script AUD-ARQ-02 en el directorio vecino (o --audit=/ruta). El flag de instalación crea directorio temporal con package.json/lock, usa npm ci --offline --ignore-scripts --no-audit --no-fund y lo elimina; no modifica los snapshots. El parser de Node es una dependencia interna, por eso se fija la versión. Los resultados de R21 pueden cambiar si cambia la caché.

## Bloqueos y próximos criterios

| R | Bloqueo | Acción necesaria para completarlo |
|---|---|---|
| R19 | No hay runtime ni pako/Decimal comprobados | Instalación verificada, serialización real, save/load, cambio de slot, formatos y migraciones |
| R21 | npm ci offline devuelve ENOTCACHED para webpack (código 1) | Entorno autorizado con caché o dependencias exactas, build reproducible, servicios externos aislados |
| R22 | Sin build integral ni fixtures de partida | Escenarios de inicio, compras, producción, automatización, prestigio, offline, persistencia y renderer real |

El intento de instalación offline no contactó servicios del juego. No se intentó descargar paquetes de un registro no permitido por el entorno. No se afirma que webpack o Vue sean incompatibles; la evidencia identifica indisponibilidad de caché. Las pruebas de producción, costos y multiplicadores usan sustituto de Decimal para números pequeños/representación simbólica; son tests aislados, no predicciones de balance.

Para levantar P1 hay que ejecutar R19/R21/R22 con dependencias exactas, fijar perfiles de juego (incluida precisión), documentar desviación R15 y definir comportamiento antes de experimentar. Mantener los resultados originales como evidencia histórica. No tocar Benchmarking o Laboratorio hasta nueva autorización y gates satisfechos.

**Conclusión:** P0 documentado, P1 con caracterización inicial reproducible y bloqueos abiertos. Conservar Benchmarking y Laboratorio intactos. P2 de inventario y contratos puede prepararse como investigación documental, no como intervención del código.
