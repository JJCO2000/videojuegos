// Contratos de tipos compartidos: no dependen de estado ni de plataforma.
export function enteroNatural(valor, nombre, maximo = Number.MAX_SAFE_INTEGER) {
  if (!Number.isSafeInteger(valor) || valor < 0 || valor > maximo) {
    throw new RangeError(nombre + ' debe ser un entero entre 0 y ' + maximo);
  }
  return valor;
}
export function naturalExacto(valor, nombre) {
  if (typeof valor !== 'bigint' || valor < 0n) throw new TypeError(nombre + ' debe ser BigInt no negativo');
  return valor;
}
export function idEstable(valor, nombre) {
  if (typeof valor !== 'string' || !/^[a-z][a-z0-9_-]*$/.test(valor)) {
    throw new TypeError(nombre + ' debe ser un identificador estable');
  }
  return valor;
}
export function registroSimple(valor, nombre) {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor) ||
      ![Object.prototype, null].includes(Object.getPrototypeOf(valor))) {
    throw new TypeError(nombre + ' debe ser un registro');
  }
  return valor;
}

export function factorEntero(valor, nombre = 'factorCosto') {
  naturalExacto(valor, nombre);
  if (valor < 1n) throw new RangeError(nombre + ' debe ser >= 1');
  return valor;
}
