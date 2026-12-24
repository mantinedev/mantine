import { ChartSeries } from '../../types';

type ChartSeriesLabels = Record<string, string | undefined>;

export function getSeriesLabels(series: ChartSeries[] | undefined): ChartSeriesLabels {
  return Object.fromEntries(series?.map((item) => [item.name, item.label]) ?? []);
}
