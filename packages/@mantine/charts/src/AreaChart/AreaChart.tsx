import { Fragment, useId, useState } from 'react';
import {
  Area,
  AreaProps,
  CartesianGrid,
  Label,
  Legend,
  AreaChart as ReChartsAreaChart,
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
import { PointLabel } from '../PointLabel/PointLabel';
import {
  BaseChartStylesNames,
  ChartSeries,
  GridChartBaseProps,
  MantineChartDotProps,
} from '../types';
import { getLegendPosition } from '../utils';
import { getChartAccessibilityProps } from '../utils/get-chart-accessibility-props/get-chart-accessibility-props';
import { AreaGradient } from './AreaGradient';
import { AreaSplit } from './AreaSplit';
import { getDefaultSplitOffset } from './get-split-offset';
import classes from '../grid-chart.module.css';

function valueToPercent(value: number) {
  return `${(value * 100).toFixed(0)}%`;
}

export interface AreaChartSeries extends ChartSeries {
  strokeDasharray?: string | number;
  color: MantineColor;
  curveType?: AreaChartCurveType;
}

export type AreaChartType = 'default' | 'stacked' | 'percent' | 'split' | 'stream';

export type AreaChartCurveType =
  | 'bump'
  | 'linear'
  | 'natural'
  | 'monotone'
  | 'step'
  | 'stepBefore'
  | 'stepAfter';

export type AreaChartStylesNames =
  | 'area'
  | BaseChartStylesNames
  | ChartLegendStylesNames
  | ChartTooltipStylesNames;

export type AreaChartCSSVariables = {
  root: '--chart-text-color' | '--chart-grid-color';
};

export interface AreaChartProps
  extends
    BoxProps,
    Omit<GridChartBaseProps, 'withXAxis' | 'withYAxis'>,
    StylesApiProps<AreaChartFactory>,
    ElementProps<'div'> {
  /** An array of objects with `name` and `color` keys. Determines which data should be consumed from the `data` array. @category appearance */
  series: AreaChartSeries[];

  /** Determines whether x-axis should be displayed. Defaults to `false` for `type="stream"` with `orientation="vertical"` – the floating baseline makes the values not meaningful to read off. @default true @category appearance */
  withXAxis?: boolean;

  /** Determines whether y-axis should be displayed. Defaults to `false` for `type="stream"` with `orientation="horizontal"` – the floating baseline makes the values not meaningful to read off. @default true @category appearance */
  withYAxis?: boolean;

  /** Controls how chart areas are positioned relative to each other. Set to `'stream'` to render a streamgraph. @default 'default' @category appearance */
  type?: AreaChartType;

  /** Determines whether the chart area should be represented with a gradient instead of the solid color @default false @category appearance */
  withGradient?: boolean;

  /** Type of the curve @default 'monotone' @category appearance */
  curveType?: AreaChartCurveType;

  /** Determines whether dots should be displayed @default true @category appearance */
  withDots?: boolean;

  /** Props passed down to all dots. Ignored if `withDots={false}` is set. */
  dotProps?: MantineChartDotProps;

  /** Props passed down to all active dots. Ignored if `withDots={false}` or `withTooltip={false}` is set. */
  activeDotProps?: MantineChartDotProps;

  /** Stroke width for the chart areas @default 2 @category appearance */
  strokeWidth?: number;

  /** Props passed down to recharts `AreaChart` component */
  areaChartProps?: React.ComponentProps<typeof ReChartsAreaChart>;

  /** Controls fill opacity of all areas @default 0.2 @category appearance */
  fillOpacity?: number;

  /** A tuple of colors used when `type="split"` is set, ignored in all other cases. A tuple may include theme colors reference or any valid CSS colors @default ['green.7', 'red.7'] @category appearance */
  splitColors?: [MantineColor, MantineColor];

  /** Offset for the split gradient. By default, value is inferred from `data` and `series` if possible. Must be generated from the data array with `getSplitOffset` function. @category appearance */
  splitOffset?: number;

  /** If set, points with `null` values are connected @default true @category appearance */
  connectNulls?: boolean;

  /** Additional components that are rendered inside recharts `AreaChart` component @category appearance */
  children?: React.ReactNode;

  /** Props passed down to recharts `Area` component */
  areaProps?:
    | ((series: AreaChartSeries) => Partial<Omit<AreaProps<any, any>, 'ref'>>)
    | Partial<Omit<AreaProps<any, any>, 'ref'>>;

  /** If set, each point has an associated label @default false @category appearance */
  withPointLabels?: boolean;
}

export type AreaChartFactory = Factory<{
  props: AreaChartProps;
  ref: HTMLDivElement;
  stylesNames: AreaChartStylesNames;
  vars: AreaChartCSSVariables;
}>;

const defaultProps = {
  withDots: true,
  withTooltip: true,
  connectNulls: true,
  strokeWidth: 2,
  tooltipAnimationDuration: 0,
  fillOpacity: 0.2,
  tickLine: 'y',
  strokeDasharray: '5 5',
  curveType: 'monotone',
  gridAxis: 'x',
  type: 'default',
  splitColors: ['green.7', 'red.7'],
  orientation: 'horizontal',
  accessibilityLayer: true,
} satisfies Partial<AreaChartProps>;

const varsResolver = createVarsResolver<AreaChartFactory>((theme, { textColor, gridColor }) => ({
  root: {
    '--chart-text-color': textColor ? getThemeColor(textColor, theme) : undefined,
    '--chart-grid-color': gridColor ? getThemeColor(gridColor, theme) : undefined,
  },
}));

export const AreaChart = factory<AreaChartFactory>((_props) => {
  const props = useProps('AreaChart', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    data,
    series,
    withGradient,
    dataKey,
    withXAxis: withXAxisProp,
    withYAxis: withYAxisProp,
    curveType,
    gridProps,
    withDots,
    tickLine,
    strokeDasharray,
    gridAxis,
    unit,
    yAxisProps,
    xAxisProps,
    dotProps,
    activeDotProps,
    strokeWidth,
    tooltipAnimationDuration,
    type,
    legendProps,
    tooltipProps,
    withLegend,
    withTooltip,
    areaChartProps,
    fillOpacity,
    splitColors,
    splitOffset,
    connectNulls,
    onMouseLeave,
    orientation,
    referenceLines,
    referenceAreas,
    referenceDots,
    dir,
    valueFormatter,
    children,
    areaProps,
    xAxisLabel,
    yAxisLabel,
    withRightYAxis,
    rightYAxisLabel,
    rightYAxisProps,
    withPointLabels,
    gridColor,
    textColor,
    attributes,
    accessibilityLayer,
    withBrush,
    brushProps,
    ...others
  } = props;

  const theme = useMantineTheme();
  const baseId = useId();
  const splitId = `${baseId}-split`;
  const withXTickLine = gridAxis !== 'none' && (tickLine === 'x' || tickLine === 'xy');
  const withYTickLine = gridAxis !== 'none' && (tickLine === 'y' || tickLine === 'xy');
  const isAnimationActive = (tooltipAnimationDuration || 0) > 0;
  const _withGradient = typeof withGradient === 'boolean' ? withGradient : type === 'default';
  const stacked = type === 'stacked' || type === 'percent' || type === 'stream';
  const withXAxis = withXAxisProp ?? !(type === 'stream' && orientation === 'vertical');
  const withYAxis = withYAxisProp ?? !(type === 'stream' && orientation === 'horizontal');
  const [highlightedArea, setHighlightedArea] = useState<string | number | null>(null);
  const shouldHighlight = highlightedArea !== null;
  const handleMouseLeave = (event: React.MouseEvent<HTMLDivElement>) => {
    setHighlightedArea(null);
    onMouseLeave?.(event);
  };

  const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<AreaChartFactory>({
    classNames,
    styles,
    props,
  });

  const getStyles = useStyles<AreaChartFactory>({
    name: 'AreaChart',
    classes: classes as any,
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

  const dotsAreas = series.map((item) => {
    const color = getThemeColor(item.color, theme);
    const dimmed = shouldHighlight && highlightedArea !== item.name;
    return (
      <Area
        {...getStyles('area')}
        activeDot={
          withTooltip
            ? {
                fill: getContrastColor({ color: item.color, theme }),
                stroke: color,
                strokeWidth: 2,
                r: 4,
                ...activeDotProps,
              }
            : false
        }
        dot={{ fill: color, fillOpacity: dimmed ? 0 : 1, strokeWidth: 2, r: 4, ...dotProps }}
        key={item.name}
        name={item.name}
        type={curveType}
        dataKey={item.name}
        fill="none"
        strokeWidth={strokeWidth}
        stroke="none"
        isAnimationActive={false}
        connectNulls={connectNulls}
        stackId={stacked ? 'stack-dots' : undefined}
        yAxisId={item.yAxisId || undefined}
        {...(typeof areaProps === 'function' ? areaProps(item) : areaProps)}
      />
    );
  });

  const resolvedAreaProps = series.map((item) => ({
    ...(typeof areaProps === 'function' ? areaProps(item) : areaProps),
  }));

  const areas = series.map((item, index) => {
    const id = `${baseId}-${item.color.replace(/[^a-zA-Z0-9]/g, '')}`;
    const color = getThemeColor(item.color, theme);
    const dimmed = shouldHighlight && highlightedArea !== item.name;

    return (
      <Fragment key={item.name}>
        <defs>
          <AreaGradient
            color={color}
            withGradient={_withGradient}
            id={id}
            fillOpacity={fillOpacity}
          />
        </defs>
        <Area
          {...getStyles('area')}
          activeDot={false}
          dot={false}
          name={item.name}
          type={item.curveType ?? curveType}
          dataKey={item.name}
          fill={type === 'split' ? `url(#${splitId})` : `url(#${id})`}
          strokeWidth={strokeWidth}
          stroke={color}
          isAnimationActive={false}
          connectNulls={connectNulls}
          stackId={stacked ? 'stack' : undefined}
          fillOpacity={dimmed ? 0 : 1}
          strokeOpacity={dimmed ? 0.5 : 1}
          strokeDasharray={item.strokeDasharray}
          yAxisId={item.yAxisId || undefined}
          label={withPointLabels ? <PointLabel valueFormatter={valueFormatter} /> : undefined}
          {...resolvedAreaProps[index]}
        />
      </Fragment>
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

  const tickFormatter = type === 'percent' ? valueToPercent : valueFormatter;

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
    root: { ...getStyles('root'), onMouseLeave: handleMouseLeave, dir: dir || 'ltr', ...others },
    props: others,
    chart: areaChartProps,
    accessibilityLayer,
    children,
  });

  return (
    <Box {...rootProps}>
      <ResponsiveContainer {...getStyles('container')}>
        <ReChartsAreaChart
          data={data}
          stackOffset={type === 'percent' ? 'expand' : type === 'stream' ? 'wiggle' : undefined}
          layout={orientation}
          margin={{
            bottom: xAxisLabel ? 30 : undefined,
            left: yAxisLabel ? 10 : undefined,
            right: yAxisLabel ? 5 : undefined,
          }}
          {...areaChartProps}
          {...chartProps}
          accessibilityLayer={enabled}
        >
          {enabled && (
            <ChartAnnouncer
              series={series.map((item, index) => ({
                ...item,
                unit: unit || resolvedAreaProps[index]?.unit?.toString(),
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

          <CartesianGrid
            strokeDasharray={strokeDasharray as string}
            vertical={gridAxis === 'y' || gridAxis === 'xy'}
            horizontal={gridAxis === 'x' || gridAxis === 'xy'}
            {...getStyles('grid')}
            {...gridProps}
          />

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

          {withTooltip && (
            <Tooltip
              animationDuration={tooltipAnimationDuration}
              isAnimationActive={isAnimationActive}
              position={orientation === 'vertical' ? {} : { y: 0 }}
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

          {type === 'split' && (
            <defs>
              <AreaSplit
                colors={splitColors}
                id={splitId}
                offset={splitOffset ?? getDefaultSplitOffset({ data, series })}
                fillOpacity={fillOpacity}
              />
            </defs>
          )}

          {areas}
          {withDots && dotsAreas}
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
        </ReChartsAreaChart>
      </ResponsiveContainer>
    </Box>
  );
});

AreaChart.classes = classes;
AreaChart.varsResolver = varsResolver;
AreaChart.displayName = '@mantine/charts/AreaChart';

export namespace AreaChart {
  export type Props = AreaChartProps;
  export type StylesNames = AreaChartStylesNames;
  export type Factory = AreaChartFactory;
  export type Type = AreaChartType;
  export type Series = AreaChartSeries;
  export type CurveType = AreaChartCurveType;
}
