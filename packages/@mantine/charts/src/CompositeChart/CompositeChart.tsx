import { useState } from 'react';
import {
  Area,
  AreaProps,
  Bar,
  BarProps,
  CartesianGrid,
  Label,
  LabelList,
  Legend,
  Line,
  LineProps,
  ComposedChart as ReChartsCompositeChart,
  ReferenceArea,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  getContrastColor,
  getThemeColor,
  StylesApiProps,
  useMantineTheme,
  useProps,
  useResolvedStylesApi,
  useStyles,
} from '@mantine/core';
import { ChartAnnouncer } from '../ChartAnnouncer/ChartAnnouncer';
import { ChartBrush } from '../ChartBrush';
import { ChartLegend, ChartLegendStylesNames } from '../ChartLegend';
import { ChartTooltip, ChartTooltipStylesNames } from '../ChartTooltip';
import { PointLabel } from '../PointLabel/PointLabel';
import {
  BaseChartStylesNames,
  ChartSeries,
  GridChartBaseProps,
  MantineChartDotProps,
} from '../types';
import { getLegendPosition } from '../utils';
import { getChartAccessibilityProps } from '../utils/get-chart-accessibility-props/get-chart-accessibility-props';
import classes from '../grid-chart.module.css';

export type CompositeChartCurveType =
  | 'bump'
  | 'linear'
  | 'natural'
  | 'monotone'
  | 'step'
  | 'stepBefore'
  | 'stepAfter';

export interface CompositeChartSeries extends ChartSeries {
  type: 'line' | 'area' | 'bar';
  strokeDasharray?: string | number;
}

export type CompositeChartStylesNames =
  | 'line'
  | 'area'
  | 'bar'
  | BaseChartStylesNames
  | ChartLegendStylesNames
  | ChartTooltipStylesNames;

export type CompositeChartCssVariables = {
  root: '--chart-text-color' | '--chart-grid-color';
};

export interface CompositeChartProps
  extends
    BoxProps,
    Omit<GridChartBaseProps, 'orientation'>,
    StylesApiProps<CompositeChartFactory>,
    ElementProps<'div'> {
  /** Data used to display chart @category appearance */
  data: Record<string, any>[];

  /** An array of objects with `name` and `color` keys. Determines which data should be consumed from the `data` array. @category appearance */
  series: CompositeChartSeries[];

  /** Type of the curve @default 'monotone' @category appearance */
  curveType?: CompositeChartCurveType;

  /** Determines whether dots should be displayed @default true @category appearance */
  withDots?: boolean;

  /** Props passed down to all dots. Ignored if `withDots={false}` is set. */
  dotProps?: MantineChartDotProps;

  /** Props passed down to all active dots. Ignored if `withDots={false}` or `withTooltip={false}` is set. */
  activeDotProps?: MantineChartDotProps;

  /** Stroke width for the chart lines @default 2 @category appearance */
  strokeWidth?: number;

  /** Determines whether points with `null` values should be connected @default true @category appearance */
  connectNulls?: boolean;

  /** Additional components that are rendered inside recharts `AreaChart` component @category appearance */
  children?: React.ReactNode;

  /** Props passed down to recharts `Line` component */
  lineProps?:
    | ((series: CompositeChartSeries) => Partial<Omit<LineProps, 'ref'>>)
    | Partial<Omit<LineProps, 'ref'>>;

  /** Props passed down to recharts `Area` component */
  areaProps?:
    | ((series: CompositeChartSeries) => Partial<Omit<AreaProps<any, any>, 'ref'>>)
    | Partial<Omit<AreaProps<any, any>, 'ref'>>;

  /** Props passed down to recharts `Bar` component */
  barProps?:
    | ((series: CompositeChartSeries) => Partial<Omit<BarProps, 'ref'>>)
    | Partial<Omit<BarProps, 'ref'>>;

  /** Determines whether each point should have associated label @default false @category appearance */
  withPointLabels?: boolean;

  /** Determines whether a label with bar value should be displayed on top of each bar @default false @category appearance */
  withBarValueLabel?: boolean;

  /** Sets minimum height of the bar in px @default 0 @category appearance */
  minBarSize?: number;

  /** Maximum bar width in px @category appearance */
  maxBarWidth?: number;

  /** Props passed down to recharts `AreaChart` component */
  composedChartProps?: React.ComponentProps<typeof ReChartsCompositeChart>;
}

export type CompositeChartFactory = Factory<{
  props: CompositeChartProps;
  ref: HTMLDivElement;
  stylesNames: CompositeChartStylesNames;
  vars: CompositeChartCssVariables;
}>;

const defaultProps = {
  withXAxis: true,
  withYAxis: true,
  withTooltip: true,
  tooltipAnimationDuration: 0,
  tickLine: 'y',
  strokeDasharray: '5 5',
  gridAxis: 'x',
  withDots: true,
  connectNulls: true,
  strokeWidth: 2,
  curveType: 'monotone',
  accessibilityLayer: true,
} satisfies Partial<CompositeChartProps>;

const varsResolver = createVarsResolver<CompositeChartFactory>(
  (theme, { textColor, gridColor }) => ({
    root: {
      '--chart-text-color': textColor ? getThemeColor(textColor, theme) : undefined,
      '--chart-grid-color': gridColor ? getThemeColor(gridColor, theme) : undefined,
    },
  })
);

export const CompositeChart = factory<CompositeChartFactory>((_props) => {
  const props = useProps('CompositeChart', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    data,
    withLegend,
    legendProps,
    series,
    onMouseLeave,
    dataKey,
    withTooltip,
    withXAxis,
    withYAxis,
    gridAxis,
    tickLine,
    xAxisProps,
    yAxisProps,
    unit,
    tooltipAnimationDuration,
    strokeDasharray,
    gridProps,
    tooltipProps,
    referenceLines,
    referenceAreas,
    referenceDots,
    withDots,
    dotProps,
    activeDotProps,
    strokeWidth,
    connectNulls,
    curveType,
    dir,
    valueFormatter,
    children,
    lineProps,
    xAxisLabel,
    yAxisLabel,
    withRightYAxis,
    rightYAxisLabel,
    rightYAxisProps,
    withPointLabels,
    areaProps,
    barProps,
    withBarValueLabel,
    minBarSize,
    maxBarWidth,
    composedChartProps,
    attributes,
    accessibilityLayer,
    withBrush,
    brushProps,
    gridColor,
    textColor,
    ...others
  } = props;

  const theme = useMantineTheme();
  const withXTickLine = gridAxis !== 'none' && (tickLine === 'x' || tickLine === 'xy');
  const withYTickLine = gridAxis !== 'none' && (tickLine === 'y' || tickLine === 'xy');
  const [highlightedArea, setHighlightedArea] = useState<string | number | null>(null);
  const shouldHighlight = highlightedArea !== null;
  const handleMouseLeave = (event: React.MouseEvent<HTMLDivElement>) => {
    setHighlightedArea(null);
    onMouseLeave?.(event);
  };
  const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<CompositeChartFactory>({
    classNames,
    styles,
    props,
  });

  const getStyles = useStyles<CompositeChartFactory>({
    name: 'CompositeChart',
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

  const lines = series.map((item) => {
    const color = getThemeColor(item.color, theme);
    const dimmed = shouldHighlight && highlightedArea !== item.name;

    if (item.type === 'line') {
      return (
        <Line
          {...getStyles('line')}
          key={item.name}
          name={item.name}
          dataKey={item.name}
          dot={
            withDots
              ? {
                  fillOpacity: dimmed ? 0 : 1,
                  strokeOpacity: dimmed ? 0 : 1,
                  strokeWidth: 1,
                  fill: color,
                  stroke: color,
                  ...dotProps,
                }
              : false
          }
          activeDot={
            withDots && withTooltip
              ? {
                  fill: getContrastColor({ color: item.color, theme }),
                  stroke: color,
                  ...activeDotProps,
                }
              : false
          }
          fill={color}
          stroke={color}
          strokeWidth={strokeWidth}
          isAnimationActive={false}
          fillOpacity={dimmed ? 0 : 1}
          strokeOpacity={dimmed ? 0.5 : 1}
          connectNulls={connectNulls}
          type={curveType}
          strokeDasharray={item.strokeDasharray}
          yAxisId={item.yAxisId || undefined}
          label={withPointLabels ? <PointLabel valueFormatter={valueFormatter} /> : undefined}
          {...(typeof lineProps === 'function' ? lineProps(item) : lineProps)}
        />
      );
    }

    if (item.type === 'area') {
      return (
        <Area
          {...getStyles('area')}
          key={item.name}
          name={item.name}
          type={curveType}
          dataKey={item.name}
          fill={color}
          strokeWidth={strokeWidth}
          stroke={color}
          isAnimationActive={false}
          connectNulls={connectNulls}
          dot={
            withDots
              ? {
                  fillOpacity: dimmed ? 0 : 1,
                  strokeOpacity: dimmed ? 0 : 1,
                  strokeWidth: 1,
                  fill: color,
                  stroke: color,
                  ...dotProps,
                }
              : false
          }
          activeDot={
            withDots && withTooltip
              ? {
                  fill: getContrastColor({ color: item.color, theme }),
                  stroke: color,
                  strokeWidth: 2,
                  r: 4,
                  ...activeDotProps,
                }
              : false
          }
          fillOpacity={dimmed ? 0 : 0.2}
          strokeOpacity={dimmed ? 0.5 : 1}
          strokeDasharray={item.strokeDasharray}
          yAxisId={item.yAxisId || undefined}
          label={withPointLabels ? <PointLabel valueFormatter={valueFormatter} /> : undefined}
          {...(typeof areaProps === 'function' ? areaProps(item) : areaProps)}
        />
      );
    }

    if (item.type === 'bar') {
      return (
        <Bar
          {...getStyles('bar')}
          key={item.name}
          name={item.name}
          dataKey={item.name}
          fill={color}
          stroke={color}
          isAnimationActive={false}
          fillOpacity={dimmed ? 0.1 : 1}
          strokeOpacity={dimmed ? 0.2 : 0}
          yAxisId={item.yAxisId || undefined}
          minPointSize={minBarSize}
          {...(typeof barProps === 'function' ? barProps(item) : barProps)}
        >
          {withBarValueLabel && (
            <LabelList
              position="top"
              fontSize={12}
              fill="var(--chart-bar-label-color, var(--mantine-color-dimmed))"
              formatter={(val: any) => valueFormatter?.(val as any)}
            />
          )}
        </Bar>
      );
    }

    return null;
  });

  const referenceLinesItems = referenceLines?.map(
    ({ color: lineColor, labelPosition, ...line }, index) => {
      const color = getThemeColor(lineColor, theme);
      return (
        <ReferenceLine
          key={index}
          stroke={lineColor ? color : 'var(--chart-grid-color)'}
          strokeWidth={1}
          yAxisId={line.yAxisId || undefined}
          {...line}
          label={{
            fill: lineColor ? color : 'currentColor',
            fontSize: 12,
            position: labelPosition ?? 'insideBottomLeft',
            ...(typeof line.label === 'object' ? line.label : { value: line.label }),
          }}
          {...getStyles('referenceLine')}
        />
      );
    }
  );

  const referenceAreasItems = referenceAreas?.map(
    ({ color: areaColor, labelPosition, ...area }, index) => {
      const color = getThemeColor(areaColor, theme);
      return (
        <ReferenceArea
          key={index}
          fill={areaColor ? color : 'var(--chart-grid-color)'}
          fillOpacity={0.2}
          stroke={areaColor ? color : 'var(--chart-grid-color)'}
          strokeOpacity={0.6}
          yAxisId={area.yAxisId || undefined}
          {...area}
          label={{
            fill: areaColor ? color : 'currentColor',
            fontSize: 12,
            position: labelPosition ?? 'insideTop',
            ...(typeof area.label === 'object' ? area.label : { value: area.label }),
          }}
          {...getStyles('referenceArea')}
        />
      );
    }
  );

  const referenceDotsItems = referenceDots?.map(
    ({ color: dotColor, labelPosition, ...dot }, index) => {
      const color = getThemeColor(dotColor, theme);
      return (
        <ReferenceDot
          key={index}
          r={5}
          fill={dotColor ? color : 'var(--chart-grid-color)'}
          stroke="var(--mantine-color-body)"
          strokeWidth={2}
          yAxisId={dot.yAxisId || undefined}
          {...dot}
          label={{
            fill: dotColor ? color : 'currentColor',
            fontSize: 12,
            position: labelPosition ?? 'top',
            ...(typeof dot.label === 'object' ? dot.label : { value: dot.label }),
          }}
          {...getStyles('referenceDot')}
        />
      );
    }
  );

  const sharedYAxisProps = {
    axisLine: false,
    type: 'number' as const,
    tickLine: withYTickLine ? { stroke: 'currentColor' } : false,
    allowDecimals: true,
    unit,
    tickFormatter: valueFormatter,
    ...getStyles('axis'),
  };

  const { rootProps, chartProps, enabled } = getChartAccessibilityProps({
    root: { ...getStyles('root'), onMouseLeave: handleMouseLeave, dir: dir || 'ltr', ...others },
    props: others,
    chart: composedChartProps,
    accessibilityLayer,
    children,
  });

  return (
    <Box {...rootProps}>
      <ResponsiveContainer {...getStyles('container')}>
        <ReChartsCompositeChart
          data={data}
          maxBarSize={maxBarWidth}
          margin={{
            bottom: xAxisLabel ? 30 : undefined,
            left: yAxisLabel ? 10 : undefined,
            right: yAxisLabel ? 5 : undefined,
          }}
          {...composedChartProps}
          {...chartProps}
          accessibilityLayer={enabled}
        >
          {enabled && (
            <ChartAnnouncer
              series={series.map((item, index) => ({
                ...item,
                unit: unit || lines[index]?.props.unit?.toString(),
              }))}
              valueFormatter={valueFormatter}
            />
          )}
          {referenceAreasItems}
          {withLegend && (
            <Legend
              verticalAlign="top"
              content={(payload) => (
                <ChartLegend
                  payload={payload.payload}
                  onHighlight={setHighlightedArea}
                  legendPosition={getLegendPosition(legendProps, 'top')}
                  classNames={resolvedClassNames}
                  styles={resolvedStyles}
                  series={series}
                  attributes={attributes}
                />
              )}
              {...legendProps}
            />
          )}

          <XAxis
            hide={!withXAxis}
            dataKey={dataKey}
            tick={{ transform: 'translate(0, 10)', fontSize: 12, fill: 'currentColor' }}
            stroke=""
            interval="preserveStartEnd"
            tickLine={withXTickLine ? { stroke: 'currentColor' } : false}
            minTickGap={5}
            {...getStyles('axis')}
            {...xAxisProps}
          >
            {xAxisLabel && (
              <Label position="insideBottom" offset={-20} fontSize={12} {...getStyles('axisLabel')}>
                {xAxisLabel}
              </Label>
            )}
            {xAxisProps?.children}
          </XAxis>

          <YAxis
            orientation="left"
            tick={{ transform: 'translate(-10, 0)', fontSize: 12, fill: 'currentColor' }}
            hide={!withYAxis}
            {...sharedYAxisProps}
            {...yAxisProps}
          >
            {yAxisLabel && (
              <Label
                position="insideLeft"
                angle={-90}
                textAnchor="middle"
                fontSize={12}
                offset={-5}
                {...getStyles('axisLabel')}
              >
                {yAxisLabel}
              </Label>
            )}
            {yAxisProps?.children}
          </YAxis>

          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ transform: 'translate(10, 0)', fontSize: 12, fill: 'currentColor' }}
            hide={!withRightYAxis}
            {...sharedYAxisProps}
            {...rightYAxisProps}
          >
            {rightYAxisLabel && (
              <Label
                position="insideRight"
                angle={90}
                textAnchor="middle"
                fontSize={12}
                offset={-5}
                {...getStyles('axisLabel')}
              >
                {rightYAxisLabel}
              </Label>
            )}
            {rightYAxisProps?.children}
          </YAxis>

          <CartesianGrid
            strokeDasharray={strokeDasharray as string}
            vertical={gridAxis === 'y' || gridAxis === 'xy'}
            horizontal={gridAxis === 'x' || gridAxis === 'xy'}
            {...getStyles('grid')}
            {...gridProps}
          />

          {withTooltip && (
            <Tooltip
              animationDuration={tooltipAnimationDuration}
              isAnimationActive={tooltipAnimationDuration !== 0}
              position={{ y: 0 }}
              cursor={{
                stroke: 'var(--chart-grid-color)',
                strokeWidth: 1,
                strokeDasharray,
              }}
              content={({ label, payload, labelFormatter }) => (
                <ChartTooltip
                  label={labelFormatter && payload ? labelFormatter(label, payload) : label}
                  payload={payload}
                  unit={unit}
                  classNames={resolvedClassNames}
                  styles={resolvedStyles}
                  series={series}
                  valueFormatter={valueFormatter}
                  attributes={attributes}
                />
              )}
              {...tooltipProps}
            />
          )}

          {lines}
          {referenceLinesItems}
          {referenceDotsItems}
          {withBrush && (
            <ChartBrush
              dataKey={dataKey}
              classNames={resolvedClassNames}
              styles={resolvedStyles}
              {...brushProps}
            />
          )}
          {children}
        </ReChartsCompositeChart>
      </ResponsiveContainer>
    </Box>
  );
});

CompositeChart.displayName = '@mantine/charts/CompositeChart';
CompositeChart.classes = classes;
CompositeChart.varsResolver = varsResolver;

export namespace CompositeChart {
  export type Props = CompositeChartProps;
  export type StylesNames = CompositeChartStylesNames;
  export type CssVariables = CompositeChartCssVariables;
  export type Factory = CompositeChartFactory;
  export type Series = CompositeChartSeries;
  export type CurveType = CompositeChartCurveType;
}
