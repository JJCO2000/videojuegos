# AUD-ARQ-01 — Auditoría de arquitectura jerárquica, modularidad y fuente única de verdad

**Fecha:** 2026-12-27  
**Proyecto:** Antimatter Dimensions  
**Estado:** evaluación estática concluida; refactorización no iniciada.  
**Versión auditada:** upstream `5409e320cecef96a917cca1dfb68f1f183e499ca`.  
**Repositorio de referencia:** https://github.com/IvarK/AntimatterDimensionsSourceCode/tree/5409e320cecef96a917cca1dfb68f1f183e499ca  
**Snapshot en este repositorio:** `698b1c60cbc8b18d862f9e6c9c4ff31887711839`; ambas copias de código contienen los mismos 827 blobs verificados contra upstream, con 15 recursos audiovisuales excluidos. No se auditan esos recursos, el backend privado ni el funcionamiento en producción.

## 1. Objetivo y método

Evaluar la capacidad de modificar reglas a nivel global, de familia, de subsistema o de elemento individual sin duplicar información ni introducir divergencias. Criterios del proyecto: general→particular, fronteras entre subsistemas, Single Source of Truth (SSOT), interfaz como proyección y emisor de comandos, y fórmulas con propietario identificable. Se aplican como estándar objetivo, no como requisitos originales de los autores.

Lectura de clases, registros, persistencia, fórmulas y componentes; conteo léxico reproducible sobre la revisión fijada; comprobación manual de ejemplos. Sin modificaciones del código, pruebas de ejecución, perfilado, análisis AST ni certificación de todas las rutas de escritura. Las frecuencias no son puntuaciones de calidad. Una referencia a estado compartido no prueba una violación de SSOT.

## 2. Dictamen

| Criterio | Resultado | Evidencia resumida |
|---|---|---|
| General→particular | Cumple en gran medida | Clases base, familias de dimensiones, autobuyers, mecánicas y registros |
| Modularidad | Parcial | Dominios identificables, pero dependencias globales e interfaz mezclada con reglas |
| SSOT de estado | Parcial | Un objeto de partida central, con múltiples vías de mutación |
| SSOT de parámetros y fórmulas | Parcial | Configuración centralizada en parte; costos y cálculo de multiplicadores repetidos |
| Aislamiento motor/interfaz | No cumple el estándar objetivo | Núcleo invoca interfaz; interfaz ejecuta reglas del dominio |
| Reproducibilidad de la auditoría | Cumple para revisión estática | Commit fijado, rutas, líneas, método y criterios de aceptación |

No se asigna nota /100 porque no hay cobertura exhaustiva ni ponderaciones acordadas.

## 3. Inventario cuantitativo

| Indicador | Archivos | Total | Porcentaje |
|---|---:|---:|---:|
| JavaScript en src/core | 238 | — | — |
| Vue en src/components | 409 | — | — |
| JS en src/core/secret-formula | 87 | — | — |
| Core con referencia player. | 153 | 238 | 64.3% |
| Core con GameUI, Modal o ui. | 68 | 238 | 28.6% |
| Core con window. | 20 | 238 | 8.4% |
| Vue con referencia player. | 173 | 409 | 42.3% |
| Vue con patrón de posible asignación directa a player | 70 | 409 | 17.1% |

Conteos por archivo, no por ocurrencia. Incluyen comentarios, comparaciones ambiguas, opciones de interfaz y usos válidos; no detectan todos los alias, llamadas, mutaciones indirectas ni asignaciones complejas. Los dos componentes de progresión de §5 son casos confirmados manualmente. Los 16 parámetros duplicados de §5 son valores por nivel (dos familias × ocho), no dieciséis fórmulas distintas.

Reproducción desde la raíz de la revisión auditada:

```python
from pathlib import Path
import re

patterns = {
    "player": r"\bplayer\.",
    "interfaz": r"\b(?:GameUI|Modal|ui\.)",
    "window": r"\bwindow\.",
    "asignacion_candidata": r"\bplayer(?:\.[\w$]+|\[[^\]\n]+\])+\s*(?:\+=|-=|\*=|/=|=(?!=|>))",
}
for folder, ext in [("src/core", "js"), ("src/components", "vue")]:
    files = list(Path(folder).rglob("*." + ext))
    print(folder, len(files))
    for name, pattern in patterns.items():
        print(name, sum(bool(re.search(pattern, f.read_text())) for f in files))
print("secret-formula", len(list(Path("src/core/secret-formula").rglob("*.js"))))
```

## 4. Arquitectura general→particular: fortalezas

- **Dimensiones:** [`src/core/dimensions/dimension.js:1-56`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/dimensions/dimension.js#L1-L56) define DimensionState; deriva en [`src/core/dimensions/antimatter-dimension.js:334`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/dimensions/antimatter-dimension.js#L334), [`src/core/dimensions/infinity-dimension.js:38`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/dimensions/infinity-dimension.js#L38) y [`src/core/dimensions/time-dimension.js:141`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/dimensions/time-dimension.js#L141). Existe jerarquía común→familia→nivel. La base todavía depende de contexto global.
- **Automatización:** [`src/core/autobuyers/autobuyer.js:4-175`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/autobuyers/autobuyer.js#L4-L175) define bases generales, intervaladas y mejorables; [`src/core/autobuyers/autobuyers.js:126-161`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/autobuyers/autobuyers.js#L126-L161) coordina el tick. Evita duplicación estructural.
- **Mecánicas:** [`src/core/game-mechanics/game-mechanic.js:1-50`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/game-mechanics/game-mechanic.js#L1-L50) abstrae efectos y configuraciones.
- **Datos:** [`src/core/secret-formula/game-database.js:24-49`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/secret-formula/game-database.js#L24-L49) agrupa 22 dominios y permite usar registros de configuración. Combina datos de mecánicas con ayuda, noticias, tienda y proyecciones de multiplicadores; no es una separación total de fórmulas.
- **Matemáticas:** [`src/core/math.js:320-429`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/math.js#L320-L429) contiene escalamiento reutilizable de costos. Que una fórmula particular resida junto a su subsistema es aceptable si existe un único propietario y no se duplica.

## 5. Hallazgos y riesgos

Severidad propuesta según impacto arquitectónico potencial, no según fallas observadas de juego. Alta: divergencia de balance/progresión o ruptura de aislamiento esencial. Media: mantenimiento y sincronización. No se observó un fallo de ejecución crítico ni se afirma que las duplicaciones actuales tengan valores distintos.

| ID | Severidad | Hallazgo | Acción propuesta |
|---|---|---|---|
| ARQ-01 | Alta | Costos iniciales Infinity y Time duplicados entre plantilla de jugador y clases de dominio | Una tabla canónica por familia, usada al crear y reiniciar una partida |
| ARQ-02 | Alta | Reglas de progresión y gasto ejecutadas desde componentes Vue | Comandos del motor con validación y aplicación en el dominio |
| ARQ-03 | Alta | Fórmula de multiplicador por compras y lista de logros replicadas entre simulación y desglose | Motor devuelve desglose de factores, la interfaz lo muestra |
| ARQ-04 | Media | Núcleo acoplado a interfaz y símbolos globales | Adaptadores y dependencias explícitas; no eliminar globales de golpe |
| ARQ-05 | Media | Estado centralizado, con mutaciones dispersas | Registrar propietarios, limitar escrituras por dominio, probar invariantes |
| ARQ-06 | Media / no verificable extremo a extremo | Contrato de sincronización de precios cliente/backend | Establecer autoridad y validación del backend si se dispone de él; no auditado |

### ARQ-01 — parámetros duplicados confirmados

[`src/core/player.js:19-30`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/player.js#L19-L30) define 8 costos Infinity y 8 Time en la plantilla inicial. [`src/core/dimensions/infinity-dimension.js:57-59`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/dimensions/infinity-dimension.js#L57-L59) y [`src/core/dimensions/time-dimension.js:144-145`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/dimensions/time-dimension.js#L144-L145) los definen nuevamente. Los resets consumen los costos de dominio: [`src/core/dimensions/infinity-dimension.js:235-240`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/dimensions/infinity-dimension.js#L235-L240) y [`src/core/dimensions/time-dimension.js:36-41`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/dimensions/time-dimension.js#L36-L41).

| Familia | Niveles | Valores repetidos |
|---|---:|---|
| Infinity | 8 | 1e8, 1e9, 1e10, 1e20, 1e140, 1e200, 1e250, 1e280 |
| Time | 8 | 1, 5, 1e2, 1e3, 1e2350, 1e2650, 1e3000, 1e3350 |

Las tablas coinciden hoy. Cambiar una sola definición en el futuro puede generar diferencia entre una partida nueva y un reinicio. La solución es reutilizar un dato canónico, no eliminar la variable de costo actual del jugador: esta última representa estado dinámico legítimo.

### ARQ-02 — interfaz con autoridad de dominio

- [`src/components/tabs/time-studies/EnslavedTimeStudy.vue:39-44`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/components/tabs/time-studies/EnslavedTimeStudy.vue#L39-L44): verifica elegibilidad, marca estudio secreto, concede progreso y añade moneda.
- [`src/components/tabs/celestial-v/VTab.vue:130-138`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/components/tabs/celestial-v/VTab.vue#L130-L138): compra con Perk Points, aumenta reducción y procesa desbloqueos.

La UI debería enviar comandos como `claimSecretStudy` o `reduceGoal` (nombres propuestos); el subsistema debe validar, ejecutar y devolver una proyección. No se afirma que sean vulnerabilidades; son violaciones del estándar de separación.

### ARQ-03 — fórmula y desglose redundantes

[`src/core/dimensions/antimatter-dimension.js:91-102`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/dimensions/antimatter-dimension.js#L91-L102) selecciona continuum o floor(bought/10) y eleva el multiplicador por diez compras a dicho exponente. [`src/core/secret-formula/multiplier-tab/antimatter-dimensions.js:62-76`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/secret-formula/multiplier-tab/antimatter-dimensions.js#L62-L76) repite la selección y la potencia para el desglose. Además, diez IDs de logros (48, 56, 65, 72, 73, 74, 76, 84, 91, 92) figuran en ambas listas: [`src/core/dimensions/antimatter-dimension.js:17-36`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/dimensions/antimatter-dimension.js#L17-L36) y [`src/core/secret-formula/multiplier-tab/antimatter-dimensions.js:115-129`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/secret-formula/multiplier-tab/antimatter-dimensions.js#L115-L129). No se comprobó divergencia actual. Conviene compartir la fuente de factores y exponer el desglose, preservando el orden y semántica Decimal.

### ARQ-04 — acoplamiento bidireccional

[`src/core/player.js:1-12`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/player.js#L1-L12) importa definiciones de interfaz antes de inicializar window.player. [`src/core/autobuyers/autobuyer.js:143-151`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/autobuyers/autobuyer.js#L143-L151) combina compra, mutación, logros y GameUI.update(). [`src/core/secret-formula/script-templates.js:1`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/secret-formula/script-templates.js#L1) importa una definición de componentes. [`src/merge-globals.js:1-45`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/merge-globals.js#L1-L45) integra módulos en window. Los módulos ui y modal son adaptadores, por lo cual su dependencia de UI no es necesariamente defecto. La métrica léxica no equivale a número de ciclos.

### ARQ-05 — estado central y autoridad dispersa

[`src/core/player.js:9-12`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/player.js#L9-L12) constituye la partida en memoria. [`src/core/currency.js:199-202`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/currency.js#L199-L202) y [`src/core/currency.js:270-274`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/currency.js#L270-L274) son fachadas de los mismos campos; no duplican saldo. [`src/core/storage/storage.js:423-466`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/storage/storage.js#L423-L466) carga o reemplaza el objeto activo. [`src/core/cache.js:24-33`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/cache.js#L24-L33) memoriza cálculos; una caché derivada o respaldo no constituye otra SSOT siempre que no sea una autoridad independiente y su invalidación sea correcta. Debe verificarse por pruebas. Los casos ARQ-02 demuestran escrituras fuera del dueño ideal. No se concluye que cada uso de player sea incorrecto.

### ARQ-06 — coordinación con backend no auditado

[`src/core/secret-formula/shop-purchases.js:1-10`](https://github.com/IvarK/AntimatterDimensionsSourceCode/blob/5409e320cecef96a917cca1dfb68f1f183e499ca/src/core/secret-formula/shop-purchases.js#L1-L10) documenta explícitamente que los cambios de costo deben reflejarse en el backend. El backend no está disponible en el alcance; no se puede certificar cuál es la fuente efectiva ni si existe divergencia. No experimentar con compras reales.

## 6. Mapa de autoridad — estado actual y objetivo

| Dominio | Propietario actual identificado | Propietario objetivo |
|---|---|---|
| Estado de partida | player + escrituras de subsistemas y UI | Estado del motor, comandos por dominio |
| Costos base de dimensiones | Plantilla player + clases Infinity/Time | Datos canónicos por familia |
| Producción y multiplicadores | Clases de dimensiones y desglose | Fórmula única por dominio, desglose derivado |
| Escalamiento matemático | core/math.js + reglas específicas | Utilidades generales y especializaciones puras |
| Avance temporal | src/game.js y subsistemas | Motor de tiempo y coordinación |
| Logros, estudios, desafíos, mejoras | GameDatabase + mecánicas | Registros por dominio y sistemas de ejecución |
| Persistencia | core/storage | Adaptador de guardado con migraciones |
| Vista | Vue + reglas puntuales | Proyecciones y comandos |
| Precios comerciales | shopPurchases y backend no visible | Autoridad contractual por verificar |

## 7. Arquitectura objetivo para proyectos propios del laboratorio

La siguiente es una **propuesta de arquitectura para experimentos**, no una descripción del estado actual ni autorización para reorganizar código. Reutilizar los módulos ya existentes, sin renombrar masivamente ni crear carpetas vacías por jerarquía estética.

```text
src/
├── datos/               # parámetros canónicos e IDs por dominio
├── formulas/            # funciones matemáticas sin mutaciones
│   ├── generales/
│   └── dominios/
│       ├── produccion/
│       ├── costos/
│       └── progresion/
├── sistemas/            # reglas, comandos y escrituras autorizadas
│   ├── dimensiones/
│   ├── automatizacion/
│   └── progresion/
├── motor/               # reloj, estado, orquestación y proyecciones
├── adaptadores/         # persistencia, plataforma y servicios
├── interfaz/           # proyecciones, intención del usuario
└── pruebas/             # invariantes y comparaciones deterministas
```

Flujo de dependencias: interfaz/adaptadores → API del motor → sistemas → fórmulas/datos. El estado fluye hacia fuera por proyecciones; la intención entra por comandos. Las fórmulas no importan la interfaz ni mutan estado. En proyectos que usan Worker, este mantiene autoridad del estado; en este benchmarking no se exige migrar a Worker antes de medir necesidad.

Jerarquía de modificación:
1. General: una regla compartida por todas las familias.
2. Dominio/familia: configuración o especialización de una regla.
3. Subsistema: costos, producción, automatización u otro comportamiento.
4. Elemento: parámetros específicos de un nivel o entidad.
5. Excepción: explícita, identificada y probada, no copia de toda la regla.
Un cambio en una dimensión no debe afectar a otras salvo que se solicite; un cambio global debe alcanzar a todos los consumidores previstos.

## 8. Plan de corrección propuesto y aceptación

| Orden | Paquete | Criterio verificable |
|---|---|---|
| P0 | Congelación y línea base | Hash de benchmarking intacto; escenarios reproducibles y resultados exactos registrados |
| P1 | Inventario de fórmulas, parámetros y propietarios | Cada símbolo crítico tiene dueño e índice sin redefiniciones independientes |
| P2 | Centralizar los dos costos base | Crear partida y reset arrancan del mismo dato; 16 valores canónicos, no 32 definiciones |
| P3 | Unificar factores y desglose | Salidas de multiplicadores y desglose coinciden con la línea base para casos representativos; incluye continuum y logros |
| P4 | Extraer comandos de los dos casos Vue | UI no consume moneda ni muta progreso en esos casos; éxito, rechazo y repetición probados |
| P5 | Reducir acoplamiento e instrumentar estado | Sistemas ejecutables sin renderer para escenarios seleccionados; guardado, migraciones, caché y ticks verificados |

Cada intervención debe ser pequeña, revisable y reversible. Antes de reestructurar, probar partidas nuevas, niveles de ambas familias, resets, compras, automatización, progreso offline y guardado/carga. Comparar con la misma versión del benchmark, estados iniciales, reloj/semillas controlados si aplican y precisión Decimal. No cambiar balance, contenido, presentación ni comportamiento como efecto colateral. Una divergencia no explicada bloquea la aceptación. No declarar pruebas superadas hasta ejecutarlas.

Regla documental: Benchmarking queda congelado; los informes pertenecen a Investigacion/Auditorias, estudios y modelos a sus directorios correspondientes; futuras intervenciones originales y autorizadas deben aislarse de la referencia y preservar las condiciones de licencia. Este informe no modifica ni ejecuta ninguna de las copias del juego.

## 9. Conclusión

Antimatter Dimensions es una referencia útil de jerarquía, clases y crecimiento incremental. No es un modelo perfecto de independencia entre simulación y presentación ni de autoridad única de parámetros. La prioridad no es rehacer la estructura completa: es identificar propietarios, demostrar equivalencia y cerrar las duplicaciones y rutas de escritura comprobadas antes de diseñar experimentos.
