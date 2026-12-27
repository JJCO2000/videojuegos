// Fuente única de los costos iniciales de las familias Infinity y Time.
// Los exponentes Infinity conservan la representación numérica y Decimal de cada consumidor.
const INFINITY_BASE_EXPONENTS = Object.freeze([8, 9, 10, 20, 140, 200, 250, 280]);
const TIME_BASE_KEYS = Object.freeze(["D1", "D5", "E2", "E3", "E2350", "E2650", "E3000", "E3350"]);

export function infinityBaseCostNumber(tier) {
  return Number(`1e${INFINITY_BASE_EXPONENTS[tier - 1]}`);
}

export function infinityBaseCost(tier, constants) {
  return constants[`E${INFINITY_BASE_EXPONENTS[tier - 1]}`];
}

export function timeBaseCost(tier, constants) {
  return constants[TIME_BASE_KEYS[tier - 1]];
}
