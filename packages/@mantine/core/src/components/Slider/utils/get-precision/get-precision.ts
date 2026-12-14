export function getPrecision(step: number) {
  const [coefficient, exponent = '0'] = step.toString().split('e');
  const decimalPlaces = coefficient.split('.')[1]?.length ?? 0;
  return Math.min(100, Math.max(0, decimalPlaces - Number(exponent)));
}
