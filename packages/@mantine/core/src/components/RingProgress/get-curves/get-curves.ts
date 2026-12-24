import { DataAttributes, MantineColor } from '../../../core';

interface CurveData extends React.ComponentProps<'circle'>, DataAttributes {
  value: number;
  color: MantineColor;
  tooltip?: React.ReactNode;
}

interface RootCurveData extends React.ComponentProps<'circle'>, DataAttributes {
  value?: never;
  color?: MantineColor;
}

interface EmptySegmentData {
  value: number;
  color?: MantineColor;
}

interface GetCurves {
  sections: CurveData[];
  size: number;
  thickness: number;
  renderRoundedLineCaps: boolean | undefined;
  rootColor?: MantineColor;
  sectionGap?: number;
  segments?: number;
}

interface Curve {
  sum: number;
  offset: number;
  root: boolean;
  data: CurveData | RootCurveData | EmptySegmentData;
  lineRoundCaps?: boolean;
}

export function getCurves({
  size,
  thickness,
  sections,
  renderRoundedLineCaps,
  rootColor,
  sectionGap = 0,
  segments,
}: GetCurves) {
  const sum = sections.reduce((acc, current) => acc + current.value, 0);
  const accumulated = Math.PI * ((size * 0.9 - thickness * 2) / 2) * 2;
  let offset = accumulated;
  const curves: Curve[] = [];
  const curvesInOrder: Curve[] = [];

  // Convert gap from degrees to percentage of the circle
  const gapPercentage = (sectionGap / 360) * 100;

  if (segments && segments > 0) {
    const count = Math.floor(segments);
    const segmentValue = 100 / count;
    const segmentGap = Math.min(gapPercentage, segmentValue / 2);
    const capPercentage = renderRoundedLineCaps ? (thickness / accumulated) * 100 : 0;
    const drawnValue = Math.max(segmentValue - segmentGap - capPercentage, 0);
    const capOffset = renderRoundedLineCaps ? thickness / 2 : 0;
    let start = 0;
    const ranges = sections.map((section) => {
      const range = { start, end: start + section.value, section };
      start += section.value;
      return range;
    });

    for (let i = 0; i < count; i += 1) {
      const middle = (i + 0.5) * segmentValue;
      const range = ranges.find((item) => middle >= item.start && middle < item.end);
      curves.push({
        sum,
        offset: offset - capOffset,
        data: range
          ? { ...range.section, value: drawnValue }
          : { color: rootColor, value: drawnValue },
        root: false,
        lineRoundCaps: renderRoundedLineCaps,
      });
      offset -= (segmentValue / 100) * accumulated;
    }

    return curves;
  }

  for (let i = 0; i < sections.length; i += 1) {
    // Reduce section value by gap amount to create visual separation
    const adjustedValue = Math.max(0, sections[i].value - gapPercentage);
    curves.push({ sum, offset, data: { ...sections[i], value: adjustedValue }, root: false });
    offset -= (sections[i].value / 100) * accumulated;
  }

  curves.push({ sum, offset, data: { color: rootColor }, root: true });

  // Reorder curves to layer appropriately and selectively set caps to round

  curvesInOrder.push({ ...curves[curves.length - 1], lineRoundCaps: false });
  if (curves.length > 2) {
    curvesInOrder.push({ ...curves[0], lineRoundCaps: renderRoundedLineCaps });
    curvesInOrder.push({ ...curves[curves.length - 2], lineRoundCaps: renderRoundedLineCaps });
    for (let i = 1; i <= curves.length - 3; i += 1) {
      curvesInOrder.push({ ...curves[i], lineRoundCaps: false });
    }
  } else {
    curvesInOrder.push({ ...curves[0], lineRoundCaps: renderRoundedLineCaps });
  }

  return curvesInOrder;
}
