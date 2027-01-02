import { use } from 'react';
import { useId, useUncontrolled } from '@mantine/hooks';
import {
  Box,
  BoxProps,
  createVarsResolver,
  DataAttributes,
  ElementProps,
  extractStyleProps,
  factory,
  Factory,
  getFontSize,
  getRadius,
  getSize,
  MantineColor,
  MantineRadius,
  MantineSize,
  Primitive,
  StylesApiProps,
  useProps,
  useStyles,
} from '../../core';
import { CheckIcon } from '../Checkbox';
import {
  ChipGroup,
  ChipGroupContext,
  ChipGroupProps,
  ChipGroupContextValue,
} from './ChipGroup/ChipGroup';
import classes from './Chip.module.css';

export type ChipStylesNames = 'root' | 'input' | 'iconWrapper' | 'checkIcon' | 'label';
export type ChipVariant = 'outline' | 'filled' | 'light';
export type ChipCssVariables = {
  root:
    | '--chip-fz'
    | '--chip-size'
    | '--chip-icon-size'
    | '--chip-padding'
    | '--chip-checked-padding'
    | '--chip-radius'
    | '--chip-bg'
    | '--chip-hover'
    | '--chip-color'
    | '--chip-bd'
    | '--chip-spacing';
};

export interface ChipProps
  extends BoxProps, StylesApiProps<ChipFactory>, ElementProps<'input', 'size' | 'onChange'> {
  /** Key of `theme.radius` or any valid CSS value to set `border-radius` @default 'xl' @category appearance */
  radius?: MantineRadius;

  /** Controls various properties related to the component size @default 'sm' @category appearance */
  size?: MantineSize;

  /** Chip input type @default 'checkbox' @category behavior */
  type?: 'radio' | 'checkbox';

  /** `label` element associated with the input @category appearance */
  children: React.ReactNode;

  /** Controlled checked state @category state */
  checked?: boolean;

  /** Uncontrolled checked state initial value @category state */
  defaultChecked?: boolean;

  /** Calls when checked state changes @category state */
  onChange?: (checked: boolean) => void;

  /** Key of `theme.colors` or any valid CSS color. @default theme.primaryColor @category appearance */
  color?: MantineColor;

  /** Unique input id, generated randomly if not provided */
  id?: string;

  /** Props passed down to the root element */
  wrapperProps?: React.ComponentProps<'div'> & DataAttributes;

  /** Any element or component to replace the default icon @category appearance */
  icon?: React.ReactNode;

  /** Assigns ref of the root element */
  rootRef?: React.Ref<HTMLDivElement>;

  /** If set, adjusts text color based on the chip background color for `filled` variant @default theme.autoContrast @category appearance */
  autoContrast?: boolean;
}

export type ChipFactory = Factory<{
  props: ChipProps;
  ref: HTMLInputElement;
  stylesNames: ChipStylesNames;
  vars: ChipCssVariables;
  variant: ChipVariant;
  staticComponents: {
    Group: typeof ChipGroup;
  };
}>;

const defaultProps = {
  type: 'checkbox',
} satisfies Partial<ChipProps>;

const varsResolver = createVarsResolver<ChipFactory>(
  (theme, { size, radius, variant, color, autoContrast }) => {
    const colors = theme.variantColorResolver({
      color: color || theme.primaryColor,
      theme,
      variant: variant || 'filled',
      autoContrast,
    });

    return {
      root: {
        '--chip-fz': getFontSize(size),
        '--chip-size': getSize(size, 'chip-size'),
        '--chip-radius': radius === undefined ? undefined : getRadius(radius),
        '--chip-checked-padding': getSize(size, 'chip-checked-padding'),
        '--chip-padding': getSize(size, 'chip-padding'),
        '--chip-icon-size': getSize(size, 'chip-icon-size'),
        '--chip-bg': color || variant ? colors.background : undefined,
        '--chip-hover': color || variant ? colors.hover : undefined,
        '--chip-color': color || variant || autoContrast !== undefined ? colors.color : undefined,
        '--chip-bd': color || variant ? colors.border : undefined,
        '--chip-spacing': getSize(size, 'chip-spacing'),
      },
    };
  }
);

export const Chip = factory<ChipFactory>((_props) => {
  const props = useProps('Chip', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    id,
    checked,
    name,
    defaultChecked,
    onChange,
    value,
    wrapperProps,
    type,
    disabled,
    children,
    size,
    variant,
    icon,
    rootRef,
    autoContrast,
    mod,
    attributes,
    readOnly,
    ...others
  } = props;

  const getStyles = useStyles<ChipFactory>({
    name: 'Chip',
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
  });

  const ctx = use(ChipGroupContext);
  const uuid = useId(id);
  const { styleProps, rest } = extractStyleProps(others);

  const [_value, setValue] = useUncontrolled({
    value: checked,
    defaultValue: defaultChecked,
    finalValue: false,
    onChange,
  });

  const contextProps = ctx
    ? {
        checked: ctx.isChipSelected(value as Primitive),
        onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
          if (readOnly) {
            return;
          }

          ctx.onChange(value as Primitive);
          onChange?.(event.currentTarget.checked);
        },
        type: ctx.multiple ? 'checkbox' : 'radio',
      }
    : {};

  const inputProps = {
    type,
    name: name ?? (ctx?.multiple ? undefined : ctx?.name),
    ...getStyles('input'),
  };
  const inputType = contextProps.type ?? inputProps.type;
  const _checked = contextProps.checked || _value;

  return (
    <Box
      size={size}
      variant={variant}
      ref={rootRef}
      mod={mod}
      {...getStyles('root')}
      {...styleProps}
      {...wrapperProps}
    >
      <input
        aria-readonly={(inputType === 'checkbox' && readOnly) || undefined}
        {...inputProps}
        checked={_checked}
        onChange={(event) => !readOnly && setValue(event.currentTarget.checked)}
        id={uuid}
        disabled={disabled}
        readOnly={readOnly}
        value={value}
        {...contextProps}
        {...rest}
      />

      <Box
        component="label"
        htmlFor={uuid}
        mod={{ checked: _checked, disabled }}
        {...getStyles('label', { variant: variant || 'filled' })}
      >
        {_checked && icon !== null && icon !== false && (
          <span {...getStyles('iconWrapper')}>
            {icon === undefined ? <CheckIcon {...getStyles('checkIcon')} /> : icon}
          </span>
        )}
        <span>{children}</span>
      </Box>
    </Box>
  );
});

Chip.classes = classes;
Chip.varsResolver = varsResolver;
Chip.displayName = '@mantine/core/Chip';
Chip.Group = ChipGroup;

export namespace Chip {
  export type Props = ChipProps;
  export type StylesNames = ChipStylesNames;
  export type CssVariables = ChipCssVariables;
  export type Factory = ChipFactory;
  export type Variant = ChipVariant;

  export namespace Group {
    export type Props<
      Multiple extends boolean = false,
      Value extends string = string,
    > = ChipGroupProps<Multiple, Value>;

    export type ContextValue<Value extends string = string> = ChipGroupContextValue<Value>;
  }
}
