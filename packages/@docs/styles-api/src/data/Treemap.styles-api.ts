import type { TreemapFactory } from '@mantine/charts';
import type { StylesApiData } from '../types';

export const TreemapStylesApi: StylesApiData<TreemapFactory> = {
  selectors: {
    root: 'Root element',
    legendWrapper: 'Wrapper around the legend',
    legend: 'Legend root element',
    legendItem: 'Legend item representing a top-level node',
    legendItemColor: 'Legend item color',
    legendItemName: 'Legend item name',
    tooltip: 'Tooltip root element',
    tooltipBody: 'Tooltip wrapper around all items',
    tooltipItem: 'Tooltip item representing data series',
    tooltipItemBody: 'Tooltip item wrapper around item color and name',
    tooltipItemColor: 'Tooltip item color',
    tooltipItemName: 'Tooltip item name',
    tooltipItemData: 'Tooltip item data',
    tooltipLabel: 'Label of the tooltip',
  },

  vars: {
    root: {
      '--chart-stroke-color': 'Controls color of the chart stroke',
      '--chart-height': 'Controls height of the chart',
    },
  },

  modifiers: [],
};
