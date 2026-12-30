import { use } from 'react';
import { useFormField, useId } from '@mantine/hooks';
import {
  Box,
  BoxProps,
  createVarsResolver,
  DataAttributes,
  ElementProps,
  extractStyleProps,
  factory,
  Factory,
  getAutoContrastValue,
  getContrastColor,
  getRadius,
  getSize,
  getThemeColor,
  isNumberLike,
  MantineColor,
  MantineRadius,
  MantineSize,
  parseThemeColor,
  StylesApiProps,
  useMantineIsHeadless,
  useProps,
  useStyles,
} from '../../core';
import {
  getInlineInputFeedback,
  InlineInput,
  InlineInputStylesNames,
} from '../../utils/InlineInput';
import {
  RadioCard,
  RadioCardProps,
  RadioCardStylesNames,
  RadioCardFactory,
  RadioCardCssVariables,
  RadioCardContextValue,
} from './RadioCard/RadioCard';
import {
  RadioGroup,
  RadioGroupContext,
  RadioGroupProps,
  RadioGroupStylesNames,
  RadioGroupFactory,
  RadioGroupContextValue,
} from './RadioGroup/RadioGroup';
import { RadioIcon, RadioIconProps } from './RadioIcon';
import {
  RadioIndicator,
  RadioIndicatorProps,
  RadioIndicatorStylesNames,
  RadioIndicatorFactory,
  RadioIndicatorCssVariables,
  RadioIndicatorVariant,
} from './RadioIndicator/RadioIndicator';
import classes from './Radio.module.css';

export type RadioVariant = 'filled' | 'outline' | 'light';
export type RadioStylesNames = InlineInputStylesNames | 'inner' | 'radio' | 'icon';
export type RadioCssVariables = {
  root:
    | '--radio-size'
    | '--radio-radius'
    | '--radio-color'
    | '--radio-icon-color'
    | '--radio-icon-size'
    | '--radio-bg';
};

export interface RadioProps
  extends BoxProps, StylesApiProps<RadioFactory>, ElementProps<'input', 'size' | 'children'> {
  /** Content of the `label` associated with the radio @category appearance */
  label?: React.ReactNode;

  /** Key of theme.colors or any valid CSS color to set radio background color in checked state @default theme.primaryColor @category appearance */
  color?: MantineColor;

  /** Controls size of the component @default 'sm' @category appearance */
  size?: MantineSize | (string & {});

  /** A component that replaces the default radio icon (centered dot) @category appearance */
  icon?: React.FC<RadioIconProps>;

  /** Props passed down to the root element */
  wrapperProps?: React.ComponentProps<'div'> & DataAttributes;

  /** Position of the label relative to the input @default 'right' @category appearance */
  labelPosition?: 'left' | 'right';

  /** Description displayed below the label @category appearance */
  description?: React.ReactNode;

  /** Error displayed below the label @category state */
  error?: React.ReactNode;

  /** Key of `theme.radius` or any valid CSS value to set `border-radius` @default 'xl' @category appearance */
  radius?: MantineRadius;

  /** Assigns ref of the root element */
  rootRef?: React.Ref<HTMLDivElement>;

  /** Key of theme.colors or any valid CSS color to set icon color. When not set, icon color is determined automatically based on theme.autoContrast setting @category appearance */
  iconColor?: MantineColor;

  /** If set, adjusts text color based on background color for `filled` variant @default theme.autoContrast @category appearance */
  autoContrast?: boolean;

  /** If set, applies error styles to the radio when `error` prop is set @default true @category appearance */
  withErrorStyles?: boolean;
}

export type RadioFactory = Factory<{
  props: RadioProps;
  ref: HTMLInputElement;
  stylesNames: RadioStylesNames;
  vars: RadioCssVariables;
  variant: RadioVariant;
  staticComponents: {
    Group: typeof RadioGroup;
    Card: typeof RadioCard;
    Indicator: typeof RadioIndicator;
  };
}>;

const defaultProps = {
  labelPosition: 'right',
  withErrorStyles: true,
} satisfies Partial<RadioProps>;

const varsResolver = createVarsResolver<RadioFactory>(
  (theme, { size, radius, color, iconColor, variant, autoContrast }) => {
    const parsedColor = parseThemeColor({ color: color || theme.primaryColor, theme });
    const lightColors =
      variant === 'light'
        ? theme.variantColorResolver({
            color: color || theme.primaryColor,
            theme,
            variant: 'light',
            autoContrast,
          })
        : undefined;

    const resolvedColor =
      variant === 'outline' && parsedColor.isThemeColor && parsedColor.shade === undefined
        ? `var(--mantine-color-${parsedColor.color}-outline)`
        : lightColors
          ? lightColors.color
          : getThemeColor(color, theme);

    return {
      root: {
        '--radio-size': getSize(size, 'radio-size'),
        '--radio-radius': radius === undefined ? undefined : getRadius(radius),
        '--radio-color': resolvedColor,
        '--radio-bg': lightColors?.background,
        '--radio-icon-color': iconColor
          ? getThemeColor(iconColor, theme)
          : lightColors
            ? lightColors.color
            : getAutoContrastValue(autoContrast, theme)
              ? getContrastColor({ color, theme, autoContrast })
              : undefined,
        '--radio-icon-size': getSize(size, 'radio-icon-size'),
        '--radio-icon-padding': isNumberLike(size) ? '0px' : getSize(size, 'radio-icon-padding'),
      },
    };
  }
);

export const Radio = factory<RadioFactory>((_props) => {
  const props = useProps('Radio', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    id,
    size,
    label,
    labelPosition,
    description,
    error,
    radius,
    color,
    variant,
    disabled,
    wrapperProps,
    icon: Icon = RadioIcon,
    rootRef,
    iconColor,
    autoContrast,
    onChange,
    mod,
    attributes,
    withErrorStyles,
    checked,
    readOnly,
    onClick,
    ...others
  } = props;

  const ctx = use(RadioGroupContext);
  const headless = useMantineIsHeadless();
  const contextSize = ctx?.size ?? size;
  const componentSize = props.size ? size : contextSize;
  const resolvedProps = { ...props, size: componentSize };

  const getStyles = useStyles<RadioFactory>({
    name: 'Radio',
    classes,
    props: resolvedProps,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    vars,
    varsResolver,
  });

  const { styleProps, rest } = extractStyleProps(others);
  const uuid = useId(id);
  const feedback = getInlineInputFeedback({
    id: wrapperProps?.id || uuid,
    description,
    error,
    attributes,
    describedBy: rest['aria-describedby'],
    inputDescribedBy: attributes?.radio?.['aria-describedby'],
  });

  const formField = useFormField<boolean>(onChange);
  const contextChecked = ctx
    ? (ctx.rawValue ?? ctx.value) === rest.value
    : formField.subscribed
      ? (formField.value ?? false)
      : undefined;

  const withContextProps = {
    checked: contextChecked ?? checked,
    name: rest.name ?? ctx?.name,
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      if (readOnly) {
        return;
      }

      ctx?.onChange(event, rest.value);
      onChange?.(event);
    },
    disabled: ctx?.disabled ?? disabled,
  };

  return (
    <InlineInput
      {...getStyles('root')}
      __staticSelector="Radio"
      __stylesApiProps={resolvedProps}
      id={uuid}
      size={componentSize}
      labelPosition={labelPosition}
      label={label}
      description={description}
      error={error}
      disabled={withContextProps.disabled}
      classNames={classNames}
      styles={styles}
      unstyled={unstyled}
      data-checked={(contextChecked ?? checked) || undefined}
      variant={variant}
      ref={rootRef}
      mod={mod}
      attributes={feedback.attributes}
      {...styleProps}
      {...wrapperProps}
    >
      <Box {...getStyles('inner')} mod={{ 'label-position': labelPosition }}>
        <Box
          {...getStyles('radio', { focusable: true, variant })}
          {...rest}
          {...withContextProps}
          component="input"
          mod={{ error: !!error, 'with-error-styles': withErrorStyles }}
          id={uuid}
          type="radio"
          readOnly={readOnly}
          aria-describedby={feedback.describedBy}
          onClick={(event) => {
            if (readOnly && withContextProps.checked === undefined) {
              event.preventDefault();
            }

            onClick?.(event);
          }}
        />
        {Icon === RadioIcon && !unstyled && !headless ? (
          <span data-radio-dot>
            <RadioIcon {...getStyles('icon')} aria-hidden />
          </span>
        ) : (
          <Icon {...getStyles('icon')} aria-hidden />
        )}
      </Box>
    </InlineInput>
  );
});

Radio.classes = classes;
Radio.varsResolver = varsResolver;
Radio.displayName = '@mantine/core/Radio';
Radio.Group = RadioGroup;
Radio.Card = RadioCard;
Radio.Indicator = RadioIndicator;

export namespace Radio {
  export type Props = RadioProps;
  export type StylesNames = RadioStylesNames;
  export type Factory = RadioFactory;
  export type Variant = RadioVariant;

  export namespace Group {
    export type Props = RadioGroupProps;
    export type StylesNames = RadioGroupStylesNames;
    export type Factory = RadioGroupFactory;
    export type ContextValue = RadioGroupContextValue;
  }

  export namespace Card {
    export type Props = RadioCardProps;
    export type StylesNames = RadioCardStylesNames;
    export type Factory = RadioCardFactory;
    export type CssVariables = RadioCardCssVariables;
    export type ContextValue = RadioCardContextValue;
  }

  export namespace Indicator {
    export type Props = RadioIndicatorProps;
    export type StylesNames = RadioIndicatorStylesNames;
    export type Factory = RadioIndicatorFactory;
    export type CssVariables = RadioIndicatorCssVariables;
    export type Variant = RadioIndicatorVariant;
  }
}
