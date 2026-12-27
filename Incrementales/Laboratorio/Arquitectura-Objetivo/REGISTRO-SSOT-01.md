# Registro de autoridad — INC-01

Cada fila identifica el propietario ejecutable. El registro es documentación de trazabilidad; no duplica valores de balance.

| ID | Símbolos / contrato | Propietario único | Consumidores |
|---|---|---|---|
| TYPE-01 | enteroNatural, naturalExacto, idEstable, registroSimple, factorEntero | src/datos/generales/validacion.mjs | catálogo, secuencia, costos, tasa, comandos |
| SEQ-01 | rango, LIMITE_SECUENCIA | src/datos/generales/secuencias.mjs | catálogo |
| FAM-01 | crearCatalogo, precedencia, cardinalidad y fuentes | src/datos/dominios/produccion/familias.mjs | sistema de unidades, proyección |
| RNG-01 | xorshift32Update, siguienteAleatorio | src/formulas/dominios/probabilidades/xorshift32.mjs | consumidor futuro, pruebas |
| COST-01 | costoLote, costoUnidad, maxComprable, LIMITE_COMPRAS | src/formulas/dominios/economia/costo-geometrico.mjs | comando compra |
| TIME-01 | produccionPorTiempo, validarResto, conversión ms→s | src/formulas/dominios/produccion/tasa.mjs | sistema de unidades |
| BUY-01 | comprar, comprarMaximo | src/sistemas/economia/compras/compra.mjs | futuro motor; pruebas |
| PROD-01 | crearEstadoFamilia, avanzarFamilia, validarCorrespondencia | src/sistemas/produccion/unidades/estado-unidades.mjs | futuro motor, proyección |
| VIEW-01 | proyectarFamilia | src/interfaz/proyecciones/familia.mjs | futura interfaz, pruebas |

No hay valores compartidos por coincidencia numérica, ni fórmula copiada en la proyección. El resultado de maxComprable se entrega al mismo comando comprar. Costo dinámico se deriva de parámetros y contador, no de una segunda tabla. El catálogo resuelve defaults y excepciones una vez al construir una descripción inmutable. El usuario del motor futuro es responsable de sustituir el estado retornado atómicamente; no se ha introducido un almacén global ni persistencia. Las dos utilidades adaptadas de MIT son genéricas; el código de referencia conserva su propia versión intacta y no participa en el runtime de esta biblioteca.
