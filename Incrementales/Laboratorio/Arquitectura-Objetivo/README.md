# Arquitectura objetivo — Laboratorio

Estructura de trabajo para proyectos incrementales originales, derivada de las auditorías y del plan maestro. Cada carpeta existe físicamente en Git gracias a una guía de responsabilidad.

## Regla de trabajo

- `../Antimatter-Dimensions/`: copia de estudio existente, intacta.
- `../../Benchmarking/Antimatter-Dimensions/`: referencia congelada.
- `src/`: biblioteca inicial de utilidades genéricas y contratos originales, aislada del juego de estudio.
- [Mapa de incorporación](MAPA-DE-INCORPORACION.md): rutas y propietarios para estudiar los módulos existentes, no una receta para replicar el juego.
- [PMA-01](../../Investigacion/PMA-01-Plan-Maestro-Arquitectura.md): contrato de arquitectura.
- [REF-01](../../Investigacion/Pruebas-de-referencia/REF-01-Informe-Linea-Base.md): línea base.

## Fases

1. Estructura física y guías: preparada.
2. Inventario de referencias y asignación de propietario: mapa inicial, no exhaustivo.
3. Incorporación selectiva de código autorizado o implementación original de utilidades y reglas: primera incorporación INC-01 completada (2 utilidades MIT adaptadas y 7 módulos originales; 23 pruebas aprobadas). Continuar por incrementos, no crear una reproducción jugable de la referencia.
4. Validación de contratos, integración y regresión: 23 pruebas locales aprobadas en INC-01; P1 integral del juego de estudio permanece bloqueado.

La jerarquía general→particular se expresa mediante datos, fórmulas y sistemas con responsables claros, no copiando reglas entre carpetas. Separar parámetros de estado y de transiciones. Prohibido pegar un mismo módulo ejecutable en varias ubicaciones. Si un archivo mezcla responsabilidades, identificar sus símbolos y dependencias antes de extraer nada; mantener sus referencias al original y verificar las pruebas. Bibliotecas y activos externos no se trasladan sin autorización y licencias correspondientes.

## Arbol

```text
src/
  datos/generales/
  datos/dominios/economia/
  datos/dominios/produccion/
  datos/dominios/progresion/
  datos/dominios/automatizacion/
  formulas/generales/
  formulas/dominios/economia/
  formulas/dominios/produccion/
  formulas/dominios/progresion/
  formulas/dominios/tiempo/
  formulas/dominios/probabilidades/
  sistemas/economia/recursos/
  sistemas/economia/costos/
  sistemas/economia/compras/
  sistemas/produccion/unidades/
  sistemas/produccion/multiplicadores/
  sistemas/progresion/niveles/
  sistemas/progresion/prestigio/
  sistemas/progresion/desbloqueos/
  sistemas/automatizacion/politicas/
  sistemas/automatizacion/ejecucion/
  motor/estado/
  motor/comandos/
  motor/tiempo/
  motor/simulacion/
  adaptadores/persistencia/
  adaptadores/plataforma/
  adaptadores/servicios/
  interfaz/proyecciones/
  interfaz/componentes/
  interfaz/acciones/
  pruebas/unitarias/
  pruebas/contratos/
  pruebas/integracion/
  pruebas/regresion/
```

**No es un build de juego.** Esta estructura no modifica ninguna de las dos copias existentes ni se presenta como código funcionando. El gate P1 permanece abierto.

## Primera incorporación

[INC-01 — informe y procedencia](INC-01-Incorporacion.md) · [Registro SSOT](REGISTRO-SSOT-01.md). Ejecutar `npm test` desde este directorio con Node v24.24.0. No requiere instalar dependencias. El paquete no es una implementación jugable.
