import { useCallback, useEffect, useRef, useState } from 'react';
import { clamp, useMergedRef, useMove, useUncontrolled } from '@mantine/hooks';
import {
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  findClosestNumber,
  getRadius,
  getSize,
  getContrastColor,
  getThemeColor,
  MantineColor,
  MantineRadius,
  MantineSize,
  StylesApiProps,
  useDirection,
  useProps,
  useStyles,
} from '../../../core';
import { TransitionOverride } from '../../Transition';
import {
  SliderCssVariables,
  SliderProvider,
  SliderStylesNames,
  SliderVariant,
} from '../Slider.context';
import { SliderMark } from '../SliderMark';
import { SliderRoot } from '../SliderRoot/SliderRoot';
import { Thumb } from '../Thumb/Thumb';
import { Track } from '../Track/Track';
import { getChangeValue } from '../utils/get-change-value/get-change-value';
import { getFloatingValue } from '../utils/get-floating-value/get-floating-value';
import { getPosition } from '../utils/get-position/get-position';
import { getPrecision } from '../utils/get-precision/get-precision';
import {
  getFirstMarkValue,
  getKeyboardMarks,
  getLastMarkValue,
  getNextMarkValue,
  getPreviousMarkValue,
} from '../utils/get-step-mark-value/get-step-mark-value';
import { getThumbSize } from '../utils/get-thumb-size/get-thumb-size';
import { getMarkBounds, getThumbValues } from '../utils/get-thumb-values/get-thumb-values';
import classes from '../Slider.module.css';

export interface SliderProps
  extends BoxProps, StylesApiProps<SliderFactory>, ElementProps<'div', 'onChange'> {
  /** Thumb style: `default` is a white thumb with a colored border, `filled` is a colored thumb with a white border, `white` is a white thumb with a shadow and without a colored border @default 'default' */
  variant?: SliderVariant;

  /** Key of `theme.colors` or any valid CSS color, controls color of track and thumb @default theme.primaryColor @category appearance */
  color?: MantineColor;

  /** If set, adjusts color of `thumbChildren` in `filled` variant and of marks on the filled part of the track based on `color` @default theme.autoContrast @category appearance */
  autoContrast?: boolean;

  /** Key of `theme.radius` or any valid CSS value to set `border-radius`, numbers are converted to rem @default 'xl' @category appearance */
  radius?: MantineRadius;

  /** Controls size of the track @default 'md' @category appearance */
  size?: MantineSize | (string & {}) | number;

  /** Minimal possible value @default 0 @category behavior */
  min?: number;

  /** Maximum possible value @default 100 @category behavior */
  max?: number;

  /** Domain of the slider, defines the range displayed on the track independently of min/max. Useful when you want to display a wider track range (domain) but restrict actual selection to a subset (min/max). @default [min, max] @category appearance */
  domain?: [number, number];

  /** Number by which value will be incremented/decremented with thumb drag and arrows @default 1 @category behavior */
  step?: number;

  /** Number by which value is incremented/decremented on `Shift + Arrow` and `PageUp`/`PageDown` keys. Ignored when `restrictToMarks` is set @default 10 × step @category behavior */
  largeStep?: number;

  /** Number of significant digits after the decimal point @category behavior */
  precision?: number;

  /** Controlled component value @category state */
  value?: number;

  /** Uncontrolled component default value @category state */
  defaultValue?: number;

  /** Called when value changes @category state */
  onChange?: (value: number) => void;

  /** Called when user stops dragging slider or changes value with arrows @category state */
  onChangeEnd?: (value: number) => void;

  /** Hidden input name, use with uncontrolled component */
  name?: string;

  /** Marks displayed on the track @category appearance */
  marks?: SliderMark[];

  /** Function to generate label or any react node to render instead, set to null to disable label @category appearance */
  label?: React.ReactNode | ((value: number) => React.ReactNode);

  /** Props passed down to the `Transition` component @default { transition: 'fade', duration: 0 } @category appearance */
  labelTransitionProps?: TransitionOverride;

  /** Determines whether the label should be visible when the slider is not being dragged or hovered @default false @category appearance */
  labelAlwaysOn?: boolean;

  /** Thumb `aria-label` @category accessibility */
  thumbLabel?: string;

  /** Thumb `aria-valuetext`. When a function is provided, it receives the scaled value. @category accessibility */
  thumbValueText?: string | ((value: number) => string);

  /** Determines whether the label should be displayed when the slider is hovered @default true @category appearance */
  showLabelOnHover?: boolean;

  /** Content rendered inside thumb @category appearance */
  thumbChildren?: React.ReactNode;

  /** Disables slider @category behavior */
  disabled?: boolean;

  /** Thumb `width` and `height`, by default value is computed based on `size` prop @category appearance */
  thumbSize?: number | string;

  /** A transformation function to change the scale of the slider @category behavior */
  scale?: (value: number) => number;

  /** Determines whether track value representation should be inverted @default false @category appearance */
  inverted?: boolean;

  /** Value at which the filled bar starts. When set, the bar extends from this point toward the current value. Ignored when `inverted` is set. @category appearance */
  startPointValue?: number;

  /** Slider orientation @default 'horizontal' @category appearance */
  orientation?: 'horizontal' | 'vertical';

  /** Props passed down to the hidden input */
  hiddenInputProps?: React.ComponentProps<'input'>;

  /** Determines whether the selection should be only allowed from the given marks array @default false @category behavior */
  restrictToMarks?: boolean;

  /** Props passed down to thumb element */
  thumbProps?: React.ComponentProps<'div'>;
}

export type SliderFactory = Factory<{
  props: SliderProps;
  ref: HTMLDivElement;
  stylesNames: SliderStylesNames;
  vars: SliderCssVariables;
  variant: SliderVariant;
}>;

const defaultProps = {
  variant: 'default',
  radius: 'xl',
  min: 0,
  max: 100,
  step: 1,
  marks: [],
  label: (f) => f,
  labelTransitionProps: { transition: 'fade', duration: 0 },
  thumbLabel: '',
  showLabelOnHover: true,
  scale: (v) => v,
  size: 'md',
} satisfies Partial<SliderProps>;

const varsResolver = createVarsResolver<SliderFactory>(
  (theme, { size, color, thumbSize, radius, autoContrast }) => ({
    root: {
      '--slider-size': getSize(size, 'slider-size'),
      '--slider-color': color ? getThemeColor(color, theme) : undefined,
      '--slider-contrast-color':
        color || autoContrast !== undefined
          ? getContrastColor({ color, theme, autoContrast })
          : undefined,
      '--slider-radius': radius === undefined ? undefined : getRadius(radius),
      '--slider-thumb-size': getThumbSize(size, thumbSize),
    },
  })
);

export const Slider = factory<SliderFactory>((_props) => {
  const props = useProps('Slider', defaultProps, _props);
  const {
    classNames,
    styles,
    value,
    onChange,
    onChangeEnd,
    size,
    min,
    max,
    domain,
    step,
    largeStep,
    precision: _precision,
    defaultValue,
    name,
    marks,
    label,
    labelTransitionProps,
    labelAlwaysOn,
    thumbLabel,
    thumbValueText,
    showLabelOnHover,
    thumbChildren,
    disabled,
    unstyled,
    scale,
    inverted,
    startPointValue,
    orientation,
    className,
    style,
    vars,
    autoContrast,
    hiddenInputProps,
    restrictToMarks,
    thumbProps,
    attributes,
    ref,
    ...others
  } = props;

  const getStyles = useStyles<SliderFactory>({
    name: 'Slider',
    props,
    classes,
    classNames,
    className,
    styles,
    style,
    attributes,
    vars,
    varsResolver,
    unstyled,
  });

  const { dir } = useDirection();
  const [hovered, setHovered] = useState(false);
  const [uncontrolledValue, setValue] = useUncontrolled({
    value,
    defaultValue: typeof defaultValue === 'number' ? clamp(defaultValue, min, max) : defaultValue,
    finalValue: clamp(0, min, max),
    onChange,
  });

  const _value = clamp(uncontrolledValue, min, max);

  const valueRef = useRef(_value);
  const fractionalKeyboardValue = useRef<number | null>(null);
  const onChangeEndRef = useRef(onChangeEnd);

  useEffect(() => {
    if (fractionalKeyboardValue.current !== _value) {
      fractionalKeyboardValue.current = null;
    }
  }, [_value]);

  useEffect(() => {
    onChangeEndRef.current = onChangeEnd;
  }, [onChangeEnd]);

  const root = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);
  const mergedThumbRef = useMergedRef(thumb, thumbProps?.ref);
  const [domainMin, domainMax] = domain || [min, max];
  const minValue = Math.max(min!, domainMin);
  const maxValue = Math.min(max!, domainMax);
  const position = getPosition({ value: _value, min: domainMin, max: domainMax });
  const keyboardLargeStep = restrictToMarks ? undefined : largeStep;
  const largeStepValue = keyboardLargeStep ?? step * 10;
  const precision = _precision ?? getPrecision(step, minValue, maxValue, domainMin, domainMax);
  const useStepFallback =
    restrictToMarks &&
    marks.length === 0 &&
    minValue <= maxValue &&
    step > 0 &&
    largeStepValue > 0 &&
    [minValue, maxValue, _value, step, largeStepValue].every(Number.isFinite) &&
    Number.isInteger(precision) &&
    precision >= 0 &&
    precision <= 100;
  const useKeyboardMarks = restrictToMarks && !useStepFallback;
  const thumbValues = getThumbValues(
    _value,
    scale,
    useKeyboardMarks
      ? getMarkBounds(getKeyboardMarks(marks, min, max, domainMin, domainMax))
      : [minValue, maxValue],
    useKeyboardMarks ? marks : undefined
  );
  const scaledValue = thumbValues.value;
  const _label = typeof label === 'function' ? label(scaledValue) : label;
  const pointerPrecision = _precision ?? getPrecision(step, domainMin);

  const hasStartPoint = typeof startPointValue === 'number' && !inverted;
  const startPosition = hasStartPoint
    ? getPosition({ value: startPointValue!, min: domainMin, max: domainMax })
    : 0;
  const trackOffset = hasStartPoint ? Math.min(position, startPosition) : 0;
  const trackFilled = hasStartPoint ? Math.abs(position - startPosition) : position;

  const handleChange = useCallback(
    ({ x }: { x: number }) => {
      if (!disabled) {
        const nextValue =
          restrictToMarks && marks?.length
            ? domainMin + x * (domainMax - domainMin)
            : getChangeValue({
                value: x,
                min: domainMin,
                max: domainMax,
                step,
                precision: pointerPrecision,
              });
        const clampedValue = clamp(nextValue, minValue, maxValue);
        fractionalKeyboardValue.current = null;
        setValue(
          restrictToMarks && marks?.length
            ? findClosestNumber(
                clampedValue,
                marks.map((mark) => mark.value)
              )
            : clampedValue
        );
        valueRef.current = clampedValue;
      }
    },
    [
      disabled,
      minValue,
      maxValue,
      domainMin,
      domainMax,
      step,
      pointerPrecision,
      setValue,
      marks,
      restrictToMarks,
    ]
  );

  const handleScrubEnd = useCallback(() => {
    if (!disabled && onChangeEndRef.current) {
      const finalValue =
        restrictToMarks && marks?.length
          ? findClosestNumber(
              valueRef.current,
              marks.map((mark) => mark.value)
            )
          : valueRef.current;
      onChangeEndRef.current(finalValue);
    }
  }, [disabled, marks, restrictToMarks]);

  const { ref: container, active } = useMove(
    ({ x, y }) => handleChange({ x: orientation === 'vertical' ? 1 - y : x }),
    { onScrubEnd: handleScrubEnd },
    dir
  );

  const callOnChangeEnd = useCallback(
    (value: number) => {
      if (!disabled && onChangeEndRef.current) {
        onChangeEndRef.current(value);
      }
    },
    [disabled]
  );

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!disabled && !event.defaultPrevented) {
      const keyboardMarks = useKeyboardMarks
        ? getKeyboardMarks(marks, min, max, domainMin, domainMax)
        : undefined;
      if (keyboardMarks?.length === 0) {
        return;
      }

      if (
        useStepFallback &&
        ((event.target !== event.currentTarget && event.target !== thumb.current) ||
          event.currentTarget.closest('fieldset:disabled'))
      ) {
        return;
      }

      const setMarkValue = (next: number) => {
        if (keyboardMarks?.some((mark) => mark.value === next)) {
          setValue(next);
          callOnChangeEnd(next);
        }
      };

      const setKeyboardValue = (value: number) => {
        const isLargeStep = event.shiftKey || event.key === 'PageUp' || event.key === 'PageDown';
        const keyboardPrecision =
          _precision ??
          Math.max(
            Math.min(precision, getPrecision(step, _value)),
            isLargeStep ? getPrecision(keyboardLargeStep ?? 0) : 0,
            fractionalKeyboardValue.current === _value ? getPrecision(_value) : 0
          );
        const nextValue =
          value <= minValue
            ? minValue
            : value >= maxValue
              ? maxValue
              : clamp(getFloatingValue(value, keyboardPrecision), minValue, maxValue);
        fractionalKeyboardValue.current = keyboardPrecision > precision ? nextValue : null;
        setValue(nextValue);
        callOnChangeEnd(nextValue);
      };

      switch (event.key) {
        case 'ArrowUp': {
          event.preventDefault();
          thumb.current?.focus();

          if (keyboardMarks) {
            setMarkValue(getNextMarkValue(_value, keyboardMarks));
            break;
          }

          setKeyboardValue(_value + (event.shiftKey ? largeStepValue : step));
          break;
        }

        case 'ArrowRight': {
          event.preventDefault();
          thumb.current?.focus();

          if (keyboardMarks) {
            setMarkValue(
              (dir === 'rtl' ? getPreviousMarkValue : getNextMarkValue)(_value, keyboardMarks)
            );
            break;
          }

          const delta = event.shiftKey ? largeStepValue : step;
          setKeyboardValue(dir === 'rtl' ? _value - delta : _value + delta);
          break;
        }

        case 'ArrowDown': {
          event.preventDefault();
          thumb.current?.focus();

          if (keyboardMarks) {
            setMarkValue(getPreviousMarkValue(_value, keyboardMarks));
            break;
          }

          setKeyboardValue(_value - (event.shiftKey ? largeStepValue : step));
          break;
        }

        case 'ArrowLeft': {
          event.preventDefault();
          thumb.current?.focus();

          if (keyboardMarks) {
            setMarkValue(
              (dir === 'rtl' ? getNextMarkValue : getPreviousMarkValue)(_value, keyboardMarks)
            );
            break;
          }

          const delta = event.shiftKey ? largeStepValue : step;
          setKeyboardValue(dir === 'rtl' ? _value + delta : _value - delta);
          break;
        }

        case 'PageUp': {
          event.preventDefault();
          thumb.current?.focus();

          if (keyboardMarks) {
            setMarkValue(getNextMarkValue(_value, keyboardMarks));
            break;
          }

          setKeyboardValue(_value + largeStepValue);
          break;
        }

        case 'PageDown': {
          event.preventDefault();
          thumb.current?.focus();

          if (keyboardMarks) {
            setMarkValue(getPreviousMarkValue(_value, keyboardMarks));
            break;
          }

          setKeyboardValue(_value - largeStepValue);
          break;
        }

        case 'Home': {
          event.preventDefault();
          thumb.current?.focus();

          if (keyboardMarks) {
            setMarkValue(getFirstMarkValue(keyboardMarks));
            break;
          }

          setValue(minValue);
          callOnChangeEnd(minValue);
          break;
        }

        case 'End': {
          event.preventDefault();
          thumb.current?.focus();

          if (keyboardMarks) {
            setMarkValue(getLastMarkValue(keyboardMarks));
            break;
          }

          setValue(maxValue);
          callOnChangeEnd(maxValue);
          break;
        }

        default: {
          break;
        }
      }
    }
  };

  return (
    <SliderProvider value={{ getStyles }}>
      <SliderRoot
        {...others}
        ref={useMergedRef(ref, root)}
        onKeyDown={(event) => {
          others.onKeyDown?.(event);
          if (attributes?.root?.onKeyDown !== others.onKeyDown) {
            attributes?.root?.onKeyDown?.(event);
          }
          handleKeyDown(event);
        }}
        onMouseDownCapture={() => root.current?.focus()}
        size={size}
        disabled={disabled}
        orientation={orientation}
      >
        <Track
          inverted={inverted}
          offset={trackOffset}
          filled={trackFilled}
          marks={marks}
          min={domainMin}
          max={domainMax}
          value={scaledValue}
          startPointValue={hasStartPoint ? startPointValue : undefined}
          disabled={disabled}
          containerProps={{
            ref: container,
            onMouseEnter: showLabelOnHover ? () => setHovered(true) : undefined,
            onMouseLeave: showLabelOnHover ? () => setHovered(false) : undefined,
          }}
        >
          <Thumb
            applyKey={handleKeyDown}
            {...thumbValues}
            position={position}
            dragging={active}
            label={_label}
            labelTransitionProps={labelTransitionProps}
            labelAlwaysOn={labelAlwaysOn}
            thumbLabel={thumbLabel}
            thumbValueText={thumbValueText}
            showLabelOnHover={showLabelOnHover}
            isHovered={hovered}
            disabled={disabled}
            orientation={orientation}
            {...thumbProps}
            ref={useStepFallback ? mergedThumbRef : (thumbProps?.ref ?? thumb)}
          >
            {thumbChildren}
          </Thumb>
        </Track>

        <input type="hidden" name={name} value={scaledValue} {...hiddenInputProps} />
      </SliderRoot>
    </SliderProvider>
  );
});

Slider.classes = classes;
Slider.varsResolver = varsResolver;
Slider.displayName = '@mantine/core/Slider';

export namespace Slider {
  export type Props = SliderProps;
  export type StylesNames = SliderStylesNames;
  export type CssVariables = SliderCssVariables;
  export type Factory = SliderFactory;
  export type Mark = SliderMark;
}
