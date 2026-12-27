import { VoiceOverStart } from '../../../../../.storybook/VoiceOverStart';
import { ScatterChart } from './ScatterChart';

export default { title: 'VoiceOver/ScatterChart' };

const coast = {
  name: 'Coast',
  color: 'teal',
  data: [
    { elapsed: 4, distance: 2.5 },
    { elapsed: 8, distance: 5 },
  ],
};

const forest = {
  name: 'Forest',
  color: 'orange',
  data: [
    { elapsed: 12, distance: 7.25 },
    { elapsed: 16, distance: 8.5 },
  ],
};

export function Points() {
  return (
    <>
      <VoiceOverStart />
      <ScatterChart
        h={300}
        scatterChartProps={{ title: 'Coastal ride', desc: 'Distance by elapsed time.' }}
        data={[coast]}
        dataKey={{ x: 'elapsed', y: 'distance' }}
        labels={{ x: 'Time', y: 'Distance' }}
        unit={{ x: ' minutes', y: ' km' }}
        valueFormatter={{ x: (value) => value.toFixed(1), y: (value) => value.toFixed(2) }}
        pointLabels="x"
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Series() {
  return (
    <>
      <VoiceOverStart />
      <ScatterChart
        h={300}
        scatterChartProps={{ title: 'Ride comparison', desc: 'Two samples on each route.' }}
        data={[coast, forest]}
        dataKey={{ x: 'elapsed', y: 'distance' }}
        labels={{ x: 'Time', y: 'Distance' }}
        unit={{ x: ' minutes', y: ' km' }}
        withLegend
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function RightAxis() {
  return (
    <>
      <VoiceOverStart />
      <ScatterChart
        h={300}
        scatterChartProps={{ title: 'Work completed' }}
        data={[
          {
            name: 'Packing',
            color: 'blue',
            yAxisId: 'right',
            data: [
              { elapsed: 2, done: 25 },
              { elapsed: 6, done: 84 },
            ],
          },
        ]}
        dataKey={{ x: 'elapsed', y: 'done' }}
        labels={{ x: 'Time', y: 'Completion' }}
        unit={{ x: ' hours' }}
        withRightYAxis
        rightYAxisProps={{ unit: ' percent' }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function PointsFirst() {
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
      <Points />
    </div>
  );
}
