import { act, waitFor } from '@testing-library/react';
import { Label } from 'recharts';
import { render, tests } from '@mantine-tests/core';
import { BarChart, BarChartProps, BarChartStylesNames } from './BarChart';

const defaultProps: BarChartProps = {
  data: [
    { date: 'Mar 22', test: 110 },
    { date: 'Mar 23', test: 60 },
  ],
  series: [{ name: 'test', color: 'blue' }],
  dataKey: 'date',
  style: { width: 200, height: 200 },
};

describe('@mantine/charts/BarChart', () => {
  tests.itSupportsSystemProps<BarChartProps, BarChartStylesNames>({
    component: BarChart,
    props: defaultProps,
    varsResolver: true,
    displayName: '@mantine/charts/BarChart',
    stylesApiSelectors: ['root'],
  });

  it.each([
    { unit: '', expected: 'Mar 22, test: 110 tons' },
    { unit: ' cases', expected: 'Mar 22, test: 110 cases' },
  ])('announces the bar unit with chart unit "$unit"', async ({ unit, expected }) => {
    const rectSpy = jest
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 400, 300));

    try {
      const { getByRole } = render(
        <BarChart {...defaultProps} unit={unit} barProps={{ unit: ' tons' }} />
      );
      act(() => getByRole('application').focus());
      await waitFor(() => expect(getByRole('status').textContent).toBe(expected));
    } finally {
      rectSpy.mockRestore();
    }
  });

  it('renders yAxisProps.children and rightYAxisProps.children on their own axes', () => {
    const rectSpy = jest.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 400,
      height: 300,
      top: 0,
      left: 0,
      right: 400,
      bottom: 300,
      x: 0,
      y: 0,
      toJSON: () => {},
    });

    const { container } = render(
      <BarChart
        {...defaultProps}
        data={[
          { date: 'Mar 22', test: 110, right: 10 },
          { date: 'Mar 23', test: 60, right: 20 },
        ]}
        series={[...defaultProps.series, { name: 'right', color: 'red', yAxisId: 'right' }]}
        withRightYAxis
        yAxisProps={{ children: <Label value="left-label" /> }}
        rightYAxisProps={{ children: <Label value="right-label" /> }}
      />
    );

    rectSpy.mockRestore();

    const labels = Array.from(container.querySelectorAll('text')).map((text) => text.textContent);
    expect(labels.filter((label) => label === 'left-label')).toHaveLength(1);
    expect(labels.filter((label) => label === 'right-label')).toHaveLength(1);
  });

  it('does not mutate data passed by the caller with waterfall type', () => {
    const data = [
      { date: 'Mar 22', spent: 110, earned: 40 },
      { date: 'Mar 23', spent: 60, earned: 90 },
      { date: 'Mar 24', spent: 80, earned: 120 },
    ];

    render(
      <BarChart
        {...defaultProps}
        type="waterfall"
        data={data}
        series={[
          { name: 'spent', color: 'blue' },
          { name: 'earned', color: 'green' },
        ]}
      />
    );

    expect(data[0]).toEqual({ date: 'Mar 22', spent: 110, earned: 40 });
    expect(data[1]).toEqual({ date: 'Mar 23', spent: 60, earned: 90 });
    expect(data[2]).toEqual({ date: 'Mar 24', spent: 80, earned: 120 });
  });

  it('keeps a numeric fill column out of the paint passed to each bar shape', () => {
    const rectSpy = jest
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 400, 300));

    try {
      const { container } = render(
        <BarChart
          {...defaultProps}
          data={[
            { date: 'Mon', fill: 42, other: 12, patterned: 18 },
            { date: 'Tue', fill: 20, other: 26, patterned: 30, color: '#ff0000' },
            { date: 'Wed', fill: '32', other: 15, patterned: 20 },
          ]}
          series={[
            { name: 'fill', color: '#123456' },
            { name: 'other', color: '#654321' },
            { name: 'patterned', color: '#999999' },
          ]}
          barProps={({ name }) => {
            if (name === 'other') {
              return {
                id: name,
                fill: 'url(#stripes)',
                shape: ({ fill, x, y, width, height }) => (
                  <rect x={x} y={y} width={width} height={height} fill={fill} />
                ),
              };
            }

            if (name === 'patterned') {
              return {
                id: name,
                fill: { color: '#abcdef', definition: ({ id }) => <linearGradient id={id} /> },
              };
            }

            return { id: name };
          }}
        >
          <defs>
            <pattern id="stripes" width="4" height="4" patternUnits="userSpaceOnUse" />
          </defs>
        </BarChart>
      );

      const fills = (selector: string) =>
        Array.from(container.querySelectorAll(selector), (node) => node.getAttribute('fill'));

      expect(fills('#fill .recharts-bar-rectangle path')).toEqual([
        '#123456',
        '#ff0000',
        '#123456',
      ]);
      expect(fills('#other .recharts-bar-rectangle rect')).toEqual([
        'url(#stripes)',
        '#ff0000',
        'url(#stripes)',
      ]);
      expect(fills('#patterned .recharts-bar-rectangle path')).toEqual([
        '#abcdef',
        '#ff0000',
        '#abcdef',
      ]);
    } finally {
      rectSpy.mockRestore();
    }
  });

  it('keeps unplotted fill columns from replacing the configured series paint', () => {
    const rectSpy = jest
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 400, 300));

    try {
      const { container } = render(
        <BarChart
          {...defaultProps}
          data={[
            { date: 'Mon', sales: 10, fill: '32' },
            { date: 'Tue', sales: 20, fill: 'none' },
          ]}
          series={[{ name: 'sales', color: '#123456' }]}
        />
      );

      const fills = Array.from(container.querySelectorAll('.recharts-bar-rectangle path'), (node) =>
        node.getAttribute('fill')
      );
      expect(fills).toEqual(['#123456', '#123456']);
    } finally {
      rectSpy.mockRestore();
    }
  });

  it('uses the Recharts paint server for a series fill object on ordinary data', () => {
    const rectSpy = jest
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 400, 300));

    try {
      const { container } = render(
        <BarChart
          {...defaultProps}
          barProps={{ fill: { definition: ({ id }) => <linearGradient id={id} /> } }}
        />
      );

      const gradient = container.querySelector('linearGradient');
      expect(gradient?.id).toBeTruthy();
      const fills = Array.from(container.querySelectorAll('.recharts-bar-rectangle path'), (node) =>
        node.getAttribute('fill')
      );
      expect(fills).toEqual([`url(#${gradient!.id})`, `url(#${gradient!.id})`]);
    } finally {
      rectSpy.mockRestore();
    }
  });
});
