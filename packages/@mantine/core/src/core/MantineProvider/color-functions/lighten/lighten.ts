import { isColorExpression } from '../color-expression';
import { toRgba } from '../to-rgba/to-rgba';

export function lighten(color: string, alpha: number) {
  if (isColorExpression(color) || /^\s*oklch\(/i.test(color)) {
    const channel = (name: string) => `calc(${name} + (1 - ${name}) * ${alpha})`;
    return `color(from ${color} srgb ${channel('r')} ${channel('g')} ${channel('b')})`;
  }

  if (color.startsWith('var(')) {
    return `color-mix(in srgb, ${color}, white ${alpha * 100}%)`;
  }

  const { r, g, b, a } = toRgba(color);

  const light = (input: number) => Math.round(input + (255 - input) * alpha);

  return `rgba(${light(r)}, ${light(g)}, ${light(b)}, ${a})`;
}
