import { useState } from 'react';
import { VoiceOverStart } from '../../../../../.storybook/VoiceOverStart';
import { BarChart } from './BarChart';

export default { title: 'VoiceOver/BarChart' };

export function Waterfall() {
  return (
    <>
      <VoiceOverStart />
      <BarChart
        h={300}
        data={[
          { event: 'Delivery', change: 14 },
          { event: 'Sale', change: -5 },
          { event: 'Balance', change: 9, standalone: true },
        ]}
        dataKey="event"
        series={[{ name: 'change', label: 'Stock', color: 'blue' }]}
        type="waterfall"
        unit=" boxes"
        tooltipProps={{ trigger: 'click' }}
        barChartProps={{ title: 'Inventory movements' }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Vertical() {
  return (
    <>
      <VoiceOverStart />
      <BarChart
        h={300}
        data={[
          { site: 'North', a: 3, b: 6 },
          { site: 'South', a: 5, b: 8 },
        ]}
        dataKey="site"
        series={[
          { name: 'a', label: 'Local', color: 'blue' },
          { name: 'b', label: 'Express', color: 'teal' },
        ]}
        orientation="vertical"
        type="stacked"
        withLegend
        unit=" trips"
        tooltipProps={{ shared: false }}
        barChartProps={{ title: 'Trips by depot' }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

const data = [
  { team: 'Red', score: 7 },
  { team: 'Blue', score: 18 },
  { team: 'Green', score: 12 },
];

export function Selection() {
  const [selected, setSelected] = useState('none');

  return (
    <>
      <VoiceOverStart />
      <BarChart
        h={300}
        data={data}
        dataKey="team"
        series={[{ name: 'score', label: 'Score', color: 'blue' }]}
        unit=" points"
        barChartProps={{ title: 'Team scores' }}
        barProps={{ onClick: (_, index) => setSelected(data[index].team) }}
      />
      <p>Selected team: {selected}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function WaterfallFirst() {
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
      <Waterfall />
    </div>
  );
}
