# XLIV — Cartera de construcción y pagos por etapas

Experimento aislado. No es regla activa, no se importa al build ni modifica probabilidades. Reutiliza `formulas.cjs` de XL; `cartera_formulas.cjs` contiene cálculos deterministas, `cartera_adapter.cjs` conecta temporalmente el motor compilado mediante anclas verificadas, `cartera_simular.cjs` ejecuta simulaciones, `cartera_test.cjs` comprueba casos numéricos y dirigidos, `cartera_resultados.json` contiene datos y agregados. Las relaciones exportadas son de laboratorio, no imágenes ni eventos operativos. `cartera_base.json` fija hashes de la fuente y fórmulas compartidas.

Reproducir en el commit 971fbc36 con estos archivos experimentales y Node >=22, ejecutar desde C07:

```sh
python3 build.py
node experimentos/expansion-costos-progresivos/cartera_test.cjs "$PWD/pruebas/motor.cjs"
node experimentos/expansion-costos-progresivos/cartera_simular.cjs "$PWD/pruebas/motor.cjs" 15001 12 AHJ
node experimentos/expansion-costos-progresivos/cartera_simular.cjs "$PWD/pruebas/motor.cjs" 15001 12 MNO
node experimentos/expansion-costos-progresivos/cartera_simular.cjs "$PWD/pruebas/motor.cjs" 15101 12 AHN
```

A vigente, H y J históricos, M/J con cartera, N/M con pagos graduales, O/N con protección esencial. Autorización automática 80 inicial y sin reposición, misma heurística de ayuda anterior, mortalidad estándar, 115 ciclos. Compromiso pendiente no equivale a dinero segregado: otras acciones pueden consumir liquidez. La restricción de fondos de O se aplica a pagos de obras, no a todos los gastos. Contabilidad en décimas; avance fraccionario. La heurística no es jugador humano ni estrategia óptima. El control de minerales usa balance de inventarios adicional al balance del motor. No promover N: holdout negativo. H sigue candidata, no balance aprobado. No alcanzar 80–90% de pérdida en P20 no autoriza manipular la mortalidad.
