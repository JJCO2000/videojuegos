# Arquitectura objetivo — Laboratorio

Copia de estudio clasificada por subsistema. Se copiaron 739 archivos existentes (738 archivos de código/configuración y LICENSE), usando sus blobs Git originales. No se reescribió su contenido ni se cambiaron imports, balance, fórmulas o funcionalidades. No se añadieron módulos de implementación nuevos. No se copiaron imágenes, fuentes, música, video ni otros recursos no-code.

- `../Antimatter-Dimensions/`: copia de estudio original intacta.
- `../../Benchmarking/Antimatter-Dimensions/`: referencia congelada intacta.
- `src/`: archivos clasificados por la responsabilidad principal de cada archivo.
- [Mapa de incorporación](MAPA-DE-INCORPORACION.md): correspondencia de clasificación.
- [PMA-01](../../Investigacion/PMA-01-Plan-Maestro-Arquitectura.md): plan de referencia.

La clasificación preserva cada archivo entero; no separa archivos mixtos ni cambia dependencias. No es un proyecto ejecutable reconfigurado: los imports siguen siendo los del original. No se afirma que la reorganización por sí sola cumpla SSOT ni que supere las pruebas de integración.

## SSOT-01 — Cambio limitado

Por instrucción expresa, se centralizaron únicamente las duplicaciones verificadas de costos iniciales (16), factor de compras, lista de logros compartidos (10 IDs) y requisito de desbloqueo (nivel y rareza). Se conservaron Decimal, valores, orden de efectos y presentación del requisito en las pruebas aisladas; no se cambió la organización, interfaz ni el comportamiento deseado. Las seis fuentes consumidoras son las únicas modificadas; tres fuentes canónicas y una prueba de contrato son nuevas. 

Prueba: `node --test src/pruebas/contratos/ssot.test.cjs` con Node v24.24.0; **8/8** aprobadas. La prueba usa AST y stubs para aislar código, no ejecuta el juego completo ni certifica la precisión de Decimal. La clasificación aún conserva imports legacy sin resolver. No se cambió la cardinalidad dispersa ni la autoridad de las transiciones donde existe ambigüedad semántica; no se certifica SSOT global. Benchmarking y Antimatter-Dimensions en Laboratorio siguen intactos.
