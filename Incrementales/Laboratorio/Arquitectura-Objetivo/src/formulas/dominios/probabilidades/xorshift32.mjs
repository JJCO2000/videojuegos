// Adaptado del xorshift32Update genérico, Antimatter Dimensions (MIT, copyright 2017 IvarK).
// LICENSE-UPSTREAM-MIT. Estado explícito; sin window ni Math.random.
function semillaValida(estado) {
  if (!Number.isInteger(estado) || estado === 0 || estado < -2147483648 || estado > 4294967295) {
    throw new RangeError('La semilla debe ser un entero no nulo representable en 32 bits');
  }
  return estado | 0;
}
export function xorshift32Update(estado) {
  estado = semillaValida(estado);
  estado ^= estado << 13;
  estado ^= estado >>> 17;
  estado ^= estado << 5;
  return estado;
}
export function siguienteAleatorio(estado) {
  const nuevoEstado = xorshift32Update(estado);
  return Object.freeze({ estado: nuevoEstado, valor: nuevoEstado * 2.3283064365386963e-10 + 0.5 });
}
