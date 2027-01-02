import { use } from 'react';
import { useFormField, useId, useUncontrolled } from '@mantine/hooks';
import {
  Box,
  BoxProps,
  createVarsResolver,
  DataAttributes,
  ElementProps,
  extractStyleProps,
  factory,
  Factory,
  getRadius,
  getSize,
  getContrastColor,
  getThemeColor,
  MantineColor,
  MantineRadius,
  MantineSize,
  StylesApiProps,
  useProps,
  useStyles,
} from '../../core';
import { InlineInput, InlineInputClasses, InlineInputStylesNames } from '../../utils/InlineInput';
import { groupControlTypes } from '../../utils/InputsGroupFieldset/use-disabled-inputs-group';
import {
  SwitchGroup,
  SwitchGroupContext,
  SwitchGroupProps,
  SwitchGroupStylesNames,
  SwitchGroupFactory,
  SwitchGroupContextValue,
} from './SwitchGroup/SwitchGroup';
import classes from './Switch.module.css';
export type SwitchStylesNames =
  | 'root'
  | 'track'
  | 'trackLabel'
  | 'thumb'
  | 'input'
  | InlineInputStylesNames;

export type SwitchCssVariables = {
  root:
    | '--switch-radius'
    | '--switch-height'
    | '--switch-width'
    | '--switch-thumb-size'
    | '--switch-label-font-size'
    | '--switch-track-label-padding'
    | '--switch-color'
    | '--switch-contrast-color';
};

export interface SwitchProps
  extends BoxProps, StylesApiProps<SwitchFactory>, ElementProps<'input', 'size' | 'children'> {
  /** Id used to bind input and label, if not passed, unique id will be generated instead */
  id?: string;

  /** Content of the label associated with the switch @category appearance */
  label?: React.ReactNode;

  /** Inner label when the `Switch` is in unchecked state @category appearance */
  offLabel?: React.ReactNode;

  /** Inner label when the `Switch` is in checked state @category appearance */
  onLabel?: React.ReactNode;

  /** Key of `theme.colors` or any valid CSS color to set input color in checked state @default theme.primaryColor @category appearance */
  color?: MantineColor;

  /** If set, adjusts colors of the thumb and inner labels based on the track color in checked state @default theme.autoContrast @category appearance */
  autoContrast?: boolean;

  /** Controls size of all elements @category appearance */
  size?: MantineSize | (string & {});

  /** Key of `theme.radius` or any valid CSS value to set `border-radius` @default 'xl' @category appearance */
  radius?: MantineRadius;

  /** Props passed down to the root element */
  wrapperProps?: React.ComponentProps<'div'> & DataAttributes;

  /** Icon inside the thumb of the switch @category appearance */
  thumbIcon?: React.ReactNode;

  /** Position of the label relative to the input @default 'right' @category appearance */
  labelPosition?: 'left' | 'right';

  /** Description displayed below the label @category appearance */
  description?: React.ReactNode;

  /** Error displayed below the label @category state */
  error?: React.ReactNode;

  /** Assigns ref of the root element */
  rootRef?: React.Ref<HTMLDivElement>;

  /** If set, displays a colored dot inside the thumb that matches the track background color @default true @category appearance */
  withThumbIndicator?: boolean;

  /** If set, the checked state cannot be changed by the user @default false @category behavior */
  readOnly?: boolean;
}

export type SwitchFactory = Factory<{
  props: SwitchProps;
  ref: HTMLInputElement;
  stylesNames: SwitchStylesNames;
  vars: SwitchCssVariables;
  staticComponents: {
    Group: typeof SwitchGroup;
  };
}>;

const defaultProps = {
  labelPosition: 'right',
  withThumbIndicator: true,
} satisfies Partial<SwitchProps>;

const varsResolver = createVarsResolver<SwitchFactory>(
  (theme, { radius, color, size, autoContrast }) => ({
    root: {
      '--switch-radius': radius === undefined ? undefined : getRadius(radius),
      '--switch-height': getSize(size, 'switch-height'),
      '--switch-width': getSize(size, 'switch-width'),
      '--switch-thumb-size': getSize(size, 'switch-thumb-size'),
      '--switch-label-font-size': getSize(size, 'switch-label-font-size'),
      '--switch-track-label-padding': getSize(size, 'switch-track-label-padding'),
      '--switch-color': color ? getThemeColor(color, theme) : undefined,
      '--switch-contrast-color':
        color || autoContrast !== undefined
          ? getContrastColor({ color, theme, autoContrast })
          : undefined,
    },
  })
);

export const Switch = factory<SwitchFactory>((_props) => {
  const props = useProps('Switch', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    color,
    label,
    offLabel,
    onLabel,
    id,
    size,
    radius,
    wrapperProps,
    thumbIcon,
    checked,
    defaultChecked,
    onChange,
    labelPosition,
    description,
    error,
    disabled,
    variant,
    rootRef,
    mod,
    withThumbIndicator,
    attributes,
    readOnly,
    autoContrast,
    ...others
  } = props;

  const ctx = use(SwitchGroupContext);
  const _size = size || ctx?.size;
  const resolvedProps = { ...props, size: _size };

  const getStyles = useStyles<SwitchFactory>({
    name: 'Switch',
    props: resolvedProps,
    classes,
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
  const wrapperId = wrapperProps?.id ?? uuid;
  const descriptionId = description
    ? (attributes?.description?.id ?? `${wrapperId}-description`)
    : undefined;
  const errorId =
    error && typeof error !== 'boolean'
      ? (attributes?.error?.id ?? `${wrapperId}-error`)
      : undefined;
  const descriptionIds = [
    descriptionId,
    errorId,
    rest['aria-describedby'],
    attributes?.input?.['aria-describedby'],
  ]
    .join(' ')
    .split(/\s+/)
    .filter(Boolean);
  const ariaLabel = String(attributes?.input?.['aria-label'] ?? rest['aria-label'] ?? '').trim();
  const ariaLabelledBy = attributes?.input?.['aria-labelledby'] ?? rest['aria-labelledby'];
  const hasLabel =
    typeof label === 'string' ? !!label.trim() : !!label && typeof label !== 'boolean';
  const labelId =
    hasLabel && (descriptionId || errorId) && !ariaLabel && !ariaLabelledBy
      ? attributes?.label?.id || `${uuid}-label`
      : undefined;
  const inlineAttributes = {
    ...attributes,
    body: { htmlFor: attributes?.input?.id ?? uuid, ...attributes?.body },
    label: labelId ? { ...attributes?.label, id: labelId } : attributes?.label,
  };

  const formField = useFormField<boolean>(onChange);
  const _readOnly = readOnly || ctx?.readOnly;

  const withContextProps = {
    checked:
      (ctx?.rawValue ?? ctx?.value)?.includes(rest.value as string) ??
      (formField.subscribed ? (formField.value ?? defaultChecked ?? false) : checked),
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      ctx?.onChange(event, rest.value);
      onChange?.(event);
    },
  };

  const _disabled = disabled || ctx?.isDisabled?.(rest.value as string, withContextProps.checked);

  const [_checked, handleChange] = useUncontrolled({
    value: withContextProps.checked ?? checked,
    defaultValue: defaultChecked,
    finalValue: false,
  });

  return (
    <InlineInput
      {...getStyles('root')}
      __staticSelector="Switch"
      __stylesApiProps={resolvedProps}
      size={_size}
      labelPosition={labelPosition}
      label={label}
      description={description}
      error={error}
      disabled={_disabled}
      bodyElement="label"
      labelElement="span"
      classNames={classNames}
      styles={styles}
      unstyled={unstyled}
      data-checked={_checked || undefined}
      variant={variant}
      ref={rootRef}
      mod={mod}
      attributes={inlineAttributes}
      inert={rest.inert}
      {...styleProps}
      {...wrapperProps}
      id={wrapperId}
    >
      <input
        aria-invalid={!!error || undefined}
        {...rest}
        {...withContextProps}
        disabled={_disabled}
        readOnly={_readOnly}
        aria-readonly={_readOnly || undefined}
        checked={_checked}
        data-checked={_checked || undefined}
        onChange={(event) => {
          if (_readOnly) {
            return;
          }

          withContextProps.onChange?.(event);
          handleChange(event.currentTarget.checked);
        }}
        id={uuid}
        type="checkbox"
        role="switch"
        inert={rest.inert}
        aria-labelledby={labelId || rest['aria-labelledby']}
        {...getStyles('input')}
        aria-describedby={Array.from(new Set(descriptionIds)).join(' ') || undefined}
      />

      <Box
        aria-hidden="true"
        component="span"
        mod={{
          error: !!error,
          'label-position': labelPosition,
          'without-labels': !onLabel && !offLabel,
        }}
        {...getStyles('track')}
      >
        <Box
          component="span"
          mod={{ 'reduce-motion': true, 'with-thumb-indicator': withThumbIndicator && !thumbIcon }}
          {...getStyles('thumb')}
        >
          {thumbIcon}
        </Box>
        <span {...getStyles('trackLabel')}>{_checked ? onLabel : offLabel}</span>
      </Box>
    </InlineInput>
  );
});

Switch.classes = { ...classes, ...InlineInputClasses };
Switch.varsResolver = varsResolver;
Switch.displayName = '@mantine/core/Switch';
Switch.Group = SwitchGroup;
groupControlTypes.set(Switch, 'Switch');

export namespace Switch {
  export type Props = SwitchProps;
  export type StylesNames = SwitchStylesNames;
  export type CssVariables = SwitchCssVariables;
  export type Factory = SwitchFactory;

  export namespace Group {
    export type Props = SwitchGroupProps;
    export type StylesNames = SwitchGroupStylesNames;
    export type Factory = SwitchGroupFactory;
    export type Context = SwitchGroupContextValue;
  }
}
