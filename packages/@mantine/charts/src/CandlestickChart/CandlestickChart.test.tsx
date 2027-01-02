import { act, fireEvent, waitFor } from '@testing-library/react';
import { render, tests } from '@mantine-tests/core';
import {
  CandlestickChart,
  CandlestickChartProps,
  CandlestickChartStylesNames,
} from './CandlestickChart';

const defaultProps: CandlestickChartProps = {
  data: [
    { date: 'Mar 22', open: 100, high: 130, low: 90, close: 120 },
    { date: 'Mar 23', open: 120, high: 125, low: 100, close: 105 },
  ],
  dataKey: 'date',
  style: { width: 200, height: 200 },
};

describe('@mantine/charts/CandlestickChart', () => {
  tests.itSupportsSystemProps<CandlestickChartProps, CandlestickChartStylesNames>({
    component: CandlestickChart,
    props: defaultProps,
    varsResolver: true,
    displayName: '@mantine/charts/CandlestickChart',
    stylesApiSelectors: ['root'],
  });

  it('announces only the category for invalid candles and resumes with the next valid quote', async () => {
    const quote = { firstBid: 25, maxBid: 28, minBid: 22, lastBid: 26 };
    const gaps = [
      { date: 'Missing open', maxBid: 28, minBid: 22, lastBid: 26 },
      { date: 'Infinite high', ...quote, maxBid: Infinity },
      { date: 'Infinite low', ...quote, minBid: -Infinity },
      { date: 'String open', ...quote, firstBid: '25' },
      { date: 'Null close', ...quote, lastBid: null },
      { date: 'NaN close', ...quote, lastBid: NaN },
    ];
    const formatted: number[] = [];
    const { getByRole } = render(
      <CandlestickChart
        {...defaultProps}
        attributes={{ container: { width: 600, height: 300 } }}
        data={[
          { date: 'Start', firstBid: 4, maxBid: 7, minBid: 2, lastBid: 5 },
          ...gaps,
          { date: 'Next', firstBid: 3, maxBid: 6, minBid: -1, lastBid: 0 },
        ]}
        dataKeys={{ open: 'firstBid', low: 'minBid', high: 'maxBid', close: 'lastBid' }}
        labels={{ open: 'Entry', high: 'Peak', low: 'Floor', close: 'Exit' }}
        withYAxis={false}
        valueFormatter={(value) => {
          formatted.push(value);
          return value.toFixed(1);
        }}
      />
    );
    const surface = getByRole('application');
    const status = getByRole('status');
    act(() => surface.focus());
    await waitFor(() =>
      expect(status.textContent).toBe('Start, Entry: 4.0, Peak: 7.0, Floor: 2.0, Exit: 5.0')
    );

    for (const gap of gaps) {
      fireEvent.keyDown(surface, { key: 'ArrowRight' });
      await waitFor(() => expect(status.textContent).toBe(gap.date));
    }

    expect(formatted.every(Number.isFinite)).toBe(true);
    expect(formatted).not.toContain(25);
    fireEvent.keyDown(surface, { key: 'ArrowRight' });
    await waitFor(() =>
      expect(status.textContent).toBe('Next, Entry: 3.0, Peak: 6.0, Floor: -1.0, Exit: 0.0')
    );
  });
});
