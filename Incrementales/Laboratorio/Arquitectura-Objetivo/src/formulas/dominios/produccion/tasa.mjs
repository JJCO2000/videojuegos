// Utilidad original. Producción exacta en unidades enteras con resto de milésimas.
// Misma partición temporal -> mismos resultados; también se conserva el resto entre ticks.
import { enteroNatural, naturalExacto } from '../../../datos/generales/validacion.mjs';
const MS_POR_SEGUNDO = 1000n;
export function validarResto(resto) {
  naturalExacto(resto, 'resto');
  if (resto >= MS_POR_SEGUNDO) throw new RangeError('resto fuera del intervalo [0,1000)');
  return resto;
}
export function produccionPorTiempo(tasaPorSegundo, ms, resto = 0n) {
  naturalExacto(tasaPorSegundo, 'tasaPorSegundo');
  enteroNatural(ms, 'ms');
  validarResto(resto);
  const acumulado = tasaPorSegundo * BigInt(ms) + resto;
  return Object.freeze({ cantidad: acumulado / MS_POR_SEGUNDO, resto: acumulado % MS_POR_SEGUNDO });
}
