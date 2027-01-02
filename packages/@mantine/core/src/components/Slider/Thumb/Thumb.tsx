import { useState } from 'react';
import { useMergedRef } from '@mantine/hooks';
import { Box } from '../../../core';
import { Transition, TransitionOverride } from '../../Transition';
import { VisuallyHidden } from '../../VisuallyHidden/VisuallyHidden';
import { useSliderContext } from '../Slider.context';
import { getThumbKeyHandlers } from '../utils/get-thumb-key-handlers/get-thumb-key-handlers';

export interface ThumbProps extends Omit<React.ComponentProps<'div'>, 'value'> {
  internalRef?: React.Ref<HTMLDivElement>;
  ariaValues: { min: number; now: number; max: number } | undefined;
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

function getAriaProps(props: React.ComponentProps<'div'>) {
  return Object.fromEntries(Object.entries(props).filter(([key]) => key.startsWith('aria-')));
}

function preventDisabledClick(event: React.MouseEvent) {
  event.preventDefault();
  event.stopPropagation();
}

export function Thumb({
  internalRef,
  ariaValues,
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
  const thumbProps: React.ComponentProps<'div'> = {
    ...others,
    tabIndex: 0,
    role: 'slider',
    'aria-label': thumbLabel,
    'aria-valuemax': ariaValues?.max,
    'aria-valuemin': ariaValues?.min,
    'aria-valuenow': ariaValues?.now,
    'aria-valuetext': valueText,
    'aria-disabled': disabled,
    'aria-orientation': orientation,
    ...thumbStyles,
  };

  const thumb = (
    <Box<'div'>
      {...thumbProps}
      {...(disabled && {
        role: undefined,
        tabIndex: undefined,
        inert: true,
        'aria-hidden': true,
        'aria-label': undefined,
        'aria-labelledby': undefined,
        onClickCapture: preventDisabledClick,
      })}
      __vars={{ '--slider-thumb-offset': `${position}%` }}
      ref={useMergedRef(internalRef, ref, thumbStyles.ref)}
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

  return (
    <>
      {thumb}
      {disabled && (
        <VisuallyHidden
          {...getAriaProps(thumbProps)}
          role={thumbProps.role}
          aria-disabled
          title={thumbProps.title}
          lang={thumbProps.lang}
          dir={thumbProps.dir}
          hidden={thumbProps.hidden}
          inert={thumbProps.inert}
          style={{ position: 'absolute', pointerEvents: 'none' }}
          onClick={preventDisabledClick}
        />
      )}
    </>
  );
}

Thumb.displayName = '@mantine/core/SliderThumb';
