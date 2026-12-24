import { useEffect, useRef, useState } from 'react';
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
import { getClientPosition } from '../utils/get-client-position/get-client-position';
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
import classes from '../Slider.module.css';

export type RangeSliderValue = [number, number];

export interface RangeSliderProps
  extends
    BoxProps,
    StylesApiProps<RangeSliderFactory>,
    ElementProps<'div', 'onChange' | 'value' | 'defaultValue'> {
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

  /** Number by which the focused thumb is moved on `Shift + Arrow` and `PageUp`/`PageDown` keys. Ignored when `restrictToMarks` is set @default 10 × step @category behavior */
  largeStep?: number;

  /** Number of significant digits after the decimal point @category behavior */
  precision?: number;

  /** Controlled component value @category state */
  value?: RangeSliderValue;

  /** Uncontrolled component default value @category state */
  defaultValue?: RangeSliderValue;

  /** Called when value changes @category state */
  onChange?: (value: RangeSliderValue) => void;

  /** Called when user stops dragging slider or changes value with arrows @category state */
  onChangeEnd?: (value: RangeSliderValue) => void;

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

  /** Determines whether track values representation should be inverted @default false @category appearance */
  inverted?: boolean;

  /** Slider orientation @default 'horizontal' @category appearance */
  orientation?: 'horizontal' | 'vertical';

  /** Minimal range interval between the two thumbs. Consider this value relative to the total range (max - min). @default 10 @category behavior */
  minRange?: number;

  /** Maximum range interval @default Infinity @category behavior */
  maxRange?: number;

  /** `aria-label` for both thumbs (overridden by thumbFromLabel/thumbToLabel if provided) @category accessibility */
  thumbLabel?: string;

  /** `aria-valuetext` for both thumbs. When a function is provided, it receives the scaled value. @category accessibility */
  thumbValueText?: string | ((value: number) => string);

  /** First thumb `aria-label` @category accessibility */
  thumbFromLabel?: string;

  /** Second thumb `aria-label` @category accessibility */
  thumbToLabel?: string;

  /** Props passed down to the hidden input */
  hiddenInputProps?: React.ComponentProps<'input'>;

  /** Determines whether the selection should be only allowed from the given marks array @default false @category behavior */
  restrictToMarks?: boolean;

  /** Props passed down to thumb element based on the thumb index */
  thumbProps?: (index: 0 | 1) => React.ComponentProps<'div'>;

  /** Determines whether the other thumb should be pushed by the current thumb dragging when `minRange`/`maxRange` is reached @default true @category behavior */
  pushOnOverlap?: boolean;
}

export type RangeSliderFactory = Factory<{
  props: RangeSliderProps;
  ref: HTMLDivElement;
  stylesNames: SliderStylesNames;
  vars: SliderCssVariables;
  variant: SliderVariant;
}>;

const varsResolver = createVarsResolver<RangeSliderFactory>(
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

const defaultProps = {
  variant: 'default',
  min: 0,
  max: 100,
  minRange: 10,
  step: 1,
  marks: [],
  label: (f) => f,
  labelTransitionProps: { transition: 'fade', duration: 0 },
  labelAlwaysOn: false,
  showLabelOnHover: true,
  disabled: false,
  pushOnOverlap: true,
  scale: (v) => v,
  size: 'md',
  maxRange: Infinity,
} satisfies Partial<RangeSliderProps>;

function offsetRangeValue(value: number, offset: number) {
  return getFloatingValue(value + offset, getPrecision(value, offset));
}

export const RangeSlider = factory<RangeSliderFactory>((_props) => {
  const props = useProps('RangeSlider', defaultProps, _props);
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
    minRange,
    maxRange,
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
    thumbFromLabel,
    thumbToLabel,
    thumbValueText,
    showLabelOnHover,
    thumbChildren,
    disabled,
    unstyled,
    scale,
    inverted,
    orientation,
    className,
    style,
    vars,
    autoContrast,
    hiddenInputProps,
    restrictToMarks,
    thumbProps,
    pushOnOverlap,
    attributes,
    ref,
    ...others
  } = props;

  const getStyles = useStyles<RangeSliderFactory>({
    name: 'RangeSlider',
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

  const containerRef = useRef<HTMLDivElement | null>(null);
  const { dir } = useDirection();
  const [hovered, setHovered] = useState(false);
  const [_value, setValue, controlled] = useUncontrolled<RangeSliderValue>({
    value,
    defaultValue,
    finalValue: [min, max],
    onChange,
  });
  const valueRef = useRef(_value);
  const fractionalKeyboardValues = useRef<[number | null, number | null]>([null, null]);
  const fromThumbRef = useRef<HTMLDivElement>(null);
  const toThumbRef = useRef<HTMLDivElement>(null);
  const fromThumbProps = thumbProps?.(0);
  const toThumbProps = thumbProps?.(1);
  const mergedFromThumbRef = useMergedRef(fromThumbRef, fromThumbProps?.ref);
  const mergedToThumbRef = useMergedRef(toThumbRef, toThumbProps?.ref);
  const root = useRef<HTMLDivElement>(null);
  const thumbIndex = useRef<number | undefined>(undefined);
  const [domainMin, domainMax] = domain || [min!, max!];
  const minValue = Math.max(min!, domainMin);
  const maxValue = Math.min(max!, domainMax);
  const positions = [
    getPosition({ value: _value[0], min: domainMin, max: domainMax }),
    getPosition({ value: _value[1], min: domainMin, max: domainMax }),
  ];

  const largeStepValue = largeStep ?? step * 10;
  const precision =
    _precision ?? getPrecision(step, minValue, maxValue, domainMin, domainMax, minRange, maxRange);
  const hasRestrictedMarks = restrictToMarks && marks.length > 0;

  const _setValue = (val: RangeSliderValue) => {
    setValue(val);
    valueRef.current = val;
  };

  const controlledValue = controlled ? _value : undefined;

  useEffect(
    () => {
      if (Array.isArray(controlledValue)) {
        valueRef.current = controlledValue;
        for (const i of [0, 1]) {
          if (fractionalKeyboardValues.current[i] !== controlledValue[i]) {
            fractionalKeyboardValues.current[i] = null;
          }
        }
      }
    },
    Array.isArray(controlledValue) ? [controlledValue[0], controlledValue[1]] : [null, null]
  );

  const setRangedValue = (
    val: number,
    index: number,
    keyboard?: { rangePrecision?: number; retainFraction?: boolean }
  ) => {
    if (index === -1) {
      return;
    }

    const clone: RangeSliderValue = [...valueRef.current];
    const rangePrecision = keyboard?.rangePrecision;

    if (restrictToMarks && marks) {
      const selectableMarks = keyboard
        ? getKeyboardMarks(marks, min, max, domainMin, domainMax)
        : marks;
      if (keyboard && selectableMarks.length === 0) {
        return;
      }
      const closest = findClosestNumber(
        val,
        selectableMarks.map((m) => m.value)
      );

      const current = clone[index];
      clone[index] = closest;
      const otherIndex = index === 0 ? 1 : 0;

      const lastMarkValue = getLastMarkValue(selectableMarks);
      const firstMarkValue = getFirstMarkValue(selectableMarks);

      if (closest === lastMarkValue && clone[otherIndex] === lastMarkValue) {
        clone[index] = current;
      } else if (closest === firstMarkValue && clone[otherIndex] === firstMarkValue) {
        clone[index] = current;
      } else if (closest === clone[otherIndex]) {
        if (current > clone[otherIndex]) {
          clone[otherIndex] = getPreviousMarkValue(closest, selectableMarks);
        } else {
          clone[otherIndex] = getNextMarkValue(closest, selectableMarks);
        }
      }
    } else {
      const otherValue = clone[1 - index];
      const minRangeLimit = offsetRangeValue(otherValue, index === 0 ? -minRange : minRange);
      const maxRangeLimit = offsetRangeValue(otherValue, index === 0 ? -maxRange : maxRange);
      const tolerance = Number.EPSILON * Math.max(Math.abs(val), Math.abs(otherValue));
      const rangeValue =
        Math.abs(val - minRangeLimit) <= tolerance
          ? minRangeLimit
          : Math.abs(val - maxRangeLimit) <= tolerance
            ? maxRangeLimit
            : val;
      const clampedVal = clamp(rangeValue, minValue, maxValue);
      const pushPrecision = rangePrecision ?? precision;
      const roundedRange = getFloatingValue(minRange, pushPrecision);
      const pushRange =
        roundedRange < minRange ? roundedRange + 10 ** -pushPrecision : roundedRange;
      clone[index] = clampedVal;

      if (index === 0) {
        if (clampedVal > minRangeLimit) {
          if (pushOnOverlap) {
            clone[1] = Math.min(offsetRangeValue(clampedVal, pushRange), maxValue);
            clone[0] = Math.max(minValue, offsetRangeValue(clone[1], -pushRange));
          } else {
            clone[index] = valueRef.current[index];
          }
        }

        if (clampedVal < maxRangeLimit) {
          if (pushOnOverlap) {
            clone[1] = offsetRangeValue(clampedVal, maxRange);
          } else {
            clone[index] = valueRef.current[index];
          }
        }
      }

      if (index === 1) {
        if (clampedVal < minRangeLimit) {
          if (pushOnOverlap) {
            clone[0] = Math.max(offsetRangeValue(clampedVal, -pushRange), minValue);
            clone[1] = Math.min(maxValue, offsetRangeValue(clone[0], pushRange));
          } else {
            clone[index] = valueRef.current[index];
          }
        }

        if (clampedVal > maxRangeLimit) {
          if (pushOnOverlap) {
            clone[0] = offsetRangeValue(clampedVal, -maxRange);
          } else {
            clone[index] = valueRef.current[index];
          }
        }
      }
    }

    for (const i of [0, 1]) {
      if (hasRestrictedMarks) {
        fractionalKeyboardValues.current[i] = null;
        continue;
      }
      if (rangePrecision !== undefined && clone[i] === valueRef.current[i]) {
        continue;
      }
      const retainedSibling =
        _precision === undefined &&
        i !== index &&
        fractionalKeyboardValues.current[i] === valueRef.current[i];
      if (!retainedSibling || rangePrecision !== undefined) {
        clone[i] = getFloatingValue(clone[i], rangePrecision ?? precision);
      }
      fractionalKeyboardValues.current[i] =
        (keyboard?.retainFraction || retainedSibling) && getPrecision(clone[i]) > precision
          ? clone[i]
          : null;
    }

    if (clone[0] > clone[1]) {
      const temp = clone[0];
      clone[0] = clone[1];
      clone[1] = temp;
    }

    _setValue(clone);

    if (keyboard) {
      onChangeEnd?.(valueRef.current);
    }
  };

  const getMarkPointerValue = (position: number) => domainMin + position * (domainMax - domainMin);

  const handleChange = (val: number) => {
    if (!disabled && thumbIndex.current !== undefined) {
      const nextValue = hasRestrictedMarks
        ? getMarkPointerValue(val)
        : getChangeValue({
            value: val,
            min: domainMin,
            max: domainMax,
            step,
            precision: _precision ?? getPrecision(step, domainMin),
          });
      setRangedValue(nextValue, thumbIndex.current);
    }
  };

  const { ref: useMoveRef, active } = useMove(
    ({ x, y }) => handleChange(orientation === 'vertical' ? 1 - y : x),
    { onScrubEnd: () => !disabled && onChangeEnd?.(valueRef.current) },
    dir
  );

  const getThumbIndex = (target: Node | null) =>
    toThumbRef.current?.contains(target) ? 1 : fromThumbRef.current?.contains(target) ? 0 : null;

  const handleTrackMouseDownCapture = (
    event: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>
  ) => {
    if (containerRef.current) {
      containerRef.current.focus();
      const targetIndex = getThumbIndex(event.target as Node);
      if (targetIndex !== null) {
        thumbIndex.current = targetIndex;
        return;
      }
      const rect = containerRef.current.getBoundingClientRect();
      const position = getClientPosition(event.nativeEvent, orientation);
      const trackPosition =
        orientation === 'vertical'
          ? (rect.bottom - position) / rect.height
          : (dir === 'rtl' ? rect.right - position : position - rect.left) / rect.width;
      const midpoint = (positions[0] + positions[1]) / 2;
      thumbIndex.current = trackPosition * 100 > midpoint ? 1 : 0;
    }
  };

  const handleTrackKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!disabled && !event.defaultPrevented) {
      const focusThumb = () => {
        const index =
          getThumbIndex(event.target as Node) ??
          getThumbIndex(event.currentTarget.ownerDocument.activeElement) ??
          0;
        (index === 0 ? fromThumbRef : toThumbRef).current?.focus();
        return index;
      };

      const setKeyboardValue = (value: number, index: number) => {
        if (hasRestrictedMarks) {
          setRangedValue(value, index, {});
          return;
        }

        const isLargeStep = event.shiftKey || event.key === 'PageUp' || event.key === 'PageDown';
        const current = valueRef.current[index];
        const keyboardPrecision =
          _precision ??
          Math.max(
            Math.min(precision, getPrecision(step, current)),
            isLargeStep ? getPrecision(largeStep ?? 0) : 0,
            fractionalKeyboardValues.current[index] === current ? getPrecision(current) : 0
          );
        const roundedValue =
          _precision === undefined && (value === minValue || value === maxValue)
            ? value
            : getFloatingValue(value, keyboardPrecision);
        const rangePrecision =
          isLargeStep || keyboardPrecision > precision
            ? Math.max(keyboardPrecision, getPrecision(minValue, maxValue, minRange, maxRange))
            : undefined;
        let nextValue = roundedValue;
        if (!restrictToMarks && isLargeStep) {
          const pushDistance = pushOnOverlap ? Math.min(minRange, maxValue - minValue) : 0;
          const from = index === 1 ? offsetRangeValue(minValue, pushDistance) : minValue;
          const to = index === 0 ? offsetRangeValue(maxValue, -pushDistance) : maxValue;
          nextValue = value <= from ? from : value >= to ? to : clamp(roundedValue, from, to);
        }
        setRangedValue(nextValue, index, {
          rangePrecision,
          retainFraction: keyboardPrecision > precision,
        });
      };

      switch (event.key) {
        case 'ArrowUp': {
          event.preventDefault();
          const focusedIndex = focusThumb();
          const delta = event.shiftKey ? largeStepValue : step;
          const nextValue =
            restrictToMarks && marks
              ? getNextMarkValue(valueRef.current[focusedIndex], marks)
              : Math.min(Math.max(valueRef.current[focusedIndex] + delta, minValue), maxValue);
          setKeyboardValue(nextValue, focusedIndex);
          break;
        }

        case 'ArrowRight': {
          event.preventDefault();
          const focusedIndex = focusThumb();

          const delta = event.shiftKey ? largeStepValue : step;
          const nextValue =
            restrictToMarks && marks
              ? (dir === 'rtl' ? getPreviousMarkValue : getNextMarkValue)(
                  valueRef.current[focusedIndex],
                  marks
                )
              : Math.min(
                  Math.max(
                    dir === 'rtl'
                      ? valueRef.current[focusedIndex] - delta
                      : valueRef.current[focusedIndex] + delta,
                    minValue
                  ),
                  maxValue
                );

          setKeyboardValue(nextValue, focusedIndex);
          break;
        }

        case 'ArrowDown': {
          event.preventDefault();
          const focusedIndex = focusThumb();
          const delta = event.shiftKey ? largeStepValue : step;
          const nextValue =
            restrictToMarks && marks
              ? getPreviousMarkValue(valueRef.current[focusedIndex], marks)
              : Math.min(Math.max(valueRef.current[focusedIndex] - delta, minValue), maxValue);
          setKeyboardValue(nextValue, focusedIndex);
          break;
        }

        case 'ArrowLeft': {
          event.preventDefault();
          const focusedIndex = focusThumb();

          const delta = event.shiftKey ? largeStepValue : step;
          const nextValue =
            restrictToMarks && marks
              ? (dir === 'rtl' ? getNextMarkValue : getPreviousMarkValue)(
                  valueRef.current[focusedIndex],
                  marks
                )
              : Math.min(
                  Math.max(
                    dir === 'rtl'
                      ? valueRef.current[focusedIndex] + delta
                      : valueRef.current[focusedIndex] - delta,
                    minValue
                  ),
                  maxValue
                );

          setKeyboardValue(nextValue, focusedIndex);
          break;
        }

        case 'PageUp': {
          event.preventDefault();
          const focusedIndex = focusThumb();
          const nextValue =
            restrictToMarks && marks
              ? getNextMarkValue(valueRef.current[focusedIndex], marks)
              : Math.min(
                  Math.max(valueRef.current[focusedIndex] + largeStepValue, minValue),
                  maxValue
                );
          setKeyboardValue(nextValue, focusedIndex);
          break;
        }

        case 'PageDown': {
          event.preventDefault();
          const focusedIndex = focusThumb();
          const nextValue =
            restrictToMarks && marks
              ? getPreviousMarkValue(valueRef.current[focusedIndex], marks)
              : Math.min(
                  Math.max(valueRef.current[focusedIndex] - largeStepValue, minValue),
                  maxValue
                );
          setKeyboardValue(nextValue, focusedIndex);
          break;
        }

        case 'Home': {
          event.preventDefault();
          const focusedIndex = focusThumb();
          const nextValue =
            restrictToMarks && marks
              ? focusedIndex === 0
                ? getFirstMarkValue(marks)
                : getNextMarkValue(valueRef.current[0], marks)
              : focusedIndex === 0
                ? domainMin
                : Math.min(Math.max(valueRef.current[0] + minRange, domainMin), domainMax);
          setKeyboardValue(nextValue, focusedIndex);
          break;
        }

        case 'End': {
          event.preventDefault();
          const focusedIndex = focusThumb();
          const nextValue =
            restrictToMarks && marks
              ? focusedIndex === 1
                ? getLastMarkValue(marks)
                : getPreviousMarkValue(valueRef.current[1], marks)
              : focusedIndex === 1
                ? domainMax
                : Math.max(Math.min(valueRef.current[1] - minRange, domainMax), domainMin);
          setKeyboardValue(nextValue, focusedIndex);
          break;
        }

        default: {
          break;
        }
      }
    }
  };

  const sharedThumbProps = {
    max,
    min,
    size,
    labelTransitionProps,
    labelAlwaysOn,
    orientation,
  };

  const hasArrayThumbChildren = Array.isArray(thumbChildren);
  const getThumbLabel = (val: number) =>
    typeof label === 'function'
      ? label(
          _precision === undefined && (hasRestrictedMarks || getPrecision(val) > precision)
            ? scale(val)
            : getFloatingValue(scale(val), precision)
        )
      : label;

  return (
    <SliderProvider value={{ getStyles }}>
      <SliderRoot
        {...others}
        size={size}
        ref={useMergedRef(ref, root)}
        disabled={disabled}
        orientation={orientation}
        onMouseDownCapture={() => root.current?.focus()}
        onKeyDownCapture={() => {
          if (fromThumbRef.current?.parentElement?.contains(document.activeElement)) {
            return;
          }
          fromThumbRef.current?.focus();
        }}
      >
        <Track
          offset={positions[0]}
          marksOffset={_value[0]}
          filled={positions[1] - positions[0]}
          marks={marks}
          inverted={inverted}
          min={domainMin}
          max={domainMax}
          value={_value[1]}
          disabled={disabled}
          containerProps={{
            ref: useMergedRef(containerRef, useMoveRef) as any,
            onMouseEnter: showLabelOnHover ? () => setHovered(true) : undefined,
            onMouseLeave: showLabelOnHover ? () => setHovered(false) : undefined,
            onTouchStartCapture: handleTrackMouseDownCapture,
            onTouchEndCapture: () => {
              thumbIndex.current = -1;
            },
            onMouseDownCapture: handleTrackMouseDownCapture,
            onMouseUpCapture: () => {
              thumbIndex.current = -1;
            },
            onKeyDown: (event) => {
              attributes?.trackContainer?.onKeyDown?.(event);
              handleTrackKeyDown(event);
            },
          }}
        >
          <Thumb
            {...sharedThumbProps}
            applyKey={handleTrackKeyDown}
            value={scale(_value[0])}
            position={positions[0]}
            dragging={active}
            label={getThumbLabel(_value[0])}
            thumbLabel={thumbFromLabel ?? thumbLabel}
            thumbValueText={thumbValueText}
            showLabelOnHover={showLabelOnHover}
            isHovered={hovered}
            disabled={disabled}
            {...fromThumbProps}
            ref={mergedFromThumbRef}
          >
            {hasArrayThumbChildren ? thumbChildren[0] : thumbChildren}
          </Thumb>

          <Thumb
            {...sharedThumbProps}
            applyKey={handleTrackKeyDown}
            thumbLabel={thumbToLabel ?? thumbLabel}
            value={scale(_value[1])}
            position={positions[1]}
            dragging={active}
            label={getThumbLabel(_value[1])}
            thumbValueText={thumbValueText}
            showLabelOnHover={showLabelOnHover}
            isHovered={hovered}
            disabled={disabled}
            {...toThumbProps}
            ref={mergedToThumbRef}
          >
            {hasArrayThumbChildren ? thumbChildren[1] : thumbChildren}
          </Thumb>
        </Track>

        <input type="hidden" name={`${name}_from`} value={_value[0]} {...hiddenInputProps} />
        <input type="hidden" name={`${name}_to`} value={_value[1]} {...hiddenInputProps} />
      </SliderRoot>
    </SliderProvider>
  );
});

RangeSlider.classes = classes;
RangeSlider.varsResolver = varsResolver;
RangeSlider.displayName = '@mantine/core/RangeSlider';

export namespace RangeSlider {
  export type Props = RangeSliderProps;
  export type Value = RangeSliderValue;
  export type Factory = RangeSliderFactory;
  export type StylesNames = SliderStylesNames;
  export type CssVariables = SliderCssVariables;
  export type Mark = SliderMark;
}
