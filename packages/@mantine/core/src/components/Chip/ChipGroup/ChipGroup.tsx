import { createContext } from 'react';
import { useId, useUncontrolled } from '@mantine/hooks';
import { Factory, genericFactory, Primitive, useProps } from '../../../core';
import { getGroupInputValue } from '../../../utils/get-group-input-value';

export interface ChipGroupProps<
  Multiple extends boolean = false,
  Value extends Primitive = string,
> {
  /** If set, multiple values can be selected */
  multiple?: Multiple;

  /** Form field name for single-select groups. Generated when omitted. */
  name?: string;

  /** Controlled component value */
  value?: Multiple extends true ? Value[] : Value | null;

  /** Uncontrolled component initial value */
  defaultValue?: Multiple extends true ? Value[] : Value | null;

  /** Called with the selected value or an array of selected values when `multiple` is set. */
  onChange?: (value: Multiple extends true ? Value[] : Value) => void;

  /** `Chip` components and any other elements */
  children?: React.ReactNode;
}

export type ChipGroupFactory = Factory<{
  props: ChipGroupProps;
  signature: <Multiple extends boolean = false, Value extends Primitive = string>(
    props: ChipGroupProps<Multiple, Value>
  ) => React.JSX.Element;
}>;

export const ChipGroup = genericFactory<ChipGroupFactory>((props) => {
  const { value, defaultValue, onChange, multiple, name, children } = useProps(
    'ChipGroup',
    null,
    props
  );
  const groupName = useId(name);

  const [_value, setValue] = useUncontrolled<Primitive | null | Primitive[]>({
    value,
    defaultValue,
    finalValue: multiple ? ([] as Primitive[]) : null,
    onChange: onChange as any,
  });

  const isChipSelected = (val: Primitive) =>
    Array.isArray(_value) ? _value.includes(val) : val === _value;

  const handleChange: ChipGroupContextValue['onChange'] = (event, inputValue) => {
    const val = getGroupInputValue(event, inputValue);
    if (Array.isArray(_value)) {
      setValue(_value.includes(val) ? _value.filter((v) => v !== val) : [..._value, val]);
    } else {
      setValue(val);
    }
  };

  return (
    <ChipGroupContext value={{ isChipSelected, onChange: handleChange, multiple, name: groupName }}>
      {children}
    </ChipGroupContext>
  );
});

ChipGroup.displayName = '@mantine/core/ChipGroup';

export interface ChipGroupContextValue<Value extends Primitive = string> {
  isChipSelected: (value: Value) => boolean;
  onChange: (
    event: React.ChangeEvent<HTMLInputElement>,
    inputValue?: React.ComponentProps<'input'>['value']
  ) => void;
  multiple: boolean | undefined;
  name?: string;
}

export const ChipGroupContext = createContext<ChipGroupContextValue | null>(null);
