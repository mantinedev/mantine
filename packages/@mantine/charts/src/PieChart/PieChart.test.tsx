import { act, fireEvent, waitFor } from '@testing-library/react';
import { render, tests } from '@mantine-tests/core';
import { PieChart, PieChartProps, PieChartStylesNames } from './PieChart';

const defaultProps: PieChartProps = {
  data: [],
};

describe('@mantine/charts/PieChart', () => {
  tests.itSupportsSystemProps<PieChartProps, PieChartStylesNames>({
    component: PieChart,
    props: defaultProps,
    varsResolver: true,
    displayName: '@mantine/charts/PieChart',
    stylesApiSelectors: ['root'],
  });

  describe('keyboard announcements', () => {
    const data = [
      { name: 'Train', value: 15, color: 'teal' },
      { name: 'Bus', value: 0, color: 'blue' },
      { name: 'Walk', value: 5, color: 'orange' },
    ];
    const props: PieChartProps = {
      data,
      withLabels: true,
      labelsType: 'percent',
      valueFormatter: (value) => `${value} minutes`,
    };

    beforeEach(() => {
      jest
        .spyOn(Element.prototype, 'getBoundingClientRect')
        .mockReturnValue(new DOMRect(0, 0, 400, 300));
    });

    afterEach(() => jest.restoreAllMocks());

    it('pairs the displayed percentage with the active formatted value, including zero', async () => {
      const { getByRole } = render(<PieChart {...props} />);
      const chart = getByRole('application');
      const status = getByRole('status');
      act(() => chart.focus());
      await waitFor(() => expect(status.textContent).toBe('Train, value: 15 minutes (75%)'));
      fireEvent.keyDown(chart, { key: 'ArrowRight' });
      await waitFor(() => expect(status.textContent).toBe('Bus, value: 0 minutes (0%)'));
      fireEvent.keyDown(chart, { key: 'ArrowRight' });
      await waitFor(() => expect(status.textContent).toBe('Walk, value: 5 minutes (25%)'));
      expect(chart).toHaveFocus();
      act(() => chart.blur());
      expect(status).toBeEmptyDOMElement();
    });

    it('distinguishes equal slices with different inside labels', async () => {
      const slices = [
        { ...data[0], percent: 0.333 },
        { ...data[0], percent: 0.667 },
      ];
      const { getByRole } = render(<PieChart {...props} labelsPosition="inside" data={slices} />);
      const chart = getByRole('application');
      const status = getByRole('status');
      act(() => chart.focus());
      await waitFor(() => expect(status.textContent).toBe('Train, value: 15 minutes (33%)'));
      fireEvent.keyDown(chart, { key: 'ArrowRight' });
      await waitFor(() => expect(status.textContent).toBe('Train, value: 15 minutes (67%)'));
    });

    it('updates the share on data changes and removes it when labels are overridden', async () => {
      const { getByRole, rerender } = render(<PieChart {...props} />);
      const chart = getByRole('application');
      const status = getByRole('status');
      act(() => chart.focus());
      await waitFor(() => expect(status.textContent).toBe('Train, value: 15 minutes (75%)'));
      rerender(<PieChart {...props} data={[data[0], { ...data[2], value: 15 }]} />);
      await waitFor(() => expect(status.textContent).toBe('Train, value: 15 minutes (50%)'));
      rerender(<PieChart {...props} pieProps={{ label: false }} />);
      await waitFor(() => expect(status.textContent).toBe('Train, value: 15 minutes'));
      expect(chart).toHaveFocus();
    });

    it('keeps the current slice when labels disappear and return', async () => {
      const { getByRole, rerender } = render(<PieChart {...props} />);
      const chart = getByRole('application');
      const status = getByRole('status');
      act(() => chart.focus());
      await waitFor(() => expect(status.textContent).toBe('Train, value: 15 minutes (75%)'));
      fireEvent.keyDown(chart, { key: 'ArrowRight' });
      await waitFor(() => expect(status.textContent).toBe('Bus, value: 0 minutes (0%)'));
      rerender(<PieChart {...props} withLabels={false} />);
      await waitFor(() => expect(status.textContent).toBe('Bus, value: 0 minutes'));
      rerender(<PieChart {...props} labelsPosition="inside" />);
      await waitFor(() => expect(status.textContent).toBe('Bus, value: 0 minutes (0%)'));
      expect(chart).toHaveFocus();
    });

    it('does not repeat a formatted value equal to the percentage', async () => {
      const { getByRole } = render(
        <PieChart {...props} valueFormatter={(value) => `${value * 5}%`} />
      );
      act(() => getByRole('application').focus());
      await waitFor(() => expect(getByRole('status').textContent).toBe('Train, value: 75%'));
    });
  });

  describe('accessible chart name', () => {
    beforeEach(() => {
      jest
        .spyOn(Element.prototype, 'getBoundingClientRect')
        .mockReturnValue(new DOMRect(0, 0, 400, 300));
    });

    afterEach(() => jest.restoreAllMocks());

    it('labels and describes the application with external text and retains the fallback label', () => {
      const { getByRole, getByTestId } = render(
        <>
          <h2 id="title">Travel time</h2>
          <p id="context">Weekdays</p>
          <p id="help">Minutes per mode</p>
          <PieChart
            {...defaultProps}
            withTooltip={false}
            data-testid="root"
            aria-label="Commute"
            aria-labelledby="title context"
            aria-describedby="help"
          />
        </>
      );
      const chart = getByRole('application', { name: 'Travel time Weekdays' });
      expect(chart).toHaveAttribute('aria-label', 'Commute');
      expect(chart).toHaveAccessibleDescription('Minutes per mode');
      const root = getByTestId('root');
      expect(root).not.toHaveAttribute('aria-label');
      expect(root).not.toHaveAttribute('aria-labelledby');
      expect(root).not.toHaveAttribute('aria-describedby');
    });

    it('respects a nested description without discarding the direct chart name', () => {
      const { getByRole, getByTestId } = render(
        <PieChart
          {...defaultProps}
          data-testid="root"
          aria-label="Commute"
          aria-describedby="summary"
          pieChartProps={{ desc: 'Share of each mode', tabIndex: -1 }}
        />
      );
      const chart = getByRole('application', { name: 'Commute' });
      expect(chart).not.toHaveAttribute('aria-describedby');
      expect(chart).toHaveAttribute('tabindex', '-1');
      expect(getByTestId('root')).toHaveAttribute('aria-describedby', 'summary');
    });

    it('does not override SVG metadata in a fragment or mistake a point title for one', () => {
      const view = (children: React.ReactNode) => (
        <PieChart {...defaultProps} data-testid="root" aria-label="Chart" aria-describedby="note">
          {children}
        </PieChart>
      );
      const { getByTestId, getByRole, rerender } = render(
        view(
          <>
            <title>Shares</title>
            <desc id="modes">Per mode</desc>
          </>
        )
      );
      const chart = getByRole('application', { name: 'Shares' });
      expect(chart).toHaveAccessibleDescription('Per mode');
      expect(chart.querySelector('desc#modes')).toHaveTextContent('Per mode');
      expect(getByTestId('root')).toHaveAttribute('aria-label', 'Chart');
      expect(getByTestId('root')).toHaveAttribute('aria-describedby', 'note');
      rerender(
        view(
          <g>
            <title>Train</title>
          </g>
        )
      );
      expect(getByRole('application')).toHaveAccessibleName('Chart');
      expect(getByRole('application')).toHaveAttribute('aria-describedby', 'note');
    });

    it('keeps an explicit chart title ahead of a child title and resolves the child description', () => {
      const { getByRole } = render(
        <PieChart {...defaultProps} pieChartProps={{ title: 'Trip' }} aria-label="Overview">
          <title>Shares</title>
          <desc>By transport</desc>
        </PieChart>
      );
      const chart = getByRole('application', { name: 'Trip' });
      expect(chart).toHaveAccessibleDescription('By transport');
    });
  });
});
