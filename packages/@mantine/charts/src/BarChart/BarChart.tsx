import React, { useState } from 'react';
import {
  Bar,
  BarProps,
  BarShapeProps,
  CartesianGrid,
  Label,
  LabelList,
  LabelListProps,
  Legend,
  BarChart as ReChartsBarChart,
  Rectangle,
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
  getThemeColor,
  MantineColor,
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
import type { BaseChartStylesNames, ChartSeries, GridChartBaseProps } from '../types';
import { getLegendPosition } from '../utils';
import { getChartAccessibilityProps } from '../utils/get-chart-accessibility-props/get-chart-accessibility-props';
import classes from '../grid-chart.module.css';

function valueToPercent(value: number) {
  return `${(value * 100).toFixed(0)}%`;
}

export interface BarChartSeries extends ChartSeries {
  stackId?: string;
}

export type BarChartType = 'default' | 'stacked' | 'percent' | 'waterfall';

export type BarChartStylesNames =
  | 'bar'
  | BaseChartStylesNames
  | ChartLegendStylesNames
  | ChartTooltipStylesNames;

export type BarChartCssVariables = {
  root:
    | '--chart-text-color'
    | '--chart-grid-color'
    | '--chart-cursor-fill'
    | '--chart-bar-label-color';
};

export interface BarChartProps
  extends BoxProps, GridChartBaseProps, StylesApiProps<BarChartFactory>, ElementProps<'div'> {
  /** Data used to display chart. @category appearance */
  data: Record<string, any>[];

  /** An array of objects with `name` and `color` keys. Determines which data should be consumed from the `data` array. @category appearance */
  series: BarChartSeries[];

  /** Controls how bars are positioned relative to each other @default 'default' @category appearance */
  type?: BarChartType;

  /** Controls fill opacity of all bars @default 1 @category appearance */
  fillOpacity?: number;

  /** Fill of hovered bar section, by default value is based on color scheme @category appearance */
  cursorFill?: MantineColor;

  /** Props passed down to recharts `BarChart` component */
  barChartProps?: React.ComponentProps<typeof ReChartsBarChart>;

  /** Additional components that are rendered inside recharts `BarChart` component @category appearance */
  children?: React.ReactNode;

  /** Props passed down to recharts `Bar` component */
  barProps?:
    | ((series: BarChartSeries) => Partial<Omit<BarProps, 'ref'>>)
    | Partial<Omit<BarProps, 'ref'>>;

  /** Determines whether a label with bar value should be displayed on top of each bar, incompatible with `type="stacked"` and `type="percent"` @default false @category appearance */
  withBarValueLabel?: boolean;

  /** Props passed down to recharts `LabelList` component */
  valueLabelProps?:
    | ((series: BarChartSeries) => Partial<Omit<LabelListProps, 'ref'>>)
    | Partial<LabelListProps>;

  /** Sets minimum height of the bar in px @default 0 @category appearance */
  minBarSize?: number;

  /** Maximum bar width in px @category appearance */
  maxBarWidth?: number;

  /** Controls color of the bar label, by default the value is determined by the chart orientation @category appearance */
  barLabelColor?: MantineColor;

  /** A function to assign dynamic bar color based on its value @category appearance */
  getBarColor?: (value: number, series: BarChartSeries) => MantineColor;
}

export type BarChartFactory = Factory<{
  props: BarChartProps;
  ref: HTMLDivElement;
  stylesNames: BarChartStylesNames;
  vars: BarChartCssVariables;
}>;

const defaultProps = {
  withXAxis: true,
  withYAxis: true,
  withTooltip: true,
  tooltipAnimationDuration: 0,
  fillOpacity: 1,
  tickLine: 'y',
  strokeDasharray: '5 5',
  gridAxis: 'x',
  type: 'default',
  accessibilityLayer: true,
} satisfies Partial<BarChartProps>;

const varsResolver = createVarsResolver<BarChartFactory>(
  (theme, { textColor, gridColor, cursorFill, barLabelColor }) => ({
    root: {
      '--chart-text-color': textColor ? getThemeColor(textColor, theme) : undefined,
      '--chart-grid-color': gridColor ? getThemeColor(gridColor, theme) : undefined,
      '--chart-cursor-fill': cursorFill ? getThemeColor(cursorFill, theme) : undefined,
      '--chart-bar-label-color': barLabelColor ? getThemeColor(barLabelColor, theme) : undefined,
    },
  })
);

function calculateCumulativeTotal(waterfallData: Record<string, any>[], dataKey: string) {
  let start: number = 0;
  let end: number = 0;
  return waterfallData.map((item) => {
    const result = { ...item };
    if (result.standalone) {
      for (const prop in result) {
        if (typeof result[prop] === 'number' && prop !== dataKey) {
          result[prop] = [0, result[prop]];
        }
      }
    } else {
      for (const prop in result) {
        if (typeof result[prop] === 'number' && prop !== dataKey) {
          end += result[prop];
          result[prop] = [start, end];
          start = end;
        }
      }
    }
    return result;
  });
}

export const BarChart = factory<BarChartFactory>((_props) => {
  const props = useProps('BarChart', defaultProps, _props);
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
    fillOpacity,
    barChartProps,
    type,
    orientation,
    dir,
    valueFormatter,
    children,
    barProps,
    xAxisLabel,
    yAxisLabel,
    withBarValueLabel,
    valueLabelProps,
    withRightYAxis,
    rightYAxisLabel,
    rightYAxisProps,
    minBarSize,
    maxBarWidth,
    mod,
    getBarColor,
    gridColor,
    textColor,
    attributes,
    accessibilityLayer,
    withBrush,
    brushProps,
    ...others
  } = props;

  const theme = useMantineTheme();
  const withXTickLine = gridAxis !== 'none' && (tickLine === 'x' || tickLine === 'xy');
  const withYTickLine = gridAxis !== 'none' && (tickLine === 'y' || tickLine === 'xy');
  const [highlightedArea, setHighlightedArea] = useState<string | number | null>(null);
  const shouldHighlight = highlightedArea !== null;
  const stacked = type === 'stacked' || type === 'percent';
  const tickFormatter = type === 'percent' ? valueToPercent : valueFormatter;

  const handleMouseLeave = (event: React.MouseEvent<HTMLDivElement>) => {
    setHighlightedArea(null);
    onMouseLeave?.(event);
  };
  const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<BarChartFactory>({
    classNames,
    styles,
    props,
  });

  const inputData = type === 'waterfall' ? calculateCumulativeTotal(data, dataKey) : data;

  const getStyles = useStyles<BarChartFactory>({
    name: 'BarChart',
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

  const bars = series.map((item) => {
    const color = getThemeColor(item.color, theme);
    const dimmed = shouldHighlight && highlightedArea !== item.name;
    const resolvedBarProps = typeof barProps === 'function' ? barProps(item) : barProps;
    const userShape = resolvedBarProps?.shape;
    const barFill = resolvedBarProps?.fill;
    const fallbackFill = typeof barFill === 'string' ? barFill : (barFill?.color ?? color);

    return (
      <Bar
        {...getStyles('bar')}
        key={item.name}
        name={item.name}
        dataKey={item.name}
        fill={color}
        stroke={color}
        isAnimationActive={false}
        fillOpacity={dimmed ? 0.1 : fillOpacity}
        strokeOpacity={dimmed ? 0.2 : 0}
        stackId={stacked ? 'stack' : item.stackId || undefined}
        yAxisId={item.yAxisId || undefined}
        minPointSize={minBarSize}
        {...resolvedBarProps}
        shape={(shapeProps: BarShapeProps) => {
          const entry = shapeProps.payload;
          const shapeFill =
            typeof shapeProps.fill === 'string' && shapeProps.fill !== entry?.fill
              ? shapeProps.fill
              : fallbackFill;
          const cellColor = entry?.color
            ? getThemeColor(entry.color, theme)
            : typeof getBarColor === 'function'
              ? getThemeColor(getBarColor(entry?.[item.name], item), theme)
              : shapeFill;
          const coloredProps = { ...shapeProps, fill: cellColor };
          if (typeof userShape === 'function') {
            return (userShape as (props: BarShapeProps) => React.ReactElement)(coloredProps);
          }
          if (React.isValidElement(userShape)) {
            return React.cloneElement(userShape, coloredProps as any);
          }
          if (typeof userShape === 'object' && userShape) {
            return <Rectangle {...coloredProps} {...(userShape as any)} />;
          }
          return <Rectangle {...coloredProps} />;
        }}
      >
        {withBarValueLabel && (
          <LabelList
            position={orientation === 'vertical' ? 'right' : 'top'}
            fontSize={12}
            fill="var(--chart-bar-label-color, var(--mantine-color-dimmed))"
            formatter={(val: any) => tickFormatter?.(val as any)}
            {...(typeof valueLabelProps === 'function' ? valueLabelProps(item) : valueLabelProps)}
          />
        )}
      </Bar>
    );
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
    ...(orientation === 'vertical'
      ? { dataKey, type: 'category' as const }
      : { type: 'number' as const }),
    tickLine: withYTickLine ? { stroke: 'currentColor' } : false,
    allowDecimals: true,
    unit,
    tickFormatter: orientation === 'vertical' ? undefined : tickFormatter,
    ...getStyles('axis'),
  };

  const { rootProps, chartProps, enabled } = getChartAccessibilityProps({
    root: {
      ...getStyles('root'),
      onMouseLeave: handleMouseLeave,
      dir: dir || 'ltr',
      mod: [{ orientation }, mod],
      ...others,
    },
    props: others,
    chart: barChartProps,
    accessibilityLayer,
    children,
  });

  return (
    <Box {...rootProps}>
      <ResponsiveContainer {...getStyles('container')}>
        <ReChartsBarChart
          data={inputData}
          stackOffset={type === 'percent' ? 'expand' : undefined}
          layout={orientation}
          maxBarSize={maxBarWidth}
          margin={{
            bottom: xAxisLabel ? 30 : undefined,
            left: yAxisLabel ? 10 : undefined,
            right: yAxisLabel ? 5 : undefined,
          }}
          {...barChartProps}
          {...chartProps}
          accessibilityLayer={enabled}
        >
          {enabled && (
            <ChartAnnouncer
              series={series.map((item, index) => ({
                ...item,
                unit: unit || bars[index]?.props.unit?.toString(),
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
                  showColor={type !== 'waterfall'}
                  attributes={attributes}
                />
              )}
              {...legendProps}
            />
          )}

          <XAxis
            hide={!withXAxis}
            {...(orientation === 'vertical' ? { type: 'number' } : { dataKey })}
            tick={{ transform: 'translate(0, 10)', fontSize: 12, fill: 'currentColor' }}
            stroke=""
            interval="preserveStartEnd"
            tickLine={withXTickLine ? { stroke: 'currentColor' } : false}
            minTickGap={5}
            tickFormatter={orientation === 'vertical' ? tickFormatter : undefined}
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
              position={orientation === 'vertical' ? {} : { y: 0 }}
              cursor={{
                stroke: 'var(--chart-grid-color)',
                strokeWidth: 1,
                strokeDasharray,
                fill: 'var(--chart-cursor-fill)',
              }}
              content={({ label, payload, labelFormatter }) => (
                <ChartTooltip
                  label={labelFormatter && payload ? labelFormatter(label, payload) : label}
                  payload={payload}
                  type={type === 'waterfall' ? 'scatter' : undefined}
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

          {bars}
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
        </ReChartsBarChart>
      </ResponsiveContainer>
    </Box>
  );
});

BarChart.displayName = '@mantine/charts/BarChart';
BarChart.classes = classes;
BarChart.varsResolver = varsResolver;

export namespace BarChart {
  export type Props = BarChartProps;
  export type CssVariables = BarChartCssVariables;
  export type Factory = BarChartFactory;
  export type Series = BarChartSeries;
  export type StylesNames = BarChartStylesNames;
  export type Type = BarChartType;
}
