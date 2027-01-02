import { px, UnstyledButton, useMantineTheme } from '@mantine/core';
import { maxViewport } from './ViewportHandle';
import classes from './Designer.module.css';

export const rulerHeight = 72;
const ticks = Array.from({ length: maxViewport / 25 + 1 }, (_, index) => index * 25);

export function ViewportRuler({
  scale,
  width,
  onChange,
}: {
  scale: number;
  width: number;
  onChange: (width: number) => void;
}) {
  const { breakpoints } = useMantineTheme();
  return (
    <div
      role="group"
      aria-label="Viewport breakpoints"
      className={classes.ruler}
      style={{ height: rulerHeight }}
    >
      <div className={classes.tickScale} aria-hidden>
        {ticks.map((value) => (
          <span
            key={value}
            className={classes.tick}
            data-major={value % 100 === 0 || undefined}
            style={{ left: value * scale }}
          >
            {value % 100 === 0 && <span className={classes.tickLabel}>{value}</span>}
          </span>
        ))}
      </div>
      {Object.entries(breakpoints).map(([name, value]) => {
        const pixels = Number(px(value));
        return (
          <UnstyledButton
            key={name}
            className={classes.mark}
            style={{ left: pixels * scale }}
            aria-label={`${name} breakpoint: ${pixels} pixels`}
            title={`${name}: ${pixels}px`}
            onClick={() => onChange(pixels)}
          >
            {name}
            <span className={classes.markValue}>{pixels}</span>
          </UnstyledButton>
        );
      })}
      <span className={classes.mark} data-current aria-hidden style={{ left: width * scale }}>
        {width} px
      </span>
    </div>
  );
}
