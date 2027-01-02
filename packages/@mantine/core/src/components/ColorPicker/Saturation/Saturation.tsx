import { use, useEffect, useRef, useState } from 'react';
import { clampUseMovePosition, useMove, UseMovePosition } from '@mantine/hooks';
import { Box, ElementProps, MantineSize, useMantineTheme } from '../../../core';
import { ColorPickerContext } from '../ColorPicker.context';
import { HsvaColor } from '../ColorPicker.types';
import { convertHsvaTo } from '../converters';
import { Thumb } from '../Thumb/Thumb';

export interface SaturationProps extends ElementProps<'div', 'onChange'> {
  value: HsvaColor;
  onChange: (color: Partial<HsvaColor>) => void;
  onChangeEnd: (color: Partial<HsvaColor>) => void;
  onScrubStart?: () => void;
  onScrubEnd?: () => void;
  saturationLabel?: string;
  size: MantineSize | (string & {});
  color: string;
  focusable?: boolean;
}

export function Saturation({
  className,
  onChange,
  onChangeEnd,
  value,
  saturationLabel,
  focusable = true,
  size,
  color,
  onScrubStart,
  onScrubEnd,
  ...others
}: SaturationProps) {
  const { getStyles } = use(ColorPickerContext)!;
  const theme = useMantineTheme();

  const [position, setPosition] = useState({ x: value.s / 100, y: 1 - value.v / 100 });
  const positionRef = useRef(position);

  const { ref } = useMove(
    ({ x, y }) => {
      positionRef.current = { x, y };
      onChange({ s: Math.round(x * 100), v: Math.round((1 - y) * 100) });
    },
    {
      onScrubEnd: () => {
        const { x, y } = positionRef.current;
        onChangeEnd({ s: Math.round(x * 100), v: Math.round((1 - y) * 100) });
        onScrubEnd?.();
      },
      onScrubStart,
    }
  );

  useEffect(() => {
    setPosition({ x: value.s / 100, y: 1 - value.v / 100 });
  }, [value.s, value.v]);

  const handleArrow = (event: React.KeyboardEvent<HTMLDivElement>, pos: UseMovePosition) => {
    event.preventDefault();
    const _position = clampUseMovePosition(pos);
    onChange({ s: Math.round(_position.x * 100), v: Math.round((1 - _position.y) * 100) });
    onChangeEnd({ s: Math.round(_position.x * 100), v: Math.round((1 - _position.y) * 100) });
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    switch (event.key) {
      case 'ArrowUp': {
        handleArrow(event, { y: position.y - 0.05, x: position.x });
        break;
      }

      case 'ArrowDown': {
        handleArrow(event, { y: position.y + 0.05, x: position.x });
        break;
      }

      case 'ArrowRight': {
        handleArrow(event, { x: position.x + 0.05, y: position.y });
        break;
      }

      case 'ArrowLeft': {
        handleArrow(event, { x: position.x - 0.05, y: position.y });
        break;
      }

      case 'Home': {
        handleArrow(event, { x: 0, y: position.y });
        break;
      }

      case 'End': {
        handleArrow(event, { x: 1, y: position.y });
        break;
      }
    }
  };

  const saturation = Math.round(position.x * 100);
  const rgba = convertHsvaTo('rgba', value);
  const sliderProps = { ...getStyles('saturation'), ref: ref as any, ...others };
  const describeKeys =
    focusable &&
    saturationLabel === 'Saturation and brightness' &&
    !sliderProps.hidden &&
    !sliderProps.inert &&
    sliderProps['aria-hidden'] !== true &&
    sliderProps['aria-hidden'] !== 'true' &&
    sliderProps['aria-disabled'] !== true &&
    sliderProps['aria-disabled'] !== 'true' &&
    !sliderProps.onKeyDownCapture &&
    !('renderRoot' in sliderProps || 'component' in sliderProps) &&
    (sliderProps.role === undefined || sliderProps.role === 'slider') &&
    !('aria-description' in sliderProps) &&
    !(
      'title' in sliderProps ||
      'aria-labelledby' in sliderProps ||
      'aria-describedby' in sliderProps
    );

  return (
    <Box
      {...sliderProps}
      {...(describeKeys && {
        'aria-description': 'Left and Right adjust saturation. Up and Down adjust brightness.',
      })}
      role="slider"
      aria-label={saturationLabel}
      aria-valuenow={saturation}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuetext={value.v === 0 ? `S: ${saturation}%, ${rgba}` : rgba}
      tabIndex={focusable ? 0 : -1}
      onKeyDown={handleKeyDown}
      data-focus-ring={theme.focusRing}
    >
      <div
        {...getStyles('saturationOverlay', {
          style: { backgroundColor: `hsl(${value.h}, 100%, 50%)` },
        })}
      />

      <div
        {...getStyles('saturationOverlay', {
          style: { backgroundImage: 'linear-gradient(90deg, #fff, transparent)' },
        })}
      />

      <div
        {...getStyles('saturationOverlay', {
          style: { backgroundImage: 'linear-gradient(0deg, #000, transparent)' },
        })}
      />

      <Thumb position={position} {...getStyles('thumb', { style: { backgroundColor: color } })} />
    </Box>
  );
}

Saturation.displayName = '@mantine/core/Saturation';
