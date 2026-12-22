import { render } from '@mantine-tests/core';
import { ChartTooltip } from './ChartTooltip';

const payload = [
  {
    className: 'mantine-LineChart-line',
    style: {},
    name: 'Apples',
    fill: 'var(--mantine-color-indigo-6)',
    stroke: 'var(--mantine-color-indigo-6)',
    strokeWidth: 2,
    fillOpacity: 1,
    strokeOpacity: 1,
    dataKey: 'Apples',
    color: 'var(--mantine-color-indigo-6)',
    value: 3129,
    payload: {
      date: 'Mar 26',
      Apples: 3129,
      Oranges: 1726,
      Tomatoes: 2290,
    },
  },
  {
    className: 'mantine-LineChart-line',
    style: {},
    name: 'Oranges',
    fill: 'var(--mantine-color-blue-6)',
    stroke: 'var(--mantine-color-blue-6)',
    strokeWidth: 2,
    fillOpacity: 1,
    strokeOpacity: 1,
    dataKey: 'Oranges',
    color: 'var(--mantine-color-blue-6)',
    value: 1726,
    payload: {
      date: 'Mar 26',
      Apples: 3129,
      Oranges: 1726,
      Tomatoes: 2290,
    },
  },
  {
    className: 'mantine-LineChart-line',
    style: {},
    name: 'Tomatoes',
    fill: 'var(--mantine-color-teal-6)',
    stroke: 'var(--mantine-color-teal-6)',
    strokeWidth: 2,
    fillOpacity: 1,
    strokeOpacity: 1,
    dataKey: 'Tomatoes',
    color: 'var(--mantine-color-teal-6)',
    value: 2290,
    payload: {
      date: 'Mar 26',
      Apples: 3129,
      Oranges: 1726,
      Tomatoes: 2290,
    },
  },
];

const series = [
  {
    name: 'Apples',
    label: 'Apples sales',
    color: 'indigo.6',
  },
  {
    name: 'Oranges',
    label: 'Oranges sales',
    color: 'blue.6',
  },
  {
    name: 'Tomatoes',
    label: 'Tomatoes sales',
    color: 'teal.6',
  },
];

const nestedPayload = [
  {
    className: 'mantine-LineChart-line',
    style: {},
    name: 'salad.ApplesProp',
    fill: 'var(--mantine-color-indigo-6)',
    stroke: 'var(--mantine-color-indigo-6)',
    strokeWidth: 2,
    fillOpacity: 1,
    strokeOpacity: 1,
    dataKey: 'salad.ApplesProp',
    color: 'var(--mantine-color-indigo-6)',
    value: 3129,
    payload: {
      date: 'Mar 26',
      TomatoesProp: 2290,
      salad: {
        ApplesProp: 3129,
        OrangesProp: 1726,
      },
    },
  },
  {
    className: 'mantine-LineChart-line',
    style: {},
    name: 'salad.OrangesProp',
    fill: 'var(--mantine-color-blue-6)',
    stroke: 'var(--mantine-color-blue-6)',
    strokeWidth: 2,
    fillOpacity: 1,
    strokeOpacity: 1,
    dataKey: 'salad.OrangesProp',
    color: 'var(--mantine-color-blue-6)',
    value: 1726,
    payload: {
      date: 'Mar 26',
      TomatoesProp: 2290,
      salad: {
        ApplesProp: 3129,
        OrangesProp: 1726,
      },
    },
  },
  {
    className: 'mantine-LineChart-line',
    style: {},
    name: 'TomatoesProp',
    fill: 'var(--mantine-color-teal-6)',
    stroke: 'var(--mantine-color-teal-6)',
    strokeWidth: 2,
    fillOpacity: 1,
    strokeOpacity: 1,
    dataKey: 'TomatoesProp',
    color: 'var(--mantine-color-teal-6)',
    value: 2290,
    payload: {
      date: 'Mar 26',
      TomatoesProp: 2290,
      salad: {
        ApplesProp: 3129,
        OrangesProp: 1726,
      },
    },
  },
];

const nestedSeries = [
  {
    name: 'salad.ApplesProp',
    color: 'indigo.6',
    label: 'AppleLabel',
  },
  {
    name: 'salad.OrangesProp',
    color: 'blue.6',
    label: 'OrangesLabel',
  },
  {
    name: 'TomatoesProp',
    color: 'teal.6',
    label: 'TomatoesLabel',
  },
];

describe('@mantine/charts/ChartToolTip', () => {
  it('accurately renders Tooltip label and data with default shallow names', async () => {
    const { container } = render(<ChartTooltip label="Mar 26" payload={payload} series={series} />);
    expect(container.querySelectorAll('.mantine-ChartTooltip-tooltipItem')).toHaveLength(3);

    const tooltipLabelList = container.querySelectorAll('.mantine-ChartTooltip-tooltipItemBody');
    const tooltipDataList = container.querySelectorAll('.mantine-ChartTooltip-tooltipItemData');

    expect(tooltipLabelList[0].textContent).toBe('Apples sales');
    expect(tooltipDataList[0].textContent).toBe('3129');

    expect(tooltipLabelList[1].textContent).toBe('Oranges sales');
    expect(tooltipDataList[1].textContent).toBe('1726');

    expect(tooltipLabelList[2].textContent).toBe('Tomatoes sales');
    expect(tooltipDataList[2].textContent).toBe('2290');
  });

  it('accurately renders Tooltip label and data with nested names', async () => {
    const { container } = render(
      <ChartTooltip label="Mar 26" payload={nestedPayload} series={nestedSeries} />
    );
    expect(container.querySelectorAll('.mantine-ChartTooltip-tooltipItem')).toHaveLength(3);

    const tooltipLabelList = container.querySelectorAll('.mantine-ChartTooltip-tooltipItemBody');
    const tooltipDataList = container.querySelectorAll('.mantine-ChartTooltip-tooltipItemData');

    expect(tooltipLabelList[0].textContent).toBe('AppleLabel');
    expect(tooltipDataList[0].textContent).toBe('3129');

    expect(tooltipLabelList[1].textContent).toBe('OrangesLabel');
    expect(tooltipDataList[1].textContent).toBe('1726');

    expect(tooltipLabelList[2].textContent).toBe('TomatoesLabel');
    expect(tooltipDataList[2].textContent).toBe('2290');
  });

  it('renders separate labels for nested names that share the last segment', () => {
    const data = { date: 'Mar 26', north: { sales: 10 }, south: { sales: 20 } };
    const { container } = render(
      <ChartTooltip
        payload={[
          { name: 'north.sales', dataKey: 'north.sales', color: 'red', payload: data },
          { name: 'south.sales', dataKey: 'south.sales', color: 'blue', payload: data },
        ]}
        series={[
          { name: 'north.sales', label: 'North' },
          { name: 'south.sales', label: 'South' },
        ]}
      />
    );
    const names = container.querySelectorAll('.mantine-ChartTooltip-tooltipItemName');
    const values = container.querySelectorAll('.mantine-ChartTooltip-tooltipItemData');

    expect(names[0]).toHaveTextContent('North');
    expect(values[0]).toHaveTextContent('10');
    expect(names[1]).toHaveTextContent('South');
    expect(values[1]).toHaveTextContent('20');
  });

  describe('radial segment selection by index', () => {
    const radialPayload = [
      { name: 'Other', value: 10, color: 'var(--mantine-color-blue-6)' },
      { name: 'Other', value: 20, color: 'var(--mantine-color-red-6)' },
      { name: 'Unique', value: 30, color: 'var(--mantine-color-teal-6)' },
    ];

    it('isolates a single segment by numeric index even when names are duplicated', () => {
      const { container } = render(
        <ChartTooltip type="radial" payload={radialPayload} segmentId={1} />
      );
      expect(container.querySelectorAll('.mantine-ChartTooltip-tooltipItem')).toHaveLength(1);
      expect(container.querySelector('.mantine-ChartTooltip-tooltipItemData')!.textContent).toBe(
        '20'
      );
    });

    it('isolates the first segment when the numeric index is 0', () => {
      const { container } = render(
        <ChartTooltip type="radial" payload={radialPayload} segmentId={0} />
      );
      expect(container.querySelectorAll('.mantine-ChartTooltip-tooltipItem')).toHaveLength(1);
      expect(container.querySelector('.mantine-ChartTooltip-tooltipItemData')!.textContent).toBe(
        '10'
      );
    });

    it('renders all segments when no segmentId is provided', () => {
      const { container } = render(<ChartTooltip type="radial" payload={radialPayload} />);
      expect(container.querySelectorAll('.mantine-ChartTooltip-tooltipItem')).toHaveLength(3);
    });
  });

  it('resolves a zero value when the display label contains a period', () => {
    const { container } = render(
      <ChartTooltip
        label="Mar 1"
        showColor={false}
        series={[{ name: 'open', label: 'Ouv.' }]}
        payload={[{ name: 'open', color: 'red', payload: { open: 0 } }]}
      />
    );

    expect(container.querySelector('.mantine-ChartTooltip-tooltipItemName')!.textContent).toBe(
      'Ouv.'
    );
    expect(container.querySelector('.mantine-ChartTooltip-tooltipItemData')!.textContent).toBe('0');
  });
});
