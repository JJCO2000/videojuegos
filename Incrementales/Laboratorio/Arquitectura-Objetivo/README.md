# Arquitectura objetivo — Laboratorio

## Índice interno y registro de cambios
- [Recursos visuales y auditivos](src/recursos/README.md): catálogo, subdirectorios e inventario de faltantes.
- [Bitácora de intervenciones](src/recursos/REGISTRO-INTERVENCIONES.md): distinguir modificaciones permanentes, temporales y pendientes.
- [Mapa de incorporación](MAPA-DE-INCORPORACION.md): correspondencia original-clasificado.
- [PMA-01](../../Investigacion/PMA-01-Plan-Maestro-Arquitectura.md): plan de referencia.

## Estado de la arquitectura
Copia de estudio clasificada por subsistema; la fase inicial incorporó 739 archivos (738 de código/configuración y LICENSE) y excluyó los recursos no-code. Posteriormente se autorizaron modificaciones SSOT específicas, la corrección P0.1 de 809 referencias internas y las correcciones de configuración P0.2. No se incorporó ningún recurso visual o auditivo original del juego ni sustituto. Los directorios hermanos permanecen congelados:
- ../Antimatter-Dimensions/: copia de estudio original intacta.
- ../../Benchmarking/Antimatter-Dimensions/: referencia congelada intacta.

La compilación diagnóstica en GitHub Actions había finalizado con exclusiones temporales explícitas (10 rutas CSS), pero la compilación completa y la ejecución real no están certificadas. El catálogo registra faltantes y decisiones futuras sin reproducir recursos. La arquitectura no certifica SSOT global. Deudas de cardinalidad y autoridad de transiciones siguen pendientes.

## Verificación
Desde Arquitectura-Objetivo: node --test src/pruebas/contratos/*.test.cjs. Los contratos aislados no ejecutan una partida ni certifican la precisión completa de Decimal. Consultar los informes de auditoría en ../../Investigacion/Auditorias/.
