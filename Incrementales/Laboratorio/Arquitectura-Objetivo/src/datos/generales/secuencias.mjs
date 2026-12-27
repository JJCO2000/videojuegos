// Adaptado de Array.range, Antimatter Dimensions (MIT, copyright 2017 IvarK).
// LICENSE-UPSTREAM-MIT. Se evita modificar Array y se añade contrato de entrada.
import { enteroNatural } from './validacion.mjs';
export const LIMITE_SECUENCIA = 100_000;
export function rango(inicio, cantidad) {
  enteroNatural(inicio, 'inicio');
  enteroNatural(cantidad, 'cantidad', LIMITE_SECUENCIA);
  if (cantidad && (cantidad - 1) > Number.MAX_SAFE_INTEGER - inicio) throw new RangeError('Rango fuera de enteros seguros');
  return [...Array(cantidad).keys()].map(i => i + inicio);
}
