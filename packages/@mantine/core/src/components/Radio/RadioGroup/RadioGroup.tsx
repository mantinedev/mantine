import { createContext } from 'react';
import { useId, useUncontrolled } from '@mantine/hooks';
import {
  DataAttributes,
  Factory,
  genericFactory,
  MantineSize,
  Primitive,
  useProps,
} from '../../../core';
import { getGroupInputValue } from '../../../utils/get-group-input-value';
import { InputsGroupFieldset } from '../../../utils/InputsGroupFieldset';
import { Input, InputWrapperProps, InputWrapperStylesNames } from '../../Input';

export interface RadioGroupContextValue<Value extends Primitive = string> {
  size: MantineSize | undefined;
  value: Value | null;
  rawValue?: Primitive;
  onChange: (
    event: React.ChangeEvent<HTMLInputElement> | string,
    inputValue?: React.ComponentProps<'input'>['value']
  ) => void;
  name: string;
  disabled: boolean | undefined;
}

export const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

export type RadioGroupStylesNames = InputWrapperStylesNames;

export interface RadioGroupProps<Value extends Primitive = string> extends Omit<
  InputWrapperProps,
  'onChange' | 'value' | 'defaultValue'
> {
  /** `Radio` components and any other elements @category appearance */
  children: React.ReactNode;

  /** Controlled component value @category state */
  value?: Value | null;

  /** Uncontrolled component default value @category state */
  defaultValue?: Value | null;

  /** Called when value changes @category state */
  onChange?: (value: Value) => void;

  /** Props passed down to the `Input.Wrapper` */
  wrapperProps?: React.ComponentProps<'div'> & DataAttributes;

  /** Controls size of the `Input.Wrapper` @default 'sm' @category appearance */
  size?: MantineSize;

  /** `name` attribute of child radio inputs. By default, `name` is generated randomly. */
  name?: string;

  /** If set, value cannot be changed @category behavior */
  readOnly?: boolean;

  /** Sets `disabled` attribute, prevents interactions @category behavior */
  disabled?: boolean;
}

export type RadioGroupFactory = Factory<{
  props: RadioGroupProps;
  ref: HTMLDivElement;
  stylesNames: RadioGroupStylesNames;
  signature: <Value extends Primitive = string>(props: RadioGroupProps<Value>) => React.JSX.Element;
}>;

export const RadioGroup = genericFactory<RadioGroupFactory>(((
  props: RadioGroupProps<Primitive>
) => {
  const {
    value,
    defaultValue,
    onChange,
    size,
    wrapperProps,
    children,
    name,
    readOnly,
    disabled,
    ...others
  } = useProps('RadioGroup', null, props);

  const _name = useId(name);

  const [_value, setValue] = useUncontrolled<Primitive | null>({
    value,
    defaultValue,
    finalValue: '',
    onChange: onChange as any,
  });

  const handleChange: RadioGroupContextValue['onChange'] = (event, inputValue) =>
    !readOnly && setValue(getGroupInputValue(event, inputValue));

  return (
    <RadioGroupContext
      value={{
        value: _value === null ? null : String(_value),
        rawValue: typeof _value === 'string' || _value === null ? undefined : _value,
        onChange: handleChange,
        size,
        name: _name,
        disabled,
      }}
    >
      <Input.Wrapper
        size={size}
        {...wrapperProps}
        {...others}
        labelElement="div"
        __staticSelector="RadioGroup"
      >
        <InputsGroupFieldset
          role="radiogroup"
          invalid={!!others.error}
          required={!!others.required}
          readOnly={readOnly}
        >
          {children}
        </InputsGroupFieldset>
      </Input.Wrapper>
    </RadioGroupContext>
  );
}) as any);

RadioGroup.classes = Input.Wrapper.classes;
RadioGroup.displayName = '@mantine/core/RadioGroup';
