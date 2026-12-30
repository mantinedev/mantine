import { useCallback, useState, useSyncExternalStore } from 'react';
import {
  Legend,
  LegendProps,
  Pie,
  PieLabel,
  PieProps,
  PieChart as ReChartsPieChart,
  ResponsiveContainer,
  Tooltip,
  TooltipProps,
  useActiveTooltipDataPoints,
} from 'recharts';
import {
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  getThemeColor,
  MantineColor,
  rem,
  StylesApiProps,
  useMantineTheme,
  useProps,
  useResolvedStylesApi,
  useStyles,
} from '@mantine/core';
import { useId } from '@mantine/hooks';
import { ChartAnnouncer } from '../ChartAnnouncer/ChartAnnouncer';
import { ChartLegend, ChartLegendStylesNames } from '../ChartLegend';
import { ChartTooltip, ChartTooltipStylesNames } from '../ChartTooltip/ChartTooltip';
import { getLegendPosition, getPieChartData } from '../utils';
import { getChartAccessibilityProps } from '../utils/get-chart-accessibility-props/get-chart-accessibility-props';
import classes from './PieChart.module.css';

export interface PieChartCell {
  key?: string | number;
  name: string;
  value: number;
  color: MantineColor;
}

export type PieChartStylesNames = 'root' | ChartTooltipStylesNames | ChartLegendStylesNames;
export type PieChartCssVariables = {
  root: '--chart-stroke-color' | '--chart-labels-color' | '--chart-size';
};

export interface PieChartProps
  extends BoxProps, StylesApiProps<PieChartFactory>, ElementProps<'div'> {
  /** Data used to render chart @category appearance */
  data: PieChartCell[];

  /** Determines whether the tooltip should be displayed when one of the section is hovered @default false @category appearance */
  withTooltip?: boolean;

  /** Determines whether the legend should be displayed @default false @category appearance */
  withLegend?: boolean;

  /** Props passed down to recharts `Legend` component */
  legendProps?: Omit<LegendProps, 'ref'>;

  /** Tooltip animation duration in ms @default 0 @category appearance */
  tooltipAnimationDuration?: number;

  /** Props passed down to `Tooltip` recharts component */
  tooltipProps?: Omit<TooltipProps<any, any>, 'ref'>;

  /** Props passed down to recharts `Pie` component */
  pieProps?: Partial<Omit<PieProps, 'ref'>>;

  /** Controls color of the segments stroke, by default depends on color scheme @category appearance */
  strokeColor?: MantineColor;

  /** Controls text color of all labels, white by default @category appearance */
  labelColor?: MantineColor;

  /** Controls padding between segments @default 0 @category appearance */
  paddingAngle?: number;

  /** Determines whether each segment should have associated label @default false @category appearance */
  withLabels?: boolean;

  /** Determines whether segments labels should have lines that connect the segment with the label @default true @category appearance */
  withLabelsLine?: boolean;

  /** Controls chart width and height, height is increased by 40 if `withLabels` prop is set. Cannot be less than `thickness`. @default 160 @category appearance */
  size?: number;

  /** Controls width of segments stroke @default 1 @category appearance */
  strokeWidth?: number;

  /** Controls angle at which chart starts. Set to `180` to render the chart as semicircle. @default 0 @category appearance */
  startAngle?: number;

  /** Controls angle at which charts ends. Set to `0` to render the chart as semicircle. @default 360 @category appearance */
  endAngle?: number;

  /** Determines which data is displayed in the tooltip. `'all'` – display all values, `'segment'` – display only hovered segment. @default 'all' @category appearance */
  tooltipDataSource?: 'segment' | 'all';

  /** Additional elements rendered inside `PieChart` component @category appearance */
  children?: React.ReactNode;

  /** Props passed down to recharts `PieChart` component */
  pieChartProps?: React.ComponentProps<typeof ReChartsPieChart>;

  /** Controls labels position relative to the segment @default 'outside' @category appearance */
  labelsPosition?: 'inside' | 'outside';

  /** Type of labels to display @default 'value' @category appearance */
  labelsType?: 'value' | 'percent' | 'name';

  /** A function to format values inside the tooltip @category appearance */
  valueFormatter?: (value: number) => string;

  /** Props passed down to each segment of the chart */
  cellProps?:
    | ((series: PieChartCell) => Partial<Omit<React.SVGProps<SVGElement>, 'ref'>>)
    | Partial<Omit<React.SVGProps<SVGElement>, 'ref'>>;

  /** Determines whether the chart should be keyboard-navigable with the recharts accessibility layer, `true` by default @category accessibility */
  accessibilityLayer?: boolean;
}

export type PieChartFactory = Factory<{
  props: PieChartProps;
  ref: HTMLDivElement;
  stylesNames: PieChartStylesNames;
  vars: PieChartCssVariables;
}>;

const defaultProps = {
  withTooltip: false,
  withLabelsLine: true,
  paddingAngle: 0,
  size: 160,
  strokeWidth: 1,
  startAngle: 0,
  endAngle: 360,
  tooltipDataSource: 'all',
  labelsPosition: 'outside',
  labelsType: 'value',
  accessibilityLayer: true,
} satisfies Partial<PieChartProps>;

const varsResolver = createVarsResolver<PieChartFactory>(
  (theme, { strokeColor, labelColor, withLabels, withLegend, size, labelsPosition }) => ({
    root: {
      '--chart-stroke-color': strokeColor ? getThemeColor(strokeColor, theme) : undefined,
      '--chart-labels-color': labelColor ? getThemeColor(labelColor, theme) : undefined,
      '--chart-size': rem(
        size! + (withLabels && labelsPosition === 'outside' ? 80 : 0) + (withLegend ? 80 : 0)
      ),
    },
  })
);

const getLabelValue = (
  labelsType: PieChartProps['labelsType'],
  value: number | undefined,
  percent: number | undefined,
  name: string | undefined,
  valueFormatter?: PieChartProps['valueFormatter']
) => {
  if (labelsType === 'name') {
    return name;
  }

  if (labelsType === 'percent' && typeof percent === 'number') {
    return `${(percent * 100).toFixed(0)}%`;
  }

  if (typeof valueFormatter === 'function' && typeof value === 'number') {
    return valueFormatter(value);
  }

  return value;
};

function createPercentageLabels() {
  const labels = new WeakMap<object, string>();
  const listeners = new WeakMap<object, () => void>();

  return {
    labels,
    listeners,
    getRef(payload: unknown, percent: number | undefined) {
      if (!payload || typeof payload !== 'object' || !Number.isFinite(Number(percent))) {
        return undefined;
      }

      return (node: SVGTextElement | null) => {
        if (!node?.textContent) {
          return undefined;
        }

        labels.set(payload, node.textContent);
        listeners.get(payload)?.();
        return () => {
          labels.delete(payload);
          listeners.get(payload)?.();
        };
      };
    },
  };
}

type PercentageLabels = ReturnType<typeof createPercentageLabels>;

function PieChartAnnouncer({
  percentages,
  valueFormatter,
}: {
  percentages: PercentageLabels;
  valueFormatter?: PieChartProps['valueFormatter'];
}) {
  const active = useActiveTooltipDataPoints<Record<string, unknown>>()?.[0];
  const subscribe = useCallback(
    (listener: () => void) => {
      if (active && typeof active === 'object') {
        percentages.listeners.set(active, listener);
      }

      return () => {
        if (active) {
          percentages.listeners.delete(active);
        }
      };
    },
    [active, percentages]
  );
  const percentage = useSyncExternalStore(
    subscribe,
    () => active && percentages.labels.get(active),
    () => undefined
  );

  return (
    <ChartAnnouncer
      labelKey="name"
      series={(point) => [
        {
          name: 'value',
          valueFormatter: (value) => {
            const formatted = valueFormatter ? valueFormatter(value) : String(value);
            return point === active && percentage && percentage !== formatted
              ? `${formatted} (${percentage})`
              : formatted;
          },
        },
      ]}
    />
  );
}

const getInsideLabel =
  (
    labelsType: 'value' | 'percent' | 'name',
    valueFormatter?: PieChartProps['valueFormatter'],
    percentages?: PercentageLabels
  ): PieLabel =>
  ({ cx, cy, midAngle, innerRadius, outerRadius, value, percent, name, payload }) => {
    const RADIAN = Math.PI / 180;
    const radius = Number(innerRadius) + (Number(outerRadius) - Number(innerRadius)) * 0.5;
    const x = Number(cx) + radius * Math.cos(-(midAngle || 0) * RADIAN);
    const y = Number(cy) + radius * Math.sin(-(midAngle || 0) * RADIAN);

    return (
      <text
        ref={percentages?.getRef(payload, percent)}
        x={x}
        y={y}
        textAnchor={x > Number(cx) ? 'start' : 'end'}
        dominantBaseline="central"
        className={classes.label}
      >
        {getLabelValue(labelsType, Number(value), Number(percent), name as string, valueFormatter)}
      </text>
    );
  };

const getOutsideLabel =
  (
    labelsType: 'value' | 'percent' | 'name',
    valueFormatter?: PieChartProps['valueFormatter'],
    percentages?: PercentageLabels
  ): PieLabel =>
  ({ x, y, cx, cy, percent, value, name, payload }) => (
    <text
      ref={percentages?.getRef(payload, percent)}
      x={x}
      y={y}
      cx={cx}
      cy={cy}
      textAnchor={x > Number(cx) ? 'start' : 'end'}
      fill="var(--chart-labels-color, var(--mantine-color-dimmed))"
      fontFamily="var(--mantine-font-family)"
      fontSize={12}
    >
      <tspan x={x}>
        {getLabelValue(labelsType, Number(value), Number(percent), name as string, valueFormatter)}
      </tspan>
    </text>
  );

export const PieChart = factory<PieChartFactory>((_props) => {
  const props = useProps('PieChart', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    data,
    withTooltip,
    withLegend,
    legendProps,
    tooltipAnimationDuration,
    tooltipProps,
    pieProps,
    paddingAngle,
    withLabels,
    withLabelsLine,
    size,
    strokeWidth,
    startAngle,
    endAngle,
    tooltipDataSource,
    children,
    pieChartProps,
    labelsPosition,
    valueFormatter,
    labelsType,
    strokeColor,
    attributes,
    cellProps,
    accessibilityLayer,
    ...others
  } = props;

  const theme = useMantineTheme();
  const id = useId();
  const [highlightedIndex, setHighlightedIndex] = useState<number | null>(null);
  const [percentages] = useState(createPercentageLabels);

  const getStyles = useStyles<PieChartFactory>({
    name: 'PieChart',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    vars,
    varsResolver,
  });

  const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<PieChartFactory>({
    classNames,
    styles,
    props,
  });

  const pieData = getPieChartData({ data, theme, strokeWidth, highlightedIndex, cellProps });
  const { rootProps, chartProps, enabled, chartChildren } = getChartAccessibilityProps({
    id,
    root: { ...getStyles('root'), ...others },
    props: others,
    chart: pieChartProps,
    accessibilityLayer,
    children,
  });
  const percentageLabels =
    enabled &&
    labelsType === 'percent' &&
    (pieProps?.nameKey ?? 'name') === 'name' &&
    (pieProps?.dataKey ?? 'value') === 'value'
      ? percentages
      : undefined;

  return (
    <Box size={size} {...rootProps}>
      <ResponsiveContainer>
        <ReChartsPieChart {...pieChartProps} {...chartProps} accessibilityLayer={enabled}>
          {enabled && (
            <PieChartAnnouncer percentages={percentages} valueFormatter={valueFormatter} />
          )}
          <Pie
            data={pieData as any}
            innerRadius={0}
            outerRadius={size / 2}
            dataKey="value"
            isAnimationActive={false}
            paddingAngle={paddingAngle}
            startAngle={startAngle}
            endAngle={endAngle}
            label={
              withLabels
                ? labelsPosition === 'inside'
                  ? getInsideLabel(labelsType || 'value', valueFormatter, percentageLabels)
                  : getOutsideLabel(labelsType || 'value', valueFormatter, percentageLabels)
                : false
            }
            labelLine={
              withLabelsLine && labelsPosition === 'outside'
                ? {
                    stroke: 'var(--chart-label-color, var(--mantine-color-dimmed))',
                    strokeWidth: 1,
                  }
                : false
            }
            {...pieProps}
          />

          {withTooltip && (
            <Tooltip
              animationDuration={tooltipAnimationDuration}
              isAnimationActive={!!tooltipAnimationDuration}
              content={({ payload }) => (
                <ChartTooltip
                  payload={data}
                  classNames={resolvedClassNames}
                  styles={resolvedStyles}
                  type="radial"
                  segmentId={
                    tooltipDataSource === 'segment'
                      ? (payload?.[0]?.payload?.__segmentIndex as number)
                      : undefined
                  }
                  valueFormatter={valueFormatter}
                  attributes={attributes}
                />
              )}
              {...tooltipProps}
            />
          )}

          {withLegend && (
            <Legend
              verticalAlign="bottom"
              content={(payload) => (
                <ChartLegend
                  payload={payload.payload?.map((item) => ({
                    ...item,
                    dataKey: (item.payload as any)?.name,
                    highlightKey: (item.payload as any)?.__segmentIndex,
                  }))}
                  onHighlight={(value) =>
                    setHighlightedIndex(typeof value === 'number' ? value : null)
                  }
                  legendPosition={getLegendPosition(legendProps, 'bottom')}
                  classNames={resolvedClassNames}
                  styles={resolvedStyles}
                  centered
                  attributes={attributes}
                />
              )}
              {...legendProps}
            />
          )}

          {chartChildren}
        </ReChartsPieChart>
      </ResponsiveContainer>
    </Box>
  );
});

PieChart.displayName = '@mantine/charts/PieChart';
PieChart.classes = classes;
PieChart.varsResolver = varsResolver;

export namespace PieChart {
  export type Props = PieChartProps;
  export type StylesNames = PieChartStylesNames;
  export type CssVariables = PieChartCssVariables;
  export type Factory = PieChartFactory;
  export type Cell = PieChartCell;
}
