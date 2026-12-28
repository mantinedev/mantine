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
