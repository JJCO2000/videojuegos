// Comando original: todos los consumidores usan la misma transición de compra.
import { naturalExacto, enteroNatural, registroSimple } from '../../../datos/generales/validacion.mjs';
import { costoLote, maxComprable, LIMITE_COMPRAS } from '../../../formulas/dominios/economia/costo-geometrico.mjs';
function estadoValido(estado) {
  registroSimple(estado, 'estado');
  naturalExacto(estado.saldo, 'saldo');
  enteroNatural(estado.compradas, 'compradas', LIMITE_COMPRAS);
}
function copia(estado) {
  return Object.freeze({ saldo: estado.saldo, compradas: estado.compradas });
}
export function comprar(estado, parametros, cantidad) {
  estadoValido(estado);
  registroSimple(parametros, 'parámetros');
  const costo = costoLote(parametros.costoBase, parametros.factorCosto, estado.compradas, cantidad);
  if (cantidad === 0) return Object.freeze({ aceptada: false, motivo: 'cantidad-cero', estado: copia(estado) });
  if (costo > estado.saldo) return Object.freeze({ aceptada: false, motivo: 'fondos-insuficientes', estado: copia(estado) });
  return Object.freeze({ aceptada: true, cantidad, costo, estado: Object.freeze({ saldo: estado.saldo - costo, compradas: estado.compradas + cantidad }) });
}
export function comprarMaximo(estado, parametros, limiteAdicional) {
  estadoValido(estado);
  registroSimple(parametros, 'parámetros');
  return comprar(estado, parametros, maxComprable(estado.saldo, parametros.costoBase, parametros.factorCosto, estado.compradas, limiteAdicional));
}
