// Utilidad original. Precio en unidades enteras exactas; sin valores de balance.
import { enteroNatural, naturalExacto, factorEntero } from '../../../datos/generales/validacion.mjs';
export const LIMITE_COMPRAS = 10_000;
function validar(base, factor, compradas, cantidad) {
  naturalExacto(base, 'costoBase');
  factorEntero(factor);
  enteroNatural(compradas, 'compradas', LIMITE_COMPRAS);
  enteroNatural(cantidad, 'cantidad', LIMITE_COMPRAS - compradas);
}
export function costoLote(base, factor, compradas, cantidad) {
  validar(base, factor, compradas, cantidad);
  if (cantidad === 0 || base === 0n) return 0n;
  const n = BigInt(cantidad);
  if (factor === 1n) return base * n;
  return base * factor ** BigInt(compradas) * (factor ** n - 1n) / (factor - 1n);
}
export function costoUnidad(base, factor, compradas) {
  return costoLote(base, factor, compradas, 1);
}
export function maxComprable(saldo, base, factor, compradas, limiteAdicional) {
  naturalExacto(saldo, 'saldo');
  validar(base, factor, compradas, limiteAdicional);
  let a = 0, b = limiteAdicional;
  while (a < b) {
    const m = a + Math.ceil((b - a) / 2);
    if (costoLote(base, factor, compradas, m) <= saldo) a = m;
    else b = m - 1;
  }
  return a;
}
