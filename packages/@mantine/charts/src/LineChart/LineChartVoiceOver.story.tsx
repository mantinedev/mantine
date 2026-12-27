import { VoiceOverStart } from '../../../../../.storybook/VoiceOverStart';
import { LineChart } from './LineChart';

export default { title: 'VoiceOver/LineChart' };

export function Readings() {
  return (
    <>
      <VoiceOverStart />
      <LineChart
        h={300}
        data={[
          { day: 'Monday', values: [0], model: { high: 4 } },
          { day: 'Tuesday', values: [-2.5], model: { high: null } },
          { day: 'Wednesday', values: [null], model: { high: null } },
        ]}
        dataKey="day"
        series={[
          { name: 'values[0]', label: 'Measured', color: 'blue' },
          { name: 'model.high', label: 'Forecast', color: 'teal' },
        ]}
        unit=" degrees"
        valueFormatter={(value) => value.toFixed(1)}
        withTooltip={false}
        lineChartProps={{ title: 'Station readings' }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Repeated() {
  return (
    <>
      <VoiceOverStart />
      <LineChart
        h={300}
        data={[
          { stop: 'Hill', load: 5 },
          { stop: 'Hill', load: 9 },
          { stop: 'Port', load: 12 },
        ]}
        dataKey="stop"
        series={[{ name: 'load', label: 'Load', color: 'blue' }]}
        xAxisProps={{ reversed: true }}
        unit=" tons"
        lineChartProps={{ title: 'Loads by stop' }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Empty() {
  return (
    <>
      <VoiceOverStart />
      <LineChart
        h={300}
        aria-label="Warehouse stock"
        data={[]}
        dataKey="month"
        series={[{ name: 'stock', label: 'Stock', color: 'teal' }]}
        withBrush
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function ReadingsFirst() {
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
      <Readings />
    </div>
  );
}
