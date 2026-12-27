# Arquitectura objetivo — Laboratorio

Estructura de trabajo para proyectos incrementales originales, derivada de las auditorías y del plan maestro. Cada carpeta existe físicamente en Git gracias a una guía de responsabilidad.

## Regla de trabajo

- `../Antimatter-Dimensions/`: copia de estudio existente, intacta.
- `../../Benchmarking/Antimatter-Dimensions/`: referencia congelada.
- `src/`: estructura objetivo, sin código de juego copiado aún.
- [Mapa de incorporación](MAPA-DE-INCORPORACION.md): rutas y propietarios para estudiar los módulos existentes, no una receta para replicar el juego.
- [PMA-01](../../Investigacion/PMA-01-Plan-Maestro-Arquitectura.md): contrato de arquitectura.
- [REF-01](../../Investigacion/Pruebas-de-referencia/REF-01-Informe-Linea-Base.md): línea base.

## Fases

1. Estructura física y guías: preparada.
2. Inventario de referencias y asignación de propietario: mapa inicial, no exhaustivo.
3. Incorporación selectiva de código autorizado o implementación original de utilidades y reglas: pendiente; revisar licencia, dependencias, tests y alcance por módulo. No crear una reproducción jugable de la referencia.
4. Validación de contratos, integración y regresión: pendiente; P1 integral bloqueado por dependencias.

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
