function scaleRem(remValue: string) {
  if (remValue === '0rem') {
    return '0rem';
  }

  return `calc(${remValue} * var(--mantine-scale))`;
}

const COLOR_FUNCTION_REGEX = /(?:^|[^\w-])(?:rgba?|hsla?|hwb|(?:ok)?lab|(?:ok)?lch|color)$/i;

function splitOutsideColors(value: string, separator: ',' | ' ') {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;

  for (let i = 0; i < value.length; i += 1) {
    if (value[i] === '(' && (depth > 0 || COLOR_FUNCTION_REGEX.test(value.slice(0, i)))) {
      depth += 1;
    } else if (value[i] === ')' && depth > 0) {
      depth -= 1;
    } else if (value[i] === separator && depth === 0) {
      parts.push(value.slice(start, i));
      start = i + 1;
    }
  }

  parts.push(value.slice(start));
  return parts;
}

function createConverter(units: string, { shouldScale = false } = {}) {
  function converter(value: unknown): string {
    if (value === 0 || value === '0') {
      return `0${units}`;
    }

    if (typeof value === 'number') {
      const val = `${value / 16}${units}`;
      return shouldScale ? scaleRem(val) : val;
    }

    if (typeof value === 'string') {
      // Number("") === 0 so exit early
      if (value === '') {
        return value;
      }

      if (value.startsWith('calc(') || value.startsWith('clamp(') || value.includes('rgba(')) {
        return value;
      }

      const commaParts = splitOutsideColors(value, ',');
      if (commaParts.length > 1) {
        return commaParts.map((val) => converter(val)).join(',');
      }

      const spaceParts = splitOutsideColors(value, ' ');
      if (spaceParts.length > 1) {
        return spaceParts.map((val) => converter(val)).join(' ');
      }

      const replaced = value.replace('px', '');
      if (!Number.isNaN(Number(replaced))) {
        const val = `${Number(replaced) / 16}${units}`;
        return shouldScale ? scaleRem(val) : val;
      }
    }

    return value as string;
  }

  return converter;
}

export const rem = createConverter('rem', { shouldScale: true });
export const em = createConverter('em');
