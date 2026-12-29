import { useState } from 'react';
import { useId, useMergedRef, useMounted, useShallowEffect, useUncontrolled } from '@mantine/hooks';
import {
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  Factory,
  genericFactory,
  getContrastColor,
  getFontSize,
  getRadius,
  getSize,
  getThemeColor,
  isPrimitive,
  MantineColor,
  MantineRadius,
  MantineSize,
  Primitive,
  StylesApiProps,
  useMantineTheme,
  useProps,
  useStyles,
} from '../../core';
import { FloatingIndicator } from '../FloatingIndicator';
import classes from './SegmentedControl.module.css';

export type SegmentedControlStylesNames =
  | 'root'
  | 'input'
  | 'label'
  | 'control'
  | 'indicator'
  | 'innerLabel';
export type SegmentedControlCssVariables = {
  root:
    | '--sc-radius'
    | '--sc-color'
    | '--sc-font-size'
    | '--sc-padding'
    | '--sc-shadow'
    | '--sc-transition-duration'
    | '--sc-transition-timing-function';
};

export interface SegmentedControlItem<Value = string> {
  value: Value;
  label: React.ReactNode;
  disabled?: boolean;
}

type SegmentedControlData<Value extends Primitive = string> =
  | Array<Value | SegmentedControlItem<Value>>
  | ReadonlyArray<Value | SegmentedControlItem<Value>>;

export interface SegmentedControlProps<Value extends Primitive = string>
  extends
    BoxProps,
    StylesApiProps<SegmentedControlFactory>,
    ElementProps<'div', 'onChange' | 'value' | 'defaultValue'> {
  /** Data based on which controls are rendered @category appearance */
  data: SegmentedControlData<Value>;

  /** Controlled component value @category state */
  value?: Value;

  /** Uncontrolled component default value @category state */
  defaultValue?: Value;

  /** Called when value changes @category state */
  onChange?: (value: Value) => void;

  /** Determines whether the component is disabled @category behavior */
  disabled?: boolean;

  /** Name attribute for the radio group. A random name is auto-generated if not provided */
  name?: string;

  /** Determines whether the component should take 100% width of its parent @default false @category appearance */
  fullWidth?: boolean;

  /** Key of `theme.colors` or any valid CSS color, changes indicator background color. By default, uses white in light mode and dark.5 in dark mode @category appearance */
  color?: MantineColor;

  /** Controls `font-size`, `padding` and `height` properties @default 'sm' @category appearance */
  size?: MantineSize | (string & {});

  /** Key of `theme.radius` or any valid CSS value to set `border-radius`, numbers are converted to rem @default theme.defaultRadius @category appearance */
  radius?: MantineRadius;

  /** Indicator `transition-duration` in ms, set `0` to turn off transitions @default 200 @category appearance */
  transitionDuration?: number;

  /** Indicator `transition-timing-function` property @default ease @category appearance */
  transitionTimingFunction?: string;

  /** Component orientation @default 'horizontal' @category appearance */
  orientation?: 'vertical' | 'horizontal';

  /** If set, prevents changing the value @default false @category behavior */
  readOnly?: boolean;

  /** If set, automatically adjusts label text color for optimal contrast against the indicator background color @default theme.autoContrast @category appearance */
  autoContrast?: boolean;

  /** Determines whether there should be borders between items @default true @category appearance */
  withItemsBorders?: boolean;
}

export type SegmentedControlFactory = Factory<{
  props: SegmentedControlProps;
  ref: HTMLDivElement;
  stylesNames: SegmentedControlStylesNames;
  vars: SegmentedControlCssVariables;
  signature: <Value extends Primitive = string>(
    props: SegmentedControlProps<Value>
  ) => React.JSX.Element | null;
}>;

const defaultProps = {
  withItemsBorders: true,
} satisfies Partial<SegmentedControlProps>;

const varsResolver = createVarsResolver<SegmentedControlFactory>(
  (theme, { radius, color, transitionDuration, size, transitionTimingFunction }) => ({
    root: {
      '--sc-radius': radius === undefined ? undefined : getRadius(radius),
      '--sc-color': color ? getThemeColor(color, theme) : undefined,
      '--sc-shadow': color ? undefined : 'var(--mantine-shadow-xs)',
      '--sc-transition-duration':
        transitionDuration === undefined ? undefined : `${transitionDuration}ms`,
      '--sc-transition-timing-function': transitionTimingFunction,
      '--sc-padding': getSize(size, 'sc-padding'),
      '--sc-font-size': getFontSize(size),
    },
  })
);

function hasCustomContent(slot?: Record<string, unknown>) {
  return (
    slot != null &&
    (slot.component != null ||
      slot.renderRoot != null ||
      slot.contentEditable != null ||
      slot.dangerouslySetInnerHTML != null)
  );
}

function hasCustomInteraction(slot?: Record<string, unknown>) {
  return (
    hasCustomContent(slot) || slot?.tabIndex != null || slot?.role != null || slot?.children != null
  );
}

export const SegmentedControl = genericFactory<SegmentedControlFactory>((_props) => {
  const props = useProps('SegmentedControl', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    data,
    value,
    defaultValue,
    onChange,
    size,
    name,
    disabled,
    readOnly,
    fullWidth,
    orientation,
    radius,
    color,
    transitionDuration,
    transitionTimingFunction,
    variant,
    autoContrast,
    withItemsBorders,
    mod,
    attributes,
    ref,
    ...others
  } = props;

  const getStyles = useStyles<SegmentedControlFactory>({
    name: 'SegmentedControl',
    props: props as any,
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

  const theme = useMantineTheme();

  const _data = data.map((item) => (isPrimitive(item) ? { label: `${item}`, value: item } : item));

  const initialized = useMounted();
  const [key, setKey] = useState(0);
  const [parent, setParent] = useState<HTMLElement | null>(null);
  const [refs, setRefs] = useState<Record<string, HTMLElement | null>>({});
  const setElementRef = (element: HTMLElement | null, val: string) => {
    if (element === null || refs[val] === element) {
      return;
    }

    setRefs((current) => (current[val] === element ? current : { ...current, [val]: element }));
  };

  const [_value, handleValueChange] = useUncontrolled({
    value,
    defaultValue,
    finalValue: Array.isArray(data)
      ? (_data.find((item) => !item.disabled)?.value ?? (data[0] as any)?.value ?? null)
      : null,
    onChange,
  });

  const uuid = useId(name);

  const dataValues = _data.map((item) => `${item.value}`);

  const controls = _data.map((item) => (
    <Box
      {...getStyles('control')}
      mod={{ active: _value === item.value, orientation }}
      key={`${item.value}`}
    >
      <input
        {...getStyles('input')}
        disabled={disabled || item.disabled}
        type="radio"
        name={uuid}
        value={`${item.value}`}
        id={`${uuid}-${item.value}`}
        checked={_value === item.value}
        onChange={() => !readOnly && handleValueChange(item.value)}
        data-focus-ring={theme.focusRing}
        key={`${item.value}-input`}
      />

      <Box
        component="label"
        {...getStyles('label')}
        mod={{
          active: _value === item.value && !(disabled || item.disabled),
          disabled: disabled || item.disabled,
          'read-only': readOnly,
        }}
        htmlFor={`${uuid}-${item.value}`}
        ref={(node) => setElementRef(node, `${item.value}`)}
        __vars={{
          '--sc-label-color':
            color !== undefined ? getContrastColor({ color, theme, autoContrast }) : undefined,
        }}
        key={`${item.value}-label`}
      >
        <span {...getStyles('innerLabel')}>{item.label}</span>
      </Box>
    </Box>
  ));

  const mergedRef = useMergedRef(ref, setParent);

  useShallowEffect(() => {
    setKey((current) => current + 1);
  }, [data.length]);

  useShallowEffect(() => {
    setRefs((current) => {
      const next: Record<string, HTMLElement | null> = {};
      dataValues.forEach((value) => {
        if (value in current) {
          next[value] = current[value];
        }
      });

      return Object.keys(next).length === Object.keys(current).length ? current : next;
    });
  }, [dataValues]);

  if (data.length === 0) {
    return null;
  }

  const indicatorDefaults = theme.components.FloatingIndicator?.defaultProps;
  const groupDisabled =
    disabled &&
    _data.every(({ label }) => typeof label === 'string' || typeof label === 'number') &&
    !hasCustomContent(attributes?.root) &&
    !hasCustomContent(others) &&
    typeof indicatorDefaults !== 'function' &&
    ![
      attributes?.control,
      attributes?.label,
      attributes?.innerLabel,
      attributes?.indicator,
      attributes?.indicator?.attributes?.root,
      indicatorDefaults,
      indicatorDefaults?.attributes?.root,
    ].some(hasCustomInteraction);

  return (
    <Box
      aria-disabled={groupDisabled || undefined}
      aria-readonly={readOnly || undefined}
      {...getStyles('root')}
      variant={variant}
      size={size}
      ref={mergedRef}
      mod={[
        {
          'full-width': fullWidth,
          orientation,
          initialized,
          'with-items-borders': withItemsBorders,
        },
        mod,
      ]}
      {...others}
      role="radiogroup"
      data-disabled={disabled || undefined}
    >
      {typeof _value !== 'undefined' && (
        <FloatingIndicator
          target={refs[`${_value}`]}
          parent={parent}
          component="span"
          transitionDuration="var(--sc-transition-duration)"
          key={key}
          {...getStyles('indicator')}
        />
      )}

      {controls}
    </Box>
  );
});

SegmentedControl.classes = classes;
SegmentedControl.varsResolver = varsResolver;
SegmentedControl.displayName = '@mantine/core/SegmentedControl';

export namespace SegmentedControl {
  export type CssVariables = SegmentedControlCssVariables;
  export type Factory = SegmentedControlFactory;
  export type Item<Value extends Primitive = string> = SegmentedControlItem<Value>;
  export type Props<Value extends Primitive = string> = SegmentedControlProps<Value>;
  export type StylesNames = SegmentedControlStylesNames;
}
