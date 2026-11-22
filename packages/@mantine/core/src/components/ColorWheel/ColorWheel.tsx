import { useRef } from 'react';
import { useMergedRef, useRadialMove, useUncontrolled } from '@mantine/hooks';
import {
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  rem,
  StylesApiProps,
  useProps,
  useStyles,
} from '../../core';
import { getLastRadialStep, stepRadialValue } from '../AngleSlider/step-radial-value';
import classes from './ColorWheel.module.css';

export type ColorWheelStylesNames = 'root' | 'thumb';
export type ColorWheelCssVariables = {
  root: '--cw-size' | '--cw-thickness' | '--cw-thumb-size' | '--cw-ring-background';
};

export interface ColorWheelProps
  extends BoxProps, StylesApiProps<ColorWheelFactory>, ElementProps<'div', 'onChange'> {
  /** Step between values @default 1 */
  step?: number;

  /** Controlled component value, hue in degrees (0–360) */
  value?: number;

  /** Uncontrolled component default value, hue in degrees (0–360) @default 0 */
  defaultValue?: number;

  /** Called on value change */
  onChange?: (value: number) => void;

  /** Called after the selection is finished */
  onChangeEnd?: (value: number) => void;

  /** Called in `onMouseDown` and `onTouchStart` */
  onScrubStart?: () => void;

  /** Called in `onMouseUp`, `onTouchEnd` and `onTouchCancel` */
  onScrubEnd?: () => void;

  /** Wheel outer diameter @default 180 */
  size?: number | string;

  /** Ring thickness in px @default 24 */
  thickness?: number;

  /** Size of the thumb in px. Calculated based on the `thickness` value by default. */
  thumbSize?: number;

  /** Saturation (0–100) used to render the ring colors @default 100 */
  saturation?: number;

  /** Lightness (0–100) used to render the ring colors @default 50 */
  lightness?: number;

  /** If set, the thumb indicator is displayed @default true */
  withThumbIndicator?: boolean;

  /** Sets `data-disabled` attribute, disables interactions */
  disabled?: boolean;

  /** Props passed down to the hidden input */
  hiddenInputProps?: React.ComponentProps<'input'>;

  /** Hidden input name, use with uncontrolled component */
  name?: string;
}

export type ColorWheelFactory = Factory<{
  props: ColorWheelProps;
  ref: HTMLDivElement;
  stylesNames: ColorWheelStylesNames;
  vars: ColorWheelCssVariables;
}>;

const defaultProps = {
  step: 1,
  size: 180,
  thickness: 24,
  saturation: 100,
  lightness: 50,
  withThumbIndicator: true,
} satisfies Partial<ColorWheelProps>;

const varsResolver = createVarsResolver<ColorWheelFactory>(
  (_, { size, thickness, thumbSize, saturation, lightness }) => {
    const stops = Array.from(
      { length: 13 },
      (_stop, index) => `hsl(${index * 30}, ${saturation}%, ${lightness}%)`
    ).join(', ');

    return {
      root: {
        '--cw-size': rem(size),
        '--cw-thickness': rem(thickness),
        '--cw-thumb-size': rem(thumbSize),
        '--cw-ring-background': `conic-gradient(from 0deg, ${stops})`,
      },
    };
  }
);

export const ColorWheel = factory<ColorWheelFactory>((_props) => {
  const props = useProps('ColorWheel', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    step,
    value,
    defaultValue,
    onChange,
    onChangeEnd,
    onScrubStart,
    onScrubEnd,
    thickness,
    thumbSize,
    saturation,
    lightness,
    withThumbIndicator,
    disabled,
    name,
    hiddenInputProps,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    tabIndex,
    onMouseDownCapture,
    onTouchStartCapture,
    mod,
    attributes,
    ref,
    ...others
  } = props;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLDivElement | null>(null);

  const [_value, setValue] = useUncontrolled({
    value,
    defaultValue,
    finalValue: 0,
    onChange,
  });

  const update = (val: number) => {
    if (rootRef.current && !disabled) {
      setValue(val);
    }
  };

  const { ref: radialMoveRef } = useRadialMove(update, {
    step,
    onChangeEnd: disabled ? undefined : onChangeEnd,
    onScrubStart,
    onScrubEnd,
  });

  const getStyles = useStyles<ColorWheelFactory>({
    name: 'ColorWheel',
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

  const focusThumb = () => {
    if (!disabled) {
      thumbRef.current?.focus({ preventScroll: true, focusVisible: false });
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    attributes?.thumb?.onKeyDown?.(event);
    if (disabled || event.defaultPrevented) {
      return;
    }

    const supportedKeys = ['ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowUp', 'Home', 'End'];

    if (!supportedKeys.includes(event.key)) {
      return;
    }

    event.preventDefault();

    let newValue = _value;

    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      newValue = stepRadialValue(_value, step!, -1);
    }

    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      newValue = stepRadialValue(_value, step!, 1);
    }

    if (event.key === 'Home') {
      newValue = 0;
    }

    if (event.key === 'End') {
      newValue = getLastRadialStep(step!);
    }

    setValue(newValue);
    onChangeEnd?.(newValue);
  };

  return (
    <Box
      {...getStyles('root', { focusable: true })}
      ref={useMergedRef(ref, rootRef, radialMoveRef, attributes?.root?.ref)}
      mod={[{ disabled }, mod]}
      onMouseDownCapture={(event) => {
        onMouseDownCapture?.(event);
        if (!disabled) {
          event.preventDefault();
        }
        focusThumb();
      }}
      onTouchStartCapture={(event) => {
        onTouchStartCapture?.(event);
        focusThumb();
      }}
      {...others}
    >
      <div
        tabIndex={tabIndex ?? (disabled ? -1 : 0)}
        role="slider"
        aria-valuemax={360}
        aria-valuemin={0}
        aria-valuenow={_value}
        aria-valuetext={`${_value}°`}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby}
        aria-disabled={disabled}
        data-hidden={!withThumbIndicator || undefined}
        {...getStyles('thumb', {
          style: {
            backgroundColor: `hsl(${_value}, ${saturation}%, ${lightness}%)`,
            transform: `rotate(${_value}deg) translateY(calc(-1 * var(--cw-thumb-offset)))`,
          },
        })}
        ref={useMergedRef(thumbRef, attributes?.thumb?.ref)}
        onKeyDown={handleKeyDown}
      />
      <input type="hidden" name={name} value={_value} {...hiddenInputProps} />
    </Box>
  );
});

ColorWheel.displayName = '@mantine/core/ColorWheel';
ColorWheel.classes = classes;
ColorWheel.varsResolver = varsResolver;

export namespace ColorWheel {
  export type Props = ColorWheelProps;
  export type StylesNames = ColorWheelStylesNames;
  export type CssVariables = ColorWheelCssVariables;
  export type Factory = ColorWheelFactory;
}
