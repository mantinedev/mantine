import { type MantineBreakpoint, type MantineTheme, px } from '../../../../core';

export function getMobileMaxBreakpoint(
  breakpoint: number | string,
  breakpoints: MantineTheme['breakpoints']
) {
  const value = breakpoints[breakpoint as MantineBreakpoint] ?? breakpoint;
  const pixels = px(value);
  return typeof pixels === 'number' && Number.isFinite(pixels)
    ? pixels - 0.1
    : `calc(${value} - 0.1px)`;
}
