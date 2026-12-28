import { act, fireEvent, waitFor } from '@testing-library/react';
import { Label } from 'recharts';
import { render, tests } from '@mantine-tests/core';
import { LineChart, LineChartProps, LineChartStylesNames } from './LineChart';

const defaultProps: LineChartProps = {
  data: [
    { date: 'Mar 22', test: 110 },
    { date: 'Mar 23', test: 60 },
  ],
  series: [{ name: 'test', color: 'blue' }],
  dataKey: 'date',
  style: { width: 200, height: 200 },
};

describe('@mantine/charts/LineChart', () => {
  tests.itSupportsSystemProps<LineChartProps, LineChartStylesNames>({
    component: LineChart,
    props: defaultProps,
    varsResolver: true,
    displayName: '@mantine/charts/LineChart',
    stylesApiSelectors: ['root'],
  });
  describe('keyboard announcements', () => {
    beforeEach(() => {
      jest
        .spyOn(Element.prototype, 'getBoundingClientRect')
        .mockReturnValue(new DOMRect(0, 0, 400, 300));
    });

    afterEach(() => jest.restoreAllMocks());

    it('names the empty chart itself even without a tooltip', () => {
      const { getByRole, getByTestId } = render(
        <LineChart
          {...defaultProps}
          data={[]}
          withTooltip={false}
          data-testid="root"
          aria-label="Warehouse stock"
        />
      );
      const chart = getByRole('application', { name: 'Warehouse stock' });
      expect(chart).toHaveAttribute('tabindex', '0');
      expect(getByTestId('root')).not.toHaveAttribute('aria-label');
      expect(getByRole('status')).toBeEmptyDOMElement();
    });

    it('keeps the chart title and transfers independent help', () => {
      const { getByRole, getByTestId } = render(
        <>
          <h2 id="section">Weather</h2>
          <p id="units">Degrees Celsius</p>
          <LineChart
            {...defaultProps}
            data-testid="root"
            aria-labelledby="section"
            aria-describedby="units"
            lineChartProps={{ title: 'Temperatures' }}
          />
        </>
      );
      const chart = getByRole('application', { name: 'Temperatures' });
      expect(chart).toHaveAccessibleDescription('Degrees Celsius');
      expect(getByTestId('root')).toHaveAttribute('aria-labelledby', 'section');
      expect(getByTestId('root')).not.toHaveAttribute('aria-describedby');
    });

    it('accepts conditional ARIA values from JavaScript callers', () => {
      const props = {
        'aria-label': false,
        'aria-describedby': false,
      } as unknown as React.AriaAttributes;
      const { getByRole, getByTestId } = render(
        <>
          <h2 id="section">Weather</h2>
          <LineChart {...defaultProps} {...props} data-testid="root" aria-labelledby="section" />
        </>
      );
      const chart = getByRole('application', { name: 'Weather' });
      expect(chart).not.toHaveAttribute('aria-label');
      expect(chart).not.toHaveAttribute('aria-describedby');
      expect(getByTestId('root')).not.toHaveAttribute('aria-labelledby');
    });

    it('respects the effective layer on both the application and the point announcer', () => {
      const view = (layer?: boolean) => (
        <LineChart
          {...defaultProps}
          accessibilityLayer={false}
          lineChartProps={{ accessibilityLayer: layer }}
          data-testid="root"
          aria-label="Warehouse stock"
        />
      );
      const { getByRole, queryByRole, getByTestId, rerender } = render(view(true));
      expect(getByRole('application')).toHaveAccessibleName('Warehouse stock');
      expect(getByRole('status')).toBeInTheDocument();
      rerender(view());
      expect(queryByRole('application')).not.toBeInTheDocument();
      expect(queryByRole('status')).not.toBeInTheDocument();
      expect(getByTestId('root')).toHaveAttribute('aria-label', 'Warehouse stock');
    });

    it('keeps styles API attributes on the root without restoring shadowed labels', () => {
      const { getByRole, getByTestId } = render(
        <LineChart
          {...defaultProps}
          aria-label="Chart"
          attributes={{
            root: { 'data-testid': 'root', 'aria-label': 'Old', 'aria-describedby': 'note' },
          }}
        />
      );
      expect(getByRole('application')).toHaveAccessibleName('Chart');
      expect(getByRole('application')).not.toHaveAttribute('aria-describedby');
      expect(getByTestId('root')).not.toHaveAttribute('aria-label');
      expect(getByTestId('root')).toHaveAttribute('aria-describedby', 'note');
    });

    it.each([
      { attributes: { root: { role: 'group' } } },
      { tabIndex: -1 },
      { lineChartProps: { role: 'img' } },
      { 'aria-hidden': true },
    ])('retains explicit wrapper semantics for %o', (props) => {
      const { getByTestId } = render(
        <LineChart {...defaultProps} {...props} data-testid="root" aria-label="Overview" />
      );
      expect(getByTestId('root')).toHaveAttribute('aria-label', 'Overview');
    });

    it.each([true, false])(
      'announces the focused point and arrow navigation with withTooltip=%s',
      async (withTooltip) => {
        const { getByRole } = render(
          <LineChart
            {...defaultProps}
            series={[{ name: 'test', label: 'Weight' }]}
            unit="kg"
            valueFormatter={(value) => value.toFixed(1)}
            withTooltip={withTooltip}
          />
        );
        const chart = getByRole('application');
        const status = getByRole('status');
        expect(status).toBeEmptyDOMElement();
        act(() => chart.focus());
        await waitFor(() => expect(status).toHaveTextContent('Mar 22, Weight: 110.0kg'));
        fireEvent.keyDown(chart, { key: 'ArrowRight' });
        await waitFor(() => expect(status).toHaveTextContent('Mar 23, Weight: 60.0kg'));
        fireEvent.keyDown(chart, { key: 'ArrowLeft' });
        act(() => chart.blur());
        expect(status).toBeEmptyDOMElement();
      }
    );

    it('reads nested data keys and stops announcing when the pointer takes over', async () => {
      const { getByRole } = render(
        <LineChart
          {...defaultProps}
          data={defaultProps.data.map(({ date, test }) => ({ date, values: [test] }))}
          series={[{ name: 'values[0]', label: 'Weight' }]}
          withTooltip={false}
        />
      );
      const chart = getByRole('application');
      const status = getByRole('status');
      act(() => chart.focus());
      await waitFor(() => expect(status).toHaveTextContent('Mar 22, Weight: 110'));
      fireEvent.pointerMove(chart);
      expect(status).toBeEmptyDOMElement();
      fireEvent.keyDown(chart, { key: 'ArrowRight' });
      await waitFor(() => expect(status).toHaveTextContent('Mar 23, Weight: 60'));
    });

    it('omits the live region when the accessibility layer is disabled', () => {
      const { queryByRole } = render(<LineChart {...defaultProps} accessibilityLayer={false} />);
      expect(queryByRole('status')).not.toBeInTheDocument();
    });
  });
  it('highlights only the hovered nested series when the final keys match', async () => {
    const rectSpy = jest
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: Element) {
        return new DOMRect(0, 0, 400, this.matches('.recharts-legend-wrapper') ? 30 : 300);
      });

    try {
      const { container } = render(
        <LineChart
          {...defaultProps}
          withLegend
          fillOpacity={1}
          data={[
            { date: 'Mar 22', north: { sales: 10 }, south: { sales: 20 } },
            { date: 'Mar 23', north: { sales: 15 }, south: { sales: 25 } },
          ]}
          series={[
            { name: 'north.sales', label: 'North', color: 'red' },
            { name: 'south.sales', label: 'South', color: 'blue' },
          ]}
        />
      );
      const labels = () => container.querySelectorAll('.mantine-ChartLegend-legendItemName');
      await waitFor(() => expect(labels()).toHaveLength(2));
      await waitFor(() =>
        expect(container.querySelectorAll('.recharts-line-curve')).toHaveLength(2)
      );
      fireEvent.mouseEnter(labels()[0]);
      const lines = container.querySelectorAll('.recharts-line-curve');
      expect(lines[0]).toHaveAttribute('stroke-opacity', '1');
      expect(lines[1]).toHaveAttribute('stroke-opacity', '0.5');
      expect(Array.from(labels(), (node) => node.textContent)).toEqual(['North', 'South']);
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
      <LineChart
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
