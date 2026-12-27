import { VoiceOverStart } from '../../../../../.storybook/VoiceOverStart';
import { CandlestickChart } from './CandlestickChart';

export default { title: 'VoiceOver/CandlestickChart' };

export function Prices() {
  return (
    <>
      <VoiceOverStart />
      <CandlestickChart
        h={300}
        data={[
          { day: 'Monday', first: 10, peak: 14, floor: 9, last: 12.5 },
          { day: 'Tuesday', first: 12.5, peak: 13, floor: 8, last: 10 },
          { day: 'Wednesday', first: 10, peak: 10, floor: 10, last: 10 },
        ]}
        dataKey="day"
        dataKeys={{ open: 'first', high: 'peak', low: 'floor', close: 'last' }}
        labels={{ open: 'First trade', close: 'Last trade' }}
        unit=" USD"
        valueFormatter={(value) => value.toFixed(2)}
        composedChartProps={{ title: 'Daily prices' }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Invalid() {
  return (
    <>
      <VoiceOverStart />
      <CandlestickChart
        h={300}
        data={[
          { day: 'Monday', open: 20, high: 27, low: 18, close: 25 },
          { day: 'Tuesday', open: 25, high: 28, low: 22, close: NaN },
          { day: 'Wednesday', open: 26, high: 30, low: 21, close: 24 },
        ]}
        dataKey="day"
        unit=" EUR"
        composedChartProps={{ title: 'Incomplete quotes' }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function PricesFirst() {
  return (
    <div
      ref={(root) => {
        if (!root) return;
        const before = root.querySelector<HTMLInputElement>('input[aria-label="Before"]')!;
        const rest = Array.from(root.children).filter(
          (node): node is HTMLElement => node instanceof HTMLElement && !node.contains(before)
        );
        const release = (event: KeyboardEvent) => {
          if (event.altKey && event.shiftKey && event.key === 'Home') {
            rest.forEach((el) => { el.inert = false; });
            root.dataset.entryReady = 'true';
          }
        };
        rest.forEach((el) => { el.inert = true; });
        window.addEventListener('keydown', release, true);
        before.focus();
        return () => {
          rest.forEach((el) => { el.inert = false; });
          window.removeEventListener('keydown', release, true);
        };
      }}
      onFocusCapture={(event) => {
        if (event.target.closest('svg[role="application"]')) {
          const before = event.currentTarget.querySelector<HTMLInputElement>('input[aria-label="Before"]')!;
          before.value = before.value ? 'Before repeat' : 'Before visited';
        }
      }}
    >
      <Prices />
    </div>
  );
}
