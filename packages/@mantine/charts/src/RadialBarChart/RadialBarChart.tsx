import { useState } from 'react';
import {
  Legend,
  LegendProps,
  PolarAngleAxis,
  RadialBar,
  RadialBarProps,
  RadialBarChart as ReChartsRadialBarChart,
  ResponsiveContainer,
  Tooltip,
  TooltipProps,
} from 'recharts';
import {
  Box,
  BoxProps,
  ColorSwatch,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  getThemeColor,
  Group,
  Paper,
  StylesApiProps,
  useMantineTheme,
  useProps,
  useResolvedStylesApi,
  useStyles,
} from '@mantine/core';
import { ChartAnnouncer } from '../ChartAnnouncer/ChartAnnouncer';
import { ChartLegend, ChartLegendStylesNames } from '../ChartLegend';
import { getLegendPosition } from '../utils';
import { getChartAccessibilityProps } from '../utils/get-chart-accessibility-props/get-chart-accessibility-props';
import classes from './RadialBarChart.module.css';

export type RadialBarChartStylesNames = 'root' | 'tooltip' | ChartLegendStylesNames;
export type RadialBarChartCssVariables = {
  root: '--chart-empty-background';
};

export interface RadialBarChartProps
  extends BoxProps, StylesApiProps<RadialBarChartFactory>, ElementProps<'div'> {
  /** Chart data @category appearance */
  data: Record<string, any>[];

  /** Key from data object to use as data key @category appearance */
  dataKey: string;

  /** Numeric domain of the angular axis, calculated from data by default @category appearance */
  domain?: [number, number];

  /** A function to format values in labels and tooltip @category appearance */
  valueFormatter?: (value: number) => string;

  /** Size of bars in px, `20` by default @category appearance */
  barSize?: number;

  /** Determines whether empty bars area should be visible @default true @category appearance */
  withBackground?: boolean;

  /** Determines whether labels should be displayed @default false @category appearance */
  withLabels?: boolean;

  /** Determines whether the legend should be displayed @default false @category appearance */
  withLegend?: boolean;

  /** Determines whether the tooltip should be displayed when one of the bars is hovered @default true @category appearance */
  withTooltip?: boolean;

  /** Color of the empty background, by default depends on the color scheme @category appearance */
  emptyBackgroundColor?: string;

  /** Angle at which chart starts @default 90 @category appearance */
  startAngle?: number;

  /** Angle at which chart ends @default -270 @category appearance */
  endAngle?: number;

  /** Props passed down to recharts RadialBar component */
  radialBarProps?: Omit<RadialBarProps, 'ref'>;

  /** Props passed down to recharts RadarChartChart component */
  radialBarChartProps?: React.ComponentProps<typeof ReChartsRadialBarChart>;

  /** Props passed down to recharts Legend component */
  legendProps?: Omit<LegendProps, 'ref'>;

  /** Props passed down to `Tooltip` recharts component */
  tooltipProps?: Omit<TooltipProps<any, any>, 'ref'>;

  /** Determines whether the chart should be keyboard-navigable with the recharts accessibility layer, `true` by default @category accessibility */
  accessibilityLayer?: boolean;
}

export type RadialBarChartFactory = Factory<{
  props: RadialBarChartProps;
  ref: HTMLDivElement;
  stylesNames: RadialBarChartStylesNames;
  vars: RadialBarChartCssVariables;
}>;

const defaultProps = {
  barSize: 20,
  startAngle: 90,
  endAngle: -270,
  withBackground: true,
  withTooltip: true,
  accessibilityLayer: true,
} satisfies Partial<RadialBarChartProps>;

const varsResolver = createVarsResolver<RadialBarChartFactory>(
  (theme, { emptyBackgroundColor }) => ({
    root: {
      '--chart-empty-background': emptyBackgroundColor
        ? getThemeColor(emptyBackgroundColor, theme)
        : undefined,
    },
  })
);

export const RadialBarChart = factory<RadialBarChartFactory>((_props) => {
  const props = useProps('RadialBarChart', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    data,
    barSize,
    withBackground,
    dataKey,
    domain,
    valueFormatter,
    radialBarProps,
    radialBarChartProps,
    withLabels,
    withLegend,
    legendProps,
    withTooltip,
    tooltipProps,
    startAngle,
    endAngle,
    attributes,
    accessibilityLayer,
    ...others
  } = props;
  const [highlightedIndex, setHighlightedIndex] = useState<number | null>(null);

  const getStyles = useStyles<RadialBarChartFactory>({
    name: 'RadialBarChart',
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

  const theme = useMantineTheme();
  const dataWithResolvedColor = data.map(({ color, ...item }, index) => {
    const resolvedColor = getThemeColor(color, theme);

    return {
      ...item,
      __segmentIndex: index,
      fill: resolvedColor,
      fillOpacity:
        highlightedIndex !== null
          ? highlightedIndex === index
            ? item.opacity || 1
            : 0.05
          : item.opacity || 1,
    };
  });

  const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<RadialBarChartFactory>({
    classNames,
    styles,
    props,
  });

  const { rootProps, chartProps, enabled } = getChartAccessibilityProps({
    id: '',
    root: { ...getStyles('root'), ...others },
    props: others,
    chart: radialBarChartProps,
    accessibilityLayer,
    children: null,
  });

  return (
    <Box {...rootProps}>
      <ResponsiveContainer>
        <ReChartsRadialBarChart
          margin={{ top: 0, bottom: 0, left: 0, right: 0 }}
          innerRadius="10%"
          outerRadius="100%"
          cx="50%"
          cy="50%"
          barSize={barSize}
          startAngle={startAngle}
          endAngle={endAngle}
          data={dataWithResolvedColor}
          {...radialBarChartProps}
          {...chartProps}
          accessibilityLayer={enabled}
        >
          {domain && <PolarAngleAxis type="number" domain={domain} tick={false} axisLine={false} />}

          {enabled && (
            <ChartAnnouncer
              labelKey="name"
              series={[{ name: dataKey }]}
              valueFormatter={valueFormatter}
            />
          )}
          <RadialBar
            label={
              withLabels
                ? {
                    position: 'insideStart',
                    fill: 'var(--mantine-color-white)',
                    fontSize: 12,
                    formatter: (value) =>
                      valueFormatter && typeof value === 'number' ? valueFormatter(value) : value,
                  }
                : undefined
            }
            background={withBackground ? { fill: 'var(--chart-empty-background)' } : undefined}
            dataKey={dataKey}
            isAnimationActive={false}
            {...radialBarProps}
          />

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

          {withTooltip && (
            <Tooltip
              animationDuration={0}
              isAnimationActive={false}
              cursor={{ stroke: 'var(--chart-cursor-color)' }}
              content={({ payload }) => (
                <Paper {...getStyles('tooltip')}>
                  <Group gap="sm">
                    <ColorSwatch color={payload?.[0]?.payload.fill} size={12} withShadow={false} />
                    <span>{payload?.[0]?.payload.name}</span>
                  </Group>

                  <span>
                    {valueFormatter && typeof payload?.[0]?.payload[dataKey] === 'number'
                      ? valueFormatter(payload[0].payload[dataKey])
                      : payload?.[0]?.payload[dataKey]}
                  </span>
                </Paper>
              )}
              {...tooltipProps}
            />
          )}
        </ReChartsRadialBarChart>
      </ResponsiveContainer>
    </Box>
  );
});

RadialBarChart.displayName = '@mantine/charts/RadialBarChart';
RadialBarChart.classes = classes;
RadialBarChart.varsResolver = varsResolver;

export namespace RadialBarChart {
  export type Props = RadialBarChartProps;
  export type StylesNames = RadialBarChartStylesNames;
  export type CssVariables = RadialBarChartCssVariables;
  export type Factory = RadialBarChartFactory;
}
