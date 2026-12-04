import { cloneElement, createElement, isValidElement } from 'react';
import { Legend, LegendPayload, LegendProps } from 'recharts';
import { ChartLegend, ChartLegendProps } from '../ChartLegend';
import { getLegendPosition } from '../utils';

export type HierarchyChartLegendOptions = Omit<
  LegendProps,
  'ref' | 'position' | 'verticalAlign'
> & {
  position?: 'top' | 'bottom';
  verticalAlign?: 'top' | 'bottom';
};

interface HierarchyChartLegendProps extends Omit<ChartLegendProps, 'legendPosition' | 'payload'> {
  payload: (LegendPayload & { dataKey: string; highlightKey: number })[];
  portal: HTMLElement | null;
  legendProps?: HierarchyChartLegendOptions;
}

export function HierarchyChartLegend({
  portal,
  legendProps,
  payload,
  ...others
}: HierarchyChartLegendProps) {
  const { content, ...rest } = legendProps || {};

  if (!portal) {
    return null;
  }

  return (
    <Legend
      verticalAlign="bottom"
      portal={portal}
      {...rest}
      content={(props) => {
        const contentProps = { ...props, payload };

        if (isValidElement(content)) {
          return cloneElement(content, contentProps);
        }

        if (typeof content === 'function') {
          return createElement(content, contentProps);
        }

        return (
          <ChartLegend
            payload={payload}
            legendPosition={getLegendPosition(legendProps, 'bottom')}
            {...others}
          />
        );
      }}
    />
  );
}
