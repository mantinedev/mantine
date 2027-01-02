import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  SunburstChart as RechartsSunburstChart,
  SunburstChartProps as RechartsSunburstChartProps,
  Tooltip,
  TooltipProps,
} from 'recharts';
import {
  alpha,
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  getAutoContrastValue,
  getThemeColor,
  isLightColor,
  MantineColor,
  rem,
  StylesApiProps,
  useMantineTheme,
  useProps,
  useResolvedStylesApi,
  useStyles,
} from '@mantine/core';
import { ChartLegendStylesNames } from '../ChartLegend';
import { ChartTooltip, ChartTooltipStylesNames } from '../ChartTooltip/ChartTooltip';
import {
  HierarchyChartLegend,
  HierarchyChartLegendOptions,
} from '../HierarchyChartLegend/HierarchyChartLegend';
import { getLegendPosition } from '../utils';
import { getSunburstGeometry } from './get-sunburst-geometry';
import { getSunburstLabels } from './get-sunburst-labels';
import {
  getSunburstRechartsDataKey,
  ResolvedSunburstNode,
  resolveSunburstData,
} from './resolve-sunburst-data';
import classes from './SunburstChart.module.css';

export interface SunburstChartData {
  name: string;
  value?: number;
  color?: MantineColor;
  children?: SunburstChartData[];
  [key: string]: unknown;
}

export type SunburstChartStylesNames =
  | 'root'
  | 'chart'
  | 'legendWrapper'
  | ChartTooltipStylesNames
  | ChartLegendStylesNames;
export type SunburstChartCssVariables = {
  root: '--chart-stroke-color' | '--chart-size';
};

export interface SunburstChartProps
  extends BoxProps, StylesApiProps<SunburstChartFactory>, ElementProps<'div'> {
  /** Data used to render chart @category appearance */
  data: SunburstChartData[];

  /** Key in data object for the value @default 'value' @category appearance */
  dataKey?: string;

  /** Determines whether the tooltip should be displayed when a node is hovered @default true @category appearance */
  withTooltip?: boolean;

  /** Determines whether the legend for top-level nodes should be displayed @default false @category appearance */
  withLegend?: boolean;

  /** Props passed down to recharts `Legend` component, supports top and bottom positions */
  legendProps?: HierarchyChartLegendOptions;

  /** Tooltip animation duration in ms @default 0 @category appearance */
  tooltipAnimationDuration?: number;

  /** Props passed down to `Tooltip` recharts component */
  tooltipProps?: Omit<TooltipProps<any, any>, 'ref'>;

  /** Props passed down to recharts `SunburstChart` component */
  sunburstChartProps?: Partial<
    Omit<
      RechartsSunburstChartProps,
      'ref' | 'data' | 'dataKey' | 'startAngle' | 'endAngle' | 'innerRadius' | 'textOptions'
    >
  >;

  /** Controls color of the sectors stroke, by default depends on color scheme @category appearance */
  strokeColor?: MantineColor;

  /** Controls chart width and height @default 300 @category appearance */
  size?: number;

  /** Controls the radius of the inner circle at the center of the chart @default 50 @category appearance */
  innerRadius?: number;

  /** Gap between sectors and rings in px @default 1 @category appearance */
  gap?: number;

  /** Angle in degrees from which the chart should start @default 0 @category appearance */
  startAngle?: number;

  /** Angle in degrees at which the chart should end @default startAngle + 360 @category appearance */
  endAngle?: number;

  /** Determines whether value labels are displayed inside each sector @default false @category appearance */
  withLabels?: boolean;

  /** Determines whether label color should be black or white depending on the sector fill to improve contrast @default theme.autoContrast @category appearance */
  autoContrast?: boolean;

  /** A function to format values inside the tooltip and labels @category appearance */
  valueFormatter?: (value: number) => string;

  /** Additional elements rendered inside `SunburstChart` component @category appearance */
  children?: React.ReactNode;
}

export type SunburstChartFactory = Factory<{
  props: SunburstChartProps;
  ref: HTMLDivElement;
  stylesNames: SunburstChartStylesNames;
  vars: SunburstChartCssVariables;
}>;

const defaultProps = {
  dataKey: 'value',
  withTooltip: true,
  tooltipAnimationDuration: 0,
  size: 300,
  innerRadius: 50,
  gap: 1,
  startAngle: 0,
} satisfies Partial<SunburstChartProps>;

const varsResolver = createVarsResolver<SunburstChartFactory>((theme, { strokeColor, size }) => ({
  root: {
    '--chart-stroke-color': strokeColor ? getThemeColor(strokeColor, theme) : undefined,
    '--chart-size': rem(size),
  },
}));

const CHART_STROKE = 'var(--chart-stroke-color, var(--mantine-color-body))';
const LABEL_FONT_SIZE_PX = 12;

function dimSunburstNode(node: ResolvedSunburstNode): ResolvedSunburstNode {
  return {
    ...node,
    fill: alpha(node.fill, 0.2),
    children: node.children?.map(dimSunburstNode),
  };
}

export const SunburstChart = factory<SunburstChartFactory>((_props) => {
  const props = useProps('SunburstChart', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    data,
    dataKey,
    withTooltip,
    withLegend,
    legendProps,
    tooltipAnimationDuration,
    tooltipProps,
    sunburstChartProps,
    strokeColor,
    size,
    innerRadius,
    gap,
    startAngle,
    endAngle,
    withLabels,
    autoContrast,
    valueFormatter,
    children,
    attributes,
    mod,
    ...others
  } = props;

  const theme = useMantineTheme();
  const _autoContrast = getAutoContrastValue(autoContrast, theme);
  const [legendPortal, setLegendPortal] = useState<HTMLDivElement | null>(null);
  const [highlightedIndex, setHighlightedIndex] = useState<number | null>(null);

  const getStyles = useStyles<SunburstChartFactory>({
    name: 'SunburstChart',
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

  const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<SunburstChartFactory>({
    classNames,
    styles,
    props,
  });

  const [containerSize, setContainerSize] = useState<{ width: number; height: number } | null>(
    null
  );

  const resolved = useMemo(
    () => resolveSunburstData(data, theme, dataKey!),
    [data, theme, dataKey]
  );

  const chartData = useMemo(
    () =>
      !withLegend || highlightedIndex === null
        ? resolved.root
        : {
            ...resolved.root,
            children: resolved.root.children.map((node, index) =>
              index === highlightedIndex ? node : dimSunburstNode(node)
            ),
          },
    [resolved.root, withLegend, highlightedIndex]
  );

  const width = containerSize?.width ?? size!;
  const height = containerSize?.height ?? size!;
  const ringPadding = sunburstChartProps?.ringPadding ?? 0;
  const { thickness, rechartsOuterRadius } = getSunburstGeometry({
    width,
    height,
    innerRadius: innerRadius!,
    outerRadius: sunburstChartProps?.outerRadius,
    ringPadding,
    depth: resolved.depth,
  });
  const resolvedEndAngle = endAngle ?? startAngle! + 360;

  const labels = withLabels
    ? getSunburstLabels({
        root: resolved.root,
        cx: sunburstChartProps?.cx ?? width / 2,
        cy: sunburstChartProps?.cy ?? height / 2,
        innerRadius: innerRadius!,
        thickness,
        ringPadding,
        startAngle: startAngle!,
        angleSpan: resolvedEndAngle - startAngle!,
        fontSize: LABEL_FONT_SIZE_PX,
        valueFormatter,
      })
    : [];

  const chart = (
    <ResponsiveContainer
      onResize={(nextWidth, nextHeight) => {
        const next = { width: Math.round(nextWidth), height: Math.round(nextHeight) };
        setContainerSize((current) =>
          current?.width === next.width && current?.height === next.height ? current : next
        );
      }}
    >
      <RechartsSunburstChart
        data={chartData as any}
        dataKey={getSunburstRechartsDataKey(dataKey!)}
        padding={gap}
        ringPadding={0}
        stroke={CHART_STROKE}
        {...sunburstChartProps}
        innerRadius={innerRadius}
        startAngle={startAngle}
        endAngle={resolvedEndAngle}
        outerRadius={rechartsOuterRadius}
        textOptions={{ display: 'none' }}
      >
        {withTooltip && (
          <Tooltip
            animationDuration={tooltipAnimationDuration}
            isAnimationActive={!!tooltipAnimationDuration}
            content={({ payload }) => (
              <ChartTooltip
                payload={
                  payload?.map((item) => ({
                    name: item.name as string,
                    value: item.value as number,
                    color: (item.payload as any)?.fill,
                  })) || []
                }
                classNames={resolvedClassNames}
                styles={resolvedStyles}
                type="radial"
                valueFormatter={valueFormatter}
                attributes={attributes}
              />
            )}
            {...tooltipProps}
          />
        )}

        {labels.length > 0 && (
          <g pointerEvents="none">
            {labels.map((label) => (
              <text
                key={label.key}
                data-sunburst-label
                x={label.x}
                y={label.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={LABEL_FONT_SIZE_PX}
                fill={
                  _autoContrast && isLightColor(label.sectorFill, theme.luminanceThreshold)
                    ? 'var(--mantine-color-black)'
                    : 'var(--mantine-color-white)'
                }
              >
                {label.text}
              </text>
            ))}
          </g>
        )}

        {withLegend && (
          <HierarchyChartLegend
            portal={legendPortal}
            legendProps={legendProps}
            payload={resolved.root.children.map((node, index) => ({
              value: node.name,
              dataKey: node.name,
              color: node.fill,
              highlightKey: index,
            }))}
            onHighlight={(value) => setHighlightedIndex(typeof value === 'number' ? value : null)}
            classNames={resolvedClassNames}
            styles={resolvedStyles}
            attributes={attributes}
            centered
          />
        )}

        {children}
      </RechartsSunburstChart>
    </ResponsiveContainer>
  );

  return (
    <Box
      size={size}
      role={others['aria-label'] || others['aria-labelledby'] ? 'img' : undefined}
      mod={[{ 'with-legend': withLegend }, mod]}
      {...getStyles('root')}
      {...others}
    >
      {withLegend ? <div {...getStyles('chart')}>{chart}</div> : chart}
      {withLegend && (
        <Box
          ref={setLegendPortal}
          mod={{ position: getLegendPosition(legendProps, 'bottom') }}
          {...getStyles('legendWrapper')}
        />
      )}
    </Box>
  );
});

SunburstChart.displayName = '@mantine/charts/SunburstChart';
SunburstChart.classes = classes;
SunburstChart.varsResolver = varsResolver;
