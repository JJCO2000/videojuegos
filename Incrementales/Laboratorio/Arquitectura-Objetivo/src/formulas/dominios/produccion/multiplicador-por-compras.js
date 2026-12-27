// Única definición del factor de compras usado en producción y desglose.
export function antimatterPurchaseMultiplier(decimalType, continuumActive, dimension, getMultiplier) {
  const exponent = continuumActive ? dimension.continuumValue : Math.floor(dimension.bought / 10);
  return decimalType.pow(getMultiplier(), exponent);
}
