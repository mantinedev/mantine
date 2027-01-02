export interface NumberFormatValues {
  floatValue: number | undefined;
  formattedValue: string;
  value: string;
}

export type OnValueChange = (
  values: NumberFormatValues,
  sourceInfo: {
    event?: React.SyntheticEvent<HTMLInputElement>;
    source: 'event' | 'prop' | 'increment' | 'decrement';
  }
) => void;

export interface NumericFormatOptions {
  decimalSeparator?: string;
  allowedDecimalSeparators?: string[];
  thousandSeparator?: string | boolean;
  thousandsGroupStyle?: 'thousand' | 'lakh' | 'wan' | 'none';
  allowNegative?: boolean;
  prefix?: string | undefined;
  suffix?: string;
  decimalScale?: number;
  fixedDecimalScale?: boolean;
}

export interface ChangeMeta {
  from: { start: number; end: number };
  to: { start: number; end: number };
  lastValue: string;
}

export type IsCharacterSame = (comparison: {
  currentValue: string;
  typedRange: ChangeMeta['to'];
  formattedValue: string;
  currentValueIndex: number;
  formattedValueIndex: number;
}) => boolean;

export interface InputAttributes extends Omit<
  React.ComponentPropsWithoutRef<'input'>,
  'value' | 'defaultValue'
> {
  getInputRef?: React.Ref<HTMLInputElement>;
  isAllowed?: (values: NumberFormatValues) => boolean;
  onValueChange?: OnValueChange;
}

export interface NumericFormatProps extends InputAttributes, NumericFormatOptions {
  value: string | number;
  allowLeadingZeros?: boolean;
  valueIsNumericString?: boolean;
}

export interface NumberFormatInputProps extends InputAttributes {
  formattedValue: string;
  numAsString: string;
  format: (value: string) => string;
  removeFormatting: (value: string, changeMeta?: ChangeMeta) => string;
  getCaretBoundary: (value: string) => boolean[];
  isValidInputCharacter: (char: string) => boolean;
  isCharacterSame: IsCharacterSame;
}
