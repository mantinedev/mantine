import type { SliderMark } from '../../SliderMark';

export type ThumbBounds = [number, number] | null;

export function getMarkBounds(
  marks: SliderMark[],
  after = -Infinity,
  before = Infinity
): ThumbBounds {
  let first = Infinity;
  let last = -Infinity;
  for (const { value } of marks) {
    if (value > after && value < before) {
      first = Math.min(first, value);
      last = Math.max(last, value);
    }
  }
  return first <= last ? [first, last] : null;
}

export function getThumbValues(
  value: number,
  scale: (value: number) => number,
  bounds: ThumbBounds,
  marks?: SliderMark[]
) {
  const scaledValue = scale(value);
  const hasScaledValue = Number.isFinite(scaledValue);
  const now = hasScaledValue ? scaledValue : value;
  if (!Number.isFinite(now)) {
    return { value: scaledValue, ariaValues: undefined };
  }

  const fixed = { value: scaledValue, ariaValues: { min: now, now, max: now } };
  if (!bounds || bounds[0] > bounds[1] || !bounds.every(Number.isFinite)) {
    return fixed;
  }

  const getEndpoint = (bound: number) => (hasScaledValue ? scale(bound) : bound);
  const start = bounds[0] === value ? now : getEndpoint(bounds[0]);
  const end = bounds[1] === value ? now : getEndpoint(bounds[1]);
  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return fixed;
  }

  let min = Math.min(start, end, now);
  let max = Math.max(start, end, now);
  if (marks && hasScaledValue) {
    for (const mark of marks) {
      if (mark.value > bounds[0] && mark.value < bounds[1] && mark.value !== value) {
        const stop = scale(mark.value);
        if (Number.isFinite(stop)) {
          min = Math.min(min, stop);
          max = Math.max(max, stop);
        }
      }
    }
  }

  return { value: scaledValue, ariaValues: { min, now, max } };
}
