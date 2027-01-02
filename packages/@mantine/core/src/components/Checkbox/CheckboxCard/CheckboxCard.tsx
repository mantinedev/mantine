import { createContext, use } from 'react';
import { useUncontrolled } from '@mantine/hooks';
import {
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  getRadius,
  MantineRadius,
  StylesApiProps,
  useProps,
  useStyles,
} from '../../../core';
import { groupControlTypes } from '../../../utils/InputsGroupFieldset/use-disabled-inputs-group';
import { UnstyledButton } from '../../UnstyledButton';
import { CheckboxGroupContext } from '../CheckboxGroup/CheckboxGroup';
import classes from './CheckboxCard.module.css';

export interface CheckboxCardContextValue {
  checked: boolean;
  indeterminate?: boolean;
}

export const CheckboxCardContext = createContext<CheckboxCardContextValue | null>(null);

export type CheckboxCardStylesNames = 'card';
export type CheckboxCardCssVariables = {
  card: '--card-radius';
};

export interface CheckboxCardProps
  extends BoxProps, StylesApiProps<CheckboxCardFactory>, ElementProps<'button', 'onChange'> {
  /** Controlled component value */
  checked?: boolean;

  /** Uncontrolled component default value */
  defaultChecked?: boolean;

  /** Called when value changes */
  onChange?: (checked: boolean) => void;

  /** Indeterminate state of the checkbox. If set, `checked` prop is ignored and `aria-checked` is set to `mixed` */
  indeterminate?: boolean;

  /** Adds border to the root element */
  withBorder?: boolean;

  /** Key of `theme.radius` or any valid CSS value to set `border-radius`, numbers are converted to rem @default theme.defaultRadius */
  radius?: MantineRadius;

  /** Value of the checkbox, used with `Checkbox.Group` */
  value?: string;
}

export type CheckboxCardFactory = Factory<{
  props: CheckboxCardProps;
  ref: HTMLButtonElement;
  stylesNames: CheckboxCardStylesNames;
  vars: CheckboxCardCssVariables;
}>;

const defaultProps = {
  withBorder: true,
} satisfies Partial<CheckboxCardProps>;

const varsResolver = createVarsResolver<CheckboxCardFactory>((_, { radius }) => ({
  card: {
    '--card-radius': getRadius(radius),
  },
}));

export const CheckboxCard = factory<CheckboxCardFactory>((_props) => {
  const props = useProps('CheckboxCard', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    checked,
    mod,
    withBorder,
    value,
    onClick,
    defaultChecked,
    onChange,
    indeterminate,
    attributes,
    disabled,
    ...others
  } = props;

  const getStyles = useStyles<CheckboxCardFactory>({
    name: 'CheckboxCard',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    vars,
    varsResolver,
    rootSelector: 'card',
  });

  const ctx = use(CheckboxGroupContext);
  const groupValue = value ?? '';
  const finalDisabled = (disabled ?? attributes?.card?.disabled) || ctx?.isDisabled?.(groupValue);
  const _checked = typeof checked === 'boolean' ? checked : ctx?.value.includes(groupValue);

  const [_value, setValue] = useUncontrolled({
    value: _checked,
    defaultValue: defaultChecked,
    finalValue: false,
    onChange,
  });

  return (
    <CheckboxCardContext value={{ checked: _value, indeterminate }}>
      {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus -- UnstyledButton renders a native <button> which is focusable */}
      <UnstyledButton
        mod={[{ 'with-border': withBorder, checked: _value, indeterminate }, mod]}
        aria-readonly={ctx?.readOnly || undefined}
        {...getStyles('card')}
        {...others}
        disabled={finalDisabled}
        role="checkbox"
        aria-checked={indeterminate ? 'mixed' : _value}
        onClick={(event) => {
          if (finalDisabled) {
            return;
          }

          onClick?.(event);
          if (!ctx?.readOnly) {
            ctx?.onChange(groupValue);
            setValue(!_value);
          }
        }}
      />
    </CheckboxCardContext>
  );
});

CheckboxCard.displayName = '@mantine/core/CheckboxCard';
groupControlTypes.set(CheckboxCard, 'CheckboxCard');
CheckboxCard.classes = classes;
CheckboxCard.varsResolver = varsResolver;
