export function charIsNumber(char?: string) {
  return /\d/.test(char ?? '');
}

export function escapeRegExp(str: string) {
  return str.replace(/[-[\]/{}()*+?.\\^$|]/g, '\\$&');
}

export function getThousandsGroupRegex(thousandsGroupStyle: string) {
  switch (thousandsGroupStyle) {
    case 'lakh':
      return /(\d+?)(?=(\d\d)+(\d)(?!\d))(\.\d+)?/g;
    case 'wan':
      return /(\d)(?=(\d{4})+(?!\d))/g;
    case 'thousand':
    default:
      return /(\d)(?=(\d{3})+(?!\d))/g;
  }
}

export function applyThousandSeparator(
  str: string,
  thousandSeparator: string,
  thousandsGroupStyle: string
) {
  const thousandsGroupRegex = getThousandsGroupRegex(thousandsGroupStyle);
  let index = str.search(/[1-9]/);
  index = index === -1 ? str.length : index;
  return (
    str.substring(0, index) +
    str.substring(index, str.length).replace(thousandsGroupRegex, `$1${thousandSeparator}`)
  );
}

export function splitDecimal(numStr: string, allowNegative: boolean = true) {
  const hasNegation = numStr[0] === '-';
  const addNegation = hasNegation && allowNegative;
  const parts = numStr.replace('-', '').split('.');
  const beforeDecimal = parts[0];
  const afterDecimal = parts[1] || '';

  return {
    beforeDecimal,
    afterDecimal,
    hasNegation,
    addNegation,
  };
}

export function fixLeadingZero(numStr: string) {
  if (!numStr) {
    return numStr;
  }
  const isNegative = numStr[0] === '-';
  const parts = (isNegative ? numStr.slice(1) : numStr).split('.');
  const beforeDecimal = parts[0].replace(/^0+/, '') || '0';
  const afterDecimal = parts[1] || '';

  return `${isNegative ? '-' : ''}${beforeDecimal}${afterDecimal ? `.${afterDecimal}` : ''}`;
}

export function limitToScale(numStr: string, scale: number, fixedDecimalScale: boolean) {
  const digits = numStr.slice(0, Math.max(0, scale));
  return fixedDecimalScale ? digits.padEnd(scale, '0') : digits;
}

export function toNumericString(num: number) {
  const [coefficient, exponent] = Math.abs(num).toString().split('e');
  if (!exponent) {
    return String(num);
  }

  const digits = coefficient.replace('.', '');
  const decimalIndex = 1 + Number(exponent);
  const sign = num < 0 ? '-' : '';
  if (decimalIndex <= 0) {
    return `${sign}0.${'0'.repeat(-decimalIndex)}${digits}`;
  }
  if (decimalIndex >= digits.length) {
    return sign + digits.padEnd(decimalIndex, '0');
  }
  return `${sign}${digits.slice(0, decimalIndex)}.${digits.slice(decimalIndex)}`;
}

export function roundToPrecision(numStr: string, scale: number, fixedDecimalScale: boolean) {
  if (['', '-'].indexOf(numStr) !== -1) {
    return numStr;
  }

  const shouldHaveDecimalSeparator = (numStr.indexOf('.') !== -1 || fixedDecimalScale) && scale;
  const { beforeDecimal, afterDecimal, hasNegation } = splitDecimal(numStr);
  const floatValue = parseFloat(`0.${afterDecimal || '0'}`);
  const floatValueStr =
    afterDecimal.length <= scale ? `0.${afterDecimal}` : floatValue.toFixed(scale);
  const roundedDecimalParts = floatValueStr.split('.');
  let intPart = beforeDecimal;

  if (beforeDecimal && Number(roundedDecimalParts[0])) {
    intPart = beforeDecimal
      .split('')
      .reverse()
      .reduce((roundedStr, current, idx) => {
        if (roundedStr.length > idx) {
          return (
            (Number(roundedStr[0]) + Number(current)).toString() +
            roundedStr.substring(1, roundedStr.length)
          );
        }
        return current + roundedStr;
      }, roundedDecimalParts[0]);
  }

  const decimalPart = limitToScale(roundedDecimalParts[1] || '', scale, fixedDecimalScale);
  const negation = hasNegation ? '-' : '';
  const decimalSeparator = shouldHaveDecimalSeparator ? '.' : '';
  return `${negation}${intPart}${decimalSeparator}${decimalPart}`;
}

export function getDefaultChangeMeta(value: string) {
  return {
    from: {
      start: 0,
      end: 0,
    },
    to: {
      start: 0,
      end: value.length,
    },
    lastValue: '',
  };
}
