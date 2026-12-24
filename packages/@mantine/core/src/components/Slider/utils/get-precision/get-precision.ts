export function getPrecision(...values: number[]) {
  return values.reduce((precision, value) => {
    if (!value || Number.isInteger(value)) {
      return precision;
    }

    const [coefficient, exponent = '0'] = value.toString().split('e');
    const decimals = coefficient.split('.')[1]?.length ?? 0;
    return Math.max(precision, Math.min(100, decimals - Number(exponent)));
  }, 0);
}
