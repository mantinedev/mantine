import { isValidElement } from 'react';
import { useId, useUncontrolled } from '@mantine/hooks';
import {
  DataAttributes,
  Factory,
  genericFactory,
  MantineSize,
  Primitive,
  useMantineTheme,
  useProps,
} from '../../../core';
import { getGroupInputValue } from '../../../utils/get-group-input-value';
import { InputsGroupFieldset } from '../../../utils/InputsGroupFieldset';
import { Input, InputWrapperProps, InputWrapperStylesNames } from '../../Input';
import { RadioCard, RadioCardProps } from '../RadioCard/RadioCard';
import { RadioGroupContext, RadioGroupContextValue } from './RadioGroup.context';

export { RadioGroupContext, type RadioGroupContextValue } from './RadioGroup.context';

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

const passiveProps = [
  'id',
  'aria-label',
  'aria-labelledby',
  'aria-describedby',
  'className',
  'classNames',
  'size',
  'style',
  'styles',
  'unstyled',
  'vars',
  'variant',
];
const buttonKeys = new Set(passiveProps);
const cardKeys = new Set([
  ...passiveProps,
  'children',
  'value',
  'name',
  'radius',
  'withBorder',
  'disabled',
]);
const wrapperKeys = new Set([
  ...passiveProps,
  'label',
  'description',
  'error',
  'warning',
  'success',
  'required',
  'withAsterisk',
]);

function hasOnlyProps(props: object | undefined, allowed: Set<string>) {
  return (
    !props ||
    (typeof props === 'object' &&
      Object.keys(props).every((key) => allowed.has(key) || key.startsWith('data-')))
  );
}

function hasOnlyDisabledCards(children: React.ReactNode, defaults?: Partial<RadioCardProps>) {
  if (!hasOnlyProps(defaults, cardKeys)) {
    return false;
  }

  const cards = Array.isArray(children) ? children : [children];
  for (const card of cards) {
    if (
      !isValidElement<RadioCardProps>(card) ||
      card.type !== RadioCard ||
      (typeof card.props.children !== 'string' && typeof card.props.children !== 'number') ||
      !hasOnlyProps(card.props, cardKeys) ||
      (card.props.disabled ?? defaults?.disabled ?? true) !== true
    ) {
      return false;
    }
  }

  return cards.length > 0;
}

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
  const { components } = useMantineTheme();
  const groupDisabled =
    disabled === true &&
    hasOnlyProps(components.InputWrapper?.defaultProps, wrapperKeys) &&
    hasOnlyProps(components.UnstyledButton?.defaultProps, buttonKeys) &&
    hasOnlyProps(others, wrapperKeys) &&
    hasOnlyProps(wrapperProps, wrapperKeys) &&
    hasOnlyDisabledCards(children, components.RadioCard?.defaultProps);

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
          disabled={groupDisabled}
        >
          {children}
        </InputsGroupFieldset>
      </Input.Wrapper>
    </RadioGroupContext>
  );
}) as any);

RadioGroup.classes = Input.Wrapper.classes;
RadioGroup.displayName = '@mantine/core/RadioGroup';
