import { render, tests } from '@mantine-tests/core';
import { BubbleChart, BubbleChartProps, BubbleChartStylesNames } from './BubbleChart';

const defaultProps: BubbleChartProps = {
  data: [],
  dataKey: { x: 'x', y: 'y', z: 'z' },
  range: [0, 100],
};

describe('@mantine/charts/BubbleChart', () => {
  tests.itSupportsSystemProps<BubbleChartProps, BubbleChartStylesNames>({
    component: BubbleChart,
    props: defaultProps,
    varsResolver: true,
    displayName: '@mantine/charts/BubbleChart',
    stylesApiSelectors: ['root'],
  });

  describe('accessible chart name', () => {
    beforeEach(() => {
      jest
        .spyOn(Element.prototype, 'getBoundingClientRect')
        .mockReturnValue(new DOMRect(0, 0, 400, 300));
    });

    afterEach(() => jest.restoreAllMocks());

    it('names and describes the focusable chart with external text', () => {
      const { getByRole, getByTestId } = render(
        <>
          <h2 id="samples">Irrigation samples</h2>
          <p id="units">Area in hectares</p>
          <BubbleChart
            {...defaultProps}
            data-testid="root"
            aria-labelledby="samples"
            aria-describedby="units"
          />
        </>
      );
      const chart = getByRole('application', { name: 'Irrigation samples' });
      expect(chart).toHaveAttribute('tabindex', '0');
      expect(chart).toHaveAccessibleDescription('Area in hectares');
      expect(getByTestId('root')).not.toHaveAttribute('aria-labelledby');
      expect(getByTestId('root')).not.toHaveAttribute('aria-describedby');
    });

    it('keeps the name on the chart without a tooltip', () => {
      const { getByRole } = render(
        <BubbleChart {...defaultProps} withTooltip={false} aria-label="Hourly sales" />
      );
      expect(getByRole('application')).toHaveAccessibleName('Hourly sales');
    });

    it('keeps explicit root attributes separate from the chart label', () => {
      const { getByRole, getByTestId } = render(
        <>
          <p id="context">Collected in March</p>
          <BubbleChart
            {...defaultProps}
            aria-label="Water use"
            attributes={{ root: { 'aria-describedby': 'context', 'data-testid': 'root' } }}
          />
        </>
      );
      expect(getByRole('application', { name: 'Water use' })).not.toHaveAttribute(
        'aria-describedby'
      );
      expect(getByTestId('root')).toHaveAccessibleDescription('Collected in March');
    });

    it('keeps an explicit group name on the root when the role comes from attributes', () => {
      const { getByRole } = render(
        <BubbleChart
          {...defaultProps}
          aria-label="Water group"
          attributes={{ root: { role: 'group' } }}
        />
      );
      expect(getByRole('group', { name: 'Water group' })).toContainElement(
        getByRole('application')
      );
      expect(getByRole('application')).not.toHaveAttribute('aria-label');
    });

    it.each([{ role: 'group' }, { tabIndex: 0 }, { accessibilityLayer: false }])(
      'preserves wrapper labeling for %o',
      (props) => {
        const { getByTestId } = render(
          <BubbleChart {...defaultProps} {...props} data-testid="root" aria-label="Samples" />
        );
        expect(getByTestId('root')).toHaveAttribute('aria-label', 'Samples');
      }
    );
  });
});
