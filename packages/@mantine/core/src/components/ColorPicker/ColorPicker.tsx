import { useRef, useState } from 'react';
import { useDidUpdate, useUncontrolled } from '@mantine/hooks';
import {
  Box,
  BoxProps,
  createVarsResolver,
  DataAttributes,
  ElementProps,
  factory,
  Factory,
  getRadius,
  getSize,
  getSpacing,
  MantineRadius,
  MantineSize,
  StylesApiProps,
  useProps,
  useStyles,
} from '../../core';
import { ColorSwatch } from '../ColorSwatch';
import { AlphaSlider } from './AlphaSlider/AlphaSlider';
import { ColorPickerContext } from './ColorPicker.context';
import { ColorFormat, HsvaColor } from './ColorPicker.types';
import { convertHsvaTo, isColorValid, parseColor } from './converters';
import { HueSlider } from './HueSlider/HueSlider';
import { Saturation } from './Saturation/Saturation';
import { Swatches } from './Swatches/Swatches';
import classes from './ColorPicker.module.css';

export type ColorPickerStylesNames =
  | 'wrapper'
  | 'preview'
  | 'body'
  | 'sliders'
  | 'slider'
  | 'sliderOverlay'
  | 'thumb'
  | 'saturation'
  | 'saturationOverlay'
  | 'swatches'
  | 'swatch';

export type ColorPickerCssVariables = {
  wrapper:
    | '--cp-preview-size'
    | '--cp-width'
    | '--cp-body-spacing'
    | '--cp-swatch-size'
    | '--cp-thumb-size'
    | '--cp-saturation-height'
    | '--cp-radius';
};

export interface __ColorPickerProps {
  /** Controlled component value @category state */
  value?: string;

  /** Uncontrolled component default value @category state */
  defaultValue?: string;

  /** Called when value changes @category state */
  onChange?: (value: string) => void;

  /** Called when the user stops dragging one of the sliders or changes the value with keyboard @category state */
  onChangeEnd?: (value: string) => void;

  /** Color format. `hexa`, `rgba`, `hsla` values render alpha channel slider @default 'hex' @category state */
  format?: ColorFormat;

  /** If `false`, the component displays only swatches @default true @category appearance */
  withPicker?: boolean;

  /** A list of colors used to display swatches list below the color picker @category appearance */
  swatches?: string[];

  /** Number of swatches per row @default 10 @category appearance */
  swatchesPerRow?: number;

  /** Component size @default 'md' @category appearance */
  size?: MantineSize | (string & {});

  /** If set, the component takes 100% width of its container @default false @category appearance */
  fullWidth?: boolean;
}

export interface ColorPickerProps
  extends
    BoxProps,
    __ColorPickerProps,
    StylesApiProps<ColorPickerFactory>,
    ElementProps<'div', 'onChange' | 'value' | 'defaultValue'> {
  __staticSelector?: string;

  /** Key of `theme.radius` or any valid CSS value to set `border-radius` of saturation area, sliders, preview and swatches @default theme.defaultRadius @category appearance */
  radius?: MantineRadius;

  /** If set, interactive elements (sliders thumbs and swatches) are focusable with keyboard @default true @category behavior */
  focusable?: boolean;

  /** Saturation slider `aria-label` @default 'Saturation and brightness' @category accessibility */
  saturationLabel?: string;

  /** Hue slider `aria-label` @default 'Hue' @category accessibility */
  hueLabel?: string;

  /** Alpha slider `aria-label` @default 'Opacity' @category accessibility */
  alphaLabel?: string;

  /** Called when one of the color swatches is clicked @category behavior */
  onColorSwatchClick?: (color: string) => void;

  /** Hidden input `name` attribute, if not set, the input will not be rendered */
  name?: string;

  /** Props spread to the hidden input */
  hiddenInputProps?: React.ComponentProps<'input'> & DataAttributes;
}

export type ColorPickerFactory = Factory<{
  props: ColorPickerProps;
  ref: HTMLDivElement;
  stylesNames: ColorPickerStylesNames;
  vars: ColorPickerCssVariables;
}>;

const defaultProps = {
  swatchesPerRow: 10,
  withPicker: true,
  saturationLabel: 'Saturation and brightness',
  hueLabel: 'Hue',
  alphaLabel: 'Opacity',
  focusable: true,
  size: 'md',
  __staticSelector: 'ColorPicker',
} satisfies Partial<ColorPickerProps>;

const varsResolver = createVarsResolver<ColorPickerFactory>(
  (_, { size, swatchesPerRow, radius }) => ({
    wrapper: {
      '--cp-preview-size': getSize(size, 'cp-preview-size'),
      '--cp-width': getSize(size, 'cp-width'),
      '--cp-body-spacing': getSpacing(size),
      '--cp-swatch-size': `${100 / swatchesPerRow!}%`,
      '--cp-thumb-size': getSize(size, 'cp-thumb-size'),
      '--cp-saturation-height': getSize(size, 'cp-saturation-height'),
      '--cp-radius': getRadius(radius),
    },
  })
);

export const ColorPicker = factory<ColorPickerFactory>((_props) => {
  const props = useProps('ColorPicker', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    format = 'hex',
    value,
    defaultValue,
    onChange,
    onChangeEnd,
    withPicker,
    size,
    radius,
    saturationLabel,
    hueLabel,
    alphaLabel,
    focusable,
    swatches,
    swatchesPerRow,
    fullWidth,
    onColorSwatchClick,
    __staticSelector,
    mod,
    attributes,
    name,
    hiddenInputProps,
    ...others
  } = props;

  const getStyles = useStyles<ColorPickerFactory>({
    name: __staticSelector,
    props,
    classes,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    rootSelector: 'wrapper',
    vars,
    varsResolver,
  });

  const formatRef = useRef(format || 'hex');
  const scrubTimeoutRef = useRef<number>(-1);
  const isScrubbingRef = useRef(false);
  const withAlpha = format === 'hexa' || format === 'rgba' || format === 'hsla';

  const [_value, setValue, controlled] = useUncontrolled({
    value,
    defaultValue,
    finalValue: '#FFFFFF',
    onChange,
  });

  const [parsed, setParsed] = useState<HsvaColor>(() => parseColor(_value));
  const parsedRef = useRef(parsed);

  const updateParsed = (color: HsvaColor) => {
    parsedRef.current = color;
    setParsed(color);
  };

  const startScrubbing = () => {
    window.clearTimeout(scrubTimeoutRef.current);
    isScrubbingRef.current = true;
  };

  const stopScrubbing = () => {
    window.clearTimeout(scrubTimeoutRef.current);
    scrubTimeoutRef.current = window.setTimeout(() => {
      isScrubbingRef.current = false;
    }, 200);
  };

  const handleChange = (color: Partial<HsvaColor>) => {
    const next = { ...parsedRef.current, ...color };
    updateParsed(next);
    setValue(convertHsvaTo(formatRef.current, next));
  };

  const controlledValue = controlled ? _value : undefined;

  useDidUpdate(() => {
    if (
      typeof controlledValue === 'string' &&
      isColorValid(controlledValue) &&
      !isScrubbingRef.current
    ) {
      updateParsed(parseColor(controlledValue));
    }
  }, [controlledValue]);

  useDidUpdate(() => {
    formatRef.current = format || 'hex';
    setValue(convertHsvaTo(formatRef.current, parsed));
  }, [format]);

  const hasHiddenAlpha = !withAlpha && parsed.a !== 1 && _value === convertHsvaTo(format, parsed);

  return (
    <ColorPickerContext value={{ getStyles, unstyled }}>
      <Box
        {...getStyles('wrapper')}
        size={size}
        mod={[{ 'full-width': fullWidth }, mod]}
        {...others}
      >
        {name && <input type="hidden" name={name} value={_value} {...hiddenInputProps} />}

        {withPicker && (
          <>
            <Saturation
              value={hasHiddenAlpha ? { ...parsed, a: 1 } : parsed}
              onChange={handleChange}
              onChangeEnd={({ s, v }) =>
                onChangeEnd?.(convertHsvaTo(formatRef.current, { ...parsed, s: s!, v: v! }))
              }
              color={_value}
              size={size}
              focusable={focusable}
              saturationLabel={saturationLabel}
              onScrubStart={startScrubbing}
              onScrubEnd={stopScrubbing}
            />

            <div {...getStyles('body')}>
              <div {...getStyles('sliders')}>
                <HueSlider
                  value={parsed.h}
                  onChange={(h) => handleChange({ h })}
                  onChangeEnd={(h) =>
                    onChangeEnd?.(convertHsvaTo(formatRef.current, { ...parsed, h }))
                  }
                  size={size}
                  focusable={focusable}
                  aria-label={hueLabel}
                  onScrubStart={startScrubbing}
                  onScrubEnd={stopScrubbing}
                />

                {withAlpha && (
                  <AlphaSlider
                    value={parsed.a}
                    onChange={(a) => handleChange({ a })}
                    onChangeEnd={(a) => {
                      onChangeEnd?.(convertHsvaTo(formatRef.current, { ...parsed, a }));
                    }}
                    size={size}
                    color={convertHsvaTo('hex', parsed)}
                    focusable={focusable}
                    aria-label={alphaLabel}
                    onScrubStart={startScrubbing}
                    onScrubEnd={stopScrubbing}
                  />
                )}
              </div>

              {withAlpha && (
                <ColorSwatch
                  color={_value}
                  radius="var(--cp-radius)"
                  size="var(--cp-preview-size)"
                  {...getStyles('preview')}
                />
              )}
            </div>
          </>
        )}

        {Array.isArray(swatches) && (
          <Swatches
            data={swatches}
            swatchesPerRow={swatchesPerRow}
            focusable={focusable}
            setValue={setValue}
            value={_value}
            onChangeEnd={(color) => {
              const parsedColor = parseColor(color);
              const convertedColor = convertHsvaTo(format, parsedColor);
              onColorSwatchClick?.(convertedColor);
              onChangeEnd?.(convertedColor);
              if (!controlled) {
                updateParsed(parsedColor);
              }
            }}
          />
        )}
      </Box>
    </ColorPickerContext>
  );
});

ColorPicker.classes = classes;
ColorPicker.varsResolver = varsResolver;
ColorPicker.displayName = '@mantine/core/ColorPicker';

export namespace ColorPicker {
  export type Props = ColorPickerProps;
  export type CssVariables = ColorPickerCssVariables;
  export type Factory = ColorPickerFactory;
  export type StylesNames = ColorPickerStylesNames;
}
