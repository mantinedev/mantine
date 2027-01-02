import {
  applyThousandSeparator,
  charIsNumber,
  escapeRegExp,
  getDefaultChangeMeta,
  limitToScale,
  splitDecimal,
  roundToPrecision,
  toNumericString,
} from './format-utils';
import type { NumericFormatOptions, ChangeMeta } from './types';

type ResolvedFormatOptions = ReturnType<typeof splitFormatProps>['options'];

export function format(numStr: string, props: ResolvedFormatOptions) {
  const {
    decimalScale,
    fixedDecimalScale,
    prefix = '',
    suffix = '',
    allowNegative,
    thousandSeparator,
    decimalSeparator,
    thousandsGroupStyle = 'thousand',
  } = props;

  if (numStr === '' || numStr === '-') {
    return allowNegative ? numStr : '';
  }

  const hasDecimalSeparator =
    (decimalScale !== 0 && numStr.indexOf('.') !== -1) || (decimalScale && fixedDecimalScale);

  const { beforeDecimal, afterDecimal, addNegation } = splitDecimal(numStr, allowNegative);
  const fraction =
    decimalScale === undefined
      ? afterDecimal
      : limitToScale(afterDecimal, decimalScale, !!fixedDecimalScale);
  const integer =
    thousandSeparator && thousandsGroupStyle !== 'none'
      ? applyThousandSeparator(beforeDecimal, thousandSeparator, thousandsGroupStyle)
      : beforeDecimal;
  return `${addNegation ? '-' : ''}${prefix}${integer}${hasDecimalSeparator ? decimalSeparator : ''}${fraction}${suffix}`;
}

function handleNegation(value: string, allowNegative = true) {
  const negative =
    allowNegative && value.includes('-') && value.indexOf('-') === value.lastIndexOf('-');
  return `${negative ? '-' : ''}${value.replace(/-/g, '')}`;
}

function getNumberRegex(decimalSeparator: string, global: boolean) {
  return new RegExp(`(^-)|[0-9]|${escapeRegExp(decimalSeparator)}`, global ? 'g' : undefined);
}

function isNumericString(val: string, prefix?: string, suffix?: string) {
  return !charIsNumber(prefix) && !charIsNumber(suffix) && !Number.isNaN(Number(val));
}

export function removeFormatting(
  inputValue: string,
  changeMeta: ChangeMeta = getDefaultChangeMeta(inputValue),
  props: ResolvedFormatOptions
) {
  let value = inputValue;
  const { allowNegative, prefix = '', suffix = '', decimalScale } = props;
  const { from, to } = changeMeta;
  let { start, end } = to;
  const { allowedDecimalSeparators, decimalSeparator } = props;

  const isBeforeDecimalSeparator = value[end] === decimalSeparator;

  if (
    charIsNumber(value) &&
    (value === prefix || value === suffix) &&
    changeMeta.lastValue === ''
  ) {
    return value;
  }

  if (end - start === 1 && allowedDecimalSeparators.indexOf(value[start]) !== -1) {
    const separator = decimalScale === 0 ? '' : decimalSeparator;
    value = value.substring(0, start) + separator + value.substring(start + 1, value.length);
  }

  const stripNegation = (value: string, start: number, end: number) => {
    const double = !prefix.startsWith('-') && value.startsWith('--');
    const hasNegation =
      !prefix.startsWith('-') &&
      !double &&
      value.startsWith('-') &&
      !(suffix.startsWith('-') && value.length === suffix.length);
    const offset = double ? 2 : hasNegation ? 1 : 0;
    return { value: value.slice(offset), start: start - offset, end: end - offset, hasNegation };
  };

  const toMetadata = stripNegation(value, start, end);
  const { hasNegation } = toMetadata;
  ({ value, start, end } = toMetadata);

  const {
    start: fromStart,
    end: fromEnd,
    value: lastValue,
  } = stripNegation(changeMeta.lastValue, from.start, from.end);

  const updatedSuffixPart = value.substring(start, end);
  if (
    value.length &&
    lastValue.length &&
    (fromStart > lastValue.length - suffix.length || fromEnd < prefix.length) &&
    !(updatedSuffixPart && suffix.startsWith(updatedSuffixPart))
  ) {
    value = lastValue;
  }

  let startIndex = 0;
  if (value.startsWith(prefix)) {
    startIndex += prefix.length;
  } else if (start < prefix.length) {
    startIndex = start;
  }
  value = value.substring(startIndex);

  end -= startIndex;

  let endIndex = value.length;
  const suffixStartIndex = value.length - suffix.length;

  if (value.endsWith(suffix)) {
    endIndex = suffixStartIndex;
  } else if (end > suffixStartIndex) {
    endIndex = end;
  }

  value = value.substring(0, endIndex);

  value = handleNegation(hasNegation ? `-${value}` : value, allowNegative);

  value = (value.match(getNumberRegex(decimalSeparator, true)) || []).join('');

  const firstIndex = value.indexOf(decimalSeparator);
  value = value.replace(new RegExp(escapeRegExp(decimalSeparator), 'g'), (_, index) => {
    return index === firstIndex ? '.' : '';
  });

  const { beforeDecimal, afterDecimal, addNegation } = splitDecimal(value, allowNegative);

  if (
    to.end - to.start < from.end - from.start &&
    beforeDecimal === '' &&
    isBeforeDecimalSeparator &&
    !parseFloat(afterDecimal)
  ) {
    value = addNegation ? '-' : '';
  }

  return value;
}

export function getCaretBoundary(formattedValue: string, props: NumericFormatOptions) {
  const { prefix = '', suffix = '' } = props;
  const boundaryAry = Array.from({ length: formattedValue.length + 1 }).map(() => true);

  const hasNegation = formattedValue[0] === '-';

  boundaryAry.fill(
    false,
    0,
    Math.min(prefix.length + (hasNegation ? 1 : 0), formattedValue.length)
  );

  const valLn = formattedValue.length;
  boundaryAry.fill(false, valLn - suffix.length + 1, valLn + 1);

  return boundaryAry;
}

export function splitFormatProps<T extends NumericFormatOptions>({
  decimalSeparator = '.',
  allowedDecimalSeparators,
  thousandSeparator,
  thousandsGroupStyle,
  prefix = '',
  suffix,
  allowNegative = true,
  decimalScale,
  fixedDecimalScale,
  ...rest
}: T) {
  const separator = thousandSeparator === true ? ',' : thousandSeparator;

  if (separator === decimalSeparator) {
    throw new Error(
      `Decimal separator and thousand separator cannot both be "${decimalSeparator}"`
    );
  }

  return {
    options: {
      decimalSeparator,
      allowedDecimalSeparators: allowedDecimalSeparators ?? [decimalSeparator, '.'],
      thousandSeparator: separator,
      thousandsGroupStyle,
      prefix,
      suffix,
      allowNegative: !prefix.startsWith('-') && allowNegative,
      decimalScale,
      fixedDecimalScale,
    },
    rest,
  };
}

export function getNumberFormatValues(
  value: number | string,
  options: ResolvedFormatOptions,
  valueIsNumericString?: boolean
) {
  const raw =
    typeof value === 'number' ? (Number.isFinite(value) ? toNumericString(value) : '') : value;
  const numeric =
    typeof value === 'number' ||
    (valueIsNumericString ?? isNumericString(raw, options.prefix, options.suffix));
  const numAsString = !numeric
    ? removeFormatting(raw, undefined, options)
    : options.decimalScale === undefined
      ? raw
      : roundToPrecision(raw, options.decimalScale, !!options.fixedDecimalScale);
  const formatted = format(numAsString, options);
  const normalized = removeFormatting(formatted, undefined, options);
  return { numAsString, formattedValue: format(normalized, options), normalized };
}
