import { useState } from 'react';
import { useMergedRef } from '@mantine/hooks';
import { Box } from '../../../core';
import { Transition, TransitionOverride } from '../../Transition';
import { useSliderContext } from '../Slider.context';
import { getThumbKeyHandlers } from '../utils/get-thumb-key-handlers/get-thumb-key-handlers';

export interface ThumbProps extends Omit<React.ComponentProps<'div'>, 'value'> {
  max: number;
  min: number;
  value: number;
  position: number;
  dragging: boolean;
  label: React.ReactNode;
  thumbValueText?: string | ((value: number) => string);
  applyKey: React.KeyboardEventHandler<HTMLDivElement>;
  onMouseDown?: (event: any) => void;
  labelTransitionProps: TransitionOverride | undefined;
  labelAlwaysOn: boolean | undefined;
  thumbLabel: string | undefined;
  showLabelOnHover: boolean | undefined;
  isHovered?: boolean;
  children?: React.ReactNode;
  disabled: boolean | undefined;
  orientation?: 'horizontal' | 'vertical';
  className?: string | undefined;
  style?: React.CSSProperties;
}

export function Thumb({
  max,
  min,
  value,
  position,
  label,
  dragging,
  onMouseDown,
  onTouchStart,
  applyKey,
  onKeyDown,
  onKeyDownCapture,
  labelTransitionProps,
  labelAlwaysOn,
  thumbLabel,
  thumbValueText,
  onFocus,
  onBlur,
  showLabelOnHover,
  isHovered,
  children = null,
  disabled,
  orientation = 'horizontal',
  className,
  style,
  ref,
  ...others
}: ThumbProps) {
  const { getStyles } = useSliderContext();
  const thumbStyles: React.ComponentProps<'div'> = getStyles('thumb', {
    focusable: true,
    className,
    style,
  });

  const [focused, setFocused] = useState(false);

  const isVisible = labelAlwaysOn || dragging || focused || (showLabelOnHover && isHovered);
  const valueText = typeof thumbValueText === 'function' ? thumbValueText(value) : thumbValueText;

  return (
    <Box<'div'>
      {...others}
      tabIndex={disabled ? -1 : 0}
      role="slider"
      aria-label={thumbLabel}
      aria-valuemax={max}
      aria-valuemin={min}
      aria-valuenow={value}
      aria-valuetext={valueText}
      aria-disabled={disabled}
      aria-orientation={orientation}
      __vars={{ '--slider-thumb-offset': `${position}%` }}
      {...thumbStyles}
      ref={useMergedRef(ref, thumbStyles.ref)}
      mod={{ dragging, disabled }}
      onFocus={(event) => {
        setFocused(true);
        typeof onFocus === 'function' && onFocus(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        typeof onBlur === 'function' && onBlur(event);
      }}
      onTouchStart={onTouchStart ?? onMouseDown}
      onMouseDown={onMouseDown}
      {...getThumbKeyHandlers(applyKey, { onKeyDown, onKeyDownCapture }, thumbStyles)}
      onClick={(event) => event.stopPropagation()}
    >
      {children}
      <Transition
        mounted={label != null && !!isVisible}
        transition="fade"
        duration={0}
        {...labelTransitionProps}
      >
        {(transitionStyles) => (
          <div {...getStyles('label', { style: transitionStyles })}>{label}</div>
        )}
      </Transition>
    </Box>
  );
}

Thumb.displayName = '@mantine/core/SliderThumb';
