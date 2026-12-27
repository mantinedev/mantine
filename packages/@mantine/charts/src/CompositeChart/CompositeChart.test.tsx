import { act, fireEvent, waitFor } from '@testing-library/react';
import { Label } from 'recharts';
import { render, tests } from '@mantine-tests/core';
import { CompositeChart, CompositeChartProps, CompositeChartStylesNames } from './CompositeChart';

const defaultProps: CompositeChartProps = {
  data: [
    { date: 'Mar 22', test: 110 },
    { date: 'Mar 23', test: 60 },
  ],
  series: [{ name: 'test', color: 'blue', type: 'line' }],
  dataKey: 'date',
  style: { width: 200, height: 200 },
};

describe('@mantine/charts/CompositeChart', () => {
  tests.itSupportsSystemProps<CompositeChartProps, CompositeChartStylesNames>({
    component: CompositeChart,
    props: defaultProps,
    varsResolver: true,
    displayName: '@mantine/charts/CompositeChart',
    stylesApiSelectors: ['root'],
  });

  describe('keyboard announcements', () => {
    beforeEach(() => {
      jest
        .spyOn(Element.prototype, 'getBoundingClientRect')
        .mockReturnValue(new DOMRect(0, 0, 400, 300));
    });

    afterEach(() => jest.restoreAllMocks());

    it('announces the resolved unit of each bar, line and area', async () => {
      const { getByRole } = render(
        <CompositeChart
          {...defaultProps}
          dataKey="shift"
          data={[
            { shift: 'Morning', cargo: 32, delay: 7, reserve: 4 },
            { shift: 'Night', cargo: 45, delay: 2, reserve: 0 },
          ]}
          series={[
            { name: 'cargo', label: 'Freight', type: 'bar', color: 'blue' },
            { name: 'delay', label: 'Delay', type: 'line', color: 'red', yAxisId: 'right' },
            { name: 'reserve', label: 'Reserve', type: 'area', color: 'teal' },
          ]}
          withRightYAxis
          barProps={{ unit: ' tons' }}
          lineProps={(item) => ({ unit: item.name === 'delay' ? ' minutes' : ' hours' })}
          areaProps={{ unit: ' crates' }}
          valueFormatter={(value) => value.toFixed(1)}
        />
      );
      const chart = getByRole('application');
      const status = getByRole('status');
      act(() => chart.focus());
      await waitFor(() =>
        expect(status.textContent).toBe(
          'Morning, Freight: 32.0 tons, Delay: 7.0 minutes, Reserve: 4.0 crates'
        )
      );
      fireEvent.keyDown(chart, { key: 'ArrowRight' });
      await waitFor(() =>
        expect(status.textContent).toBe(
          'Night, Freight: 45.0 tons, Delay: 2.0 minutes, Reserve: 0.0 crates'
        )
      );
    });

    it.each([
      { unit: ' cases', expected: 'Mar 22, test: 110 cases' },
      { unit: '', expected: 'Mar 22, test: 110 tons' },
    ])('uses tooltip precedence with chart unit "$unit"', async ({ unit, expected }) => {
      const { getByRole } = render(
        <CompositeChart {...defaultProps} unit={unit} lineProps={{ unit: ' tons' }} />
      );
      act(() => getByRole('application').focus());
      await waitFor(() => expect(getByRole('status').textContent).toBe(expected));
    });

    it('respects the composed chart accessibility opt-out', () => {
      const { queryByRole } = render(
        <CompositeChart {...defaultProps} composedChartProps={{ accessibilityLayer: false }} />
      );
      expect(queryByRole('status')).not.toBeInTheDocument();
    });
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
      <CompositeChart
        {...defaultProps}
        data={[
          { date: 'Mar 22', test: 110, right: 10 },
          { date: 'Mar 23', test: 60, right: 20 },
        ]}
        series={[
          ...defaultProps.series,
          { name: 'right', color: 'red', type: 'line', yAxisId: 'right' },
        ]}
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
