import {
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  getAutoContrastValue,
  getContrastColor,
  getRadius,
  getThemeColor,
  MantineColor,
  MantineRadius,
  rem,
  StylesApiProps,
  useProps,
  useStyles,
} from '../../core';
import { getPositionVariables } from './get-position-variables/get-position-variables';
import { IndicatorPosition } from './Indicator.types';
import classes from './Indicator.module.css';

export type IndicatorPositionVariables =
  | '--indicator-top'
  | '--indicator-bottom'
  | '--indicator-left'
  | '--indicator-right'
  | '--indicator-translate-x'
  | '--indicator-translate-y';

export type IndicatorStylesNames = 'root' | 'indicator';
export type IndicatorCssVariables = {
  root:
    | '--indicator-color'
    | '--indicator-text-color'
    | '--indicator-size'
    | '--indicator-radius'
    | '--indicator-z-index'
    | IndicatorPositionVariables;
};

export interface IndicatorProps
  extends BoxProps, StylesApiProps<IndicatorFactory>, ElementProps<'div'> {
  /** Indicator position relative to the target element @default 'top-end' @category appearance */
  position?: IndicatorPosition;

  /** Distance in pixels to offset the indicator from its default position, useful for elements with border-radius. Can be a number for uniform offset or an object with `x` and `y` properties for separate horizontal and vertical offsets @default 0 @category appearance */
  offset?: number | { x: number; y: number };

  /** Changes container display from block to inline-block, use when wrapping elements with fixed width @default false @category appearance */
  inline?: boolean;

  /** Indicator minimum width and height @default 10 without a label, 20 with a label @category appearance */
  size?: number | string;

  /** Label displayed inside the indicator, for example, notification count @category appearance */
  label?: React.ReactNode;

  /** Key of `theme.radius` or any valid CSS value to set `border-radius` @default 100 @category appearance */
  radius?: MantineRadius;

  /** Key of `theme.colors` or any valid CSS color value @default theme.primaryColor @category appearance */
  color?: MantineColor;

  /** Adds border to the root element @default false @category appearance */
  withBorder?: boolean;

  /** Hides the indicator when set @default false @category appearance */
  disabled?: boolean;

  /** If set, the indicator has processing animation @default false @category appearance */
  processing?: boolean;

  /** Indicator z-index @default 200 */
  zIndex?: string | number;

  /** If set, adjusts text color based on background color @default theme.autoContrast @category appearance */
  autoContrast?: boolean;

  /** Maximum value to display. If label is a number greater than this value, it will be displayed as `{maxValue}+` @category appearance */
  maxValue?: number;

  /** Determines whether indicator with label `0` should be displayed @default true @category appearance */
  showZero?: boolean;
}

export type IndicatorFactory = Factory<{
  props: IndicatorProps;
  ref: HTMLDivElement;
  stylesNames: IndicatorStylesNames;
  vars: IndicatorCssVariables;
}>;

const defaultProps = {
  position: 'top-end',
  offset: 0,
  showZero: true,
} satisfies Partial<IndicatorProps>;

const varsResolver = createVarsResolver<IndicatorFactory>(
  (theme, { color, position, offset, size, radius, zIndex, autoContrast }) => ({
    root: {
      '--indicator-color': color ? getThemeColor(color, theme) : undefined,
      '--indicator-text-color': getAutoContrastValue(autoContrast, theme)
        ? getContrastColor({ color, theme, autoContrast })
        : undefined,
      '--indicator-size': rem(size),
      '--indicator-radius': radius === undefined ? undefined : getRadius(radius),
      '--indicator-z-index': zIndex?.toString(),
      ...getPositionVariables(position, offset),
    },
  })
);

export const Indicator = factory<IndicatorFactory>((_props) => {
  const props = useProps('Indicator', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    children,
    position,
    offset,
    inline,
    label,
    radius,
    color,
    withBorder,
    disabled,
    processing,
    zIndex,
    autoContrast,
    maxValue,
    showZero,
    mod,
    attributes,
    ...others
  } = props;

  const getStyles = useStyles<IndicatorFactory>({
    name: 'Indicator',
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

  const shouldHideZero = !showZero && (label === 0 || label === '0');
  const hasLabel = !!label || label === 0;
  const formattedLabel =
    maxValue !== undefined && typeof label === 'number' && label > maxValue
      ? `${maxValue}+`
      : label;

  return (
    <Box {...getStyles('root')} mod={[{ inline, 'with-label': hasLabel }, mod]} {...others}>
      {!disabled && !shouldHideZero && (
        <Box
          mod={{ 'with-label': hasLabel, 'with-border': withBorder, processing }}
          {...getStyles('indicator')}
        >
          {formattedLabel}
        </Box>
      )}
      {children}
    </Box>
  );
});

Indicator.classes = classes;
Indicator.varsResolver = varsResolver;
Indicator.displayName = '@mantine/core/Indicator';

export namespace Indicator {
  export type Props = IndicatorProps;
  export type StylesNames = IndicatorStylesNames;
  export type CssVariables = IndicatorCssVariables;
  export type Factory = IndicatorFactory;
}
