import { isColorExpression } from '../color-expression';
import { toRgba } from '../to-rgba/to-rgba';

export function rgba(color: string, alpha: number) {
  if (typeof color !== 'string' || alpha > 1 || alpha < 0) {
    return 'rgba(0, 0, 0, 1)';
  }

  const oklch = color.match(/^\s*oklch\(([^()/,]+?)(?:\s*\/[^()]+)?\s*\)\s*$/i);
  if (oklch) {
    return `oklch(${oklch[1]} / ${alpha})`;
  }

  if (isColorExpression(color) || /^\s*oklch\(/i.test(color)) {
    return `oklab(from ${color} l a b / ${alpha})`;
  }

  if (color.startsWith('var(')) {
    const mixPercentage = (1 - alpha) * 100;
    return `color-mix(in srgb, ${color}, transparent ${mixPercentage}%)`;
  }

  const { r, g, b } = toRgba(color);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const alpha = rgba;
