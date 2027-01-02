import { act, fireEvent, waitFor } from '@testing-library/react';
import { Label } from 'recharts';
import { render, tests } from '@mantine-tests/core';
import { AreaChart, AreaChartProps, AreaChartStylesNames } from './AreaChart';

const defaultProps: AreaChartProps = {
  data: [
    { date: 'Mar 22', test: 110 },
    { date: 'Mar 23', test: 60 },
  ],
  series: [{ name: 'test', color: 'blue' }],
  dataKey: 'date',
  style: { width: 200, height: 200 },
};

describe('@mantine/charts/AreaChart', () => {
  tests.itSupportsSystemProps<AreaChartProps, AreaChartStylesNames>({
    component: AreaChart,
    props: defaultProps,
    varsResolver: true,
    displayName: '@mantine/charts/AreaChart',
    stylesApiSelectors: ['root'],
  });

  it.each([true, false])('announces each area unit with withDots=%s', async (withDots) => {
    const rectSpy = jest
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 400, 300));

    try {
      const { getByRole } = render(
        <AreaChart
          {...defaultProps}
          data={[
            { date: 'Mar 22', cargo: 32, delay: 7 },
            { date: 'Mar 23', cargo: 45, delay: 0 },
          ]}
          series={[
            { name: 'cargo', label: 'Freight', color: 'blue' },
            { name: 'delay', label: 'Delay', color: 'red' },
          ]}
          areaProps={(item) => ({ unit: item.name === 'cargo' ? ' tons' : ' minutes' })}
          valueFormatter={(value) => value.toFixed(1)}
          withDots={withDots}
        />
      );
      const chart = getByRole('application');
      const status = getByRole('status');
      act(() => chart.focus());
      await waitFor(() =>
        expect(status.textContent).toBe('Mar 22, Freight: 32.0 tons, Delay: 7.0 minutes')
      );
      fireEvent.keyDown(chart, { key: 'ArrowRight' });
      await waitFor(() =>
        expect(status.textContent).toBe('Mar 23, Freight: 45.0 tons, Delay: 0.0 minutes')
      );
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
      <AreaChart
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
});
