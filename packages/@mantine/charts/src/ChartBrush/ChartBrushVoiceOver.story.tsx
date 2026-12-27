import { useState } from 'react';
import { VoiceOverStart } from '../../../../../.storybook/VoiceOverStart';
import { AreaChart } from '../AreaChart';
import { LineChart } from '../LineChart';
import { ChartBrush } from './ChartBrush';

export default { title: 'VoiceOver/ChartBrush' };

const data = [
  { day: 'Monday', count: 12 },
  { day: 'Tuesday', count: 19 },
  { day: 'Wednesday', count: 6 },
  { day: 'Thursday', count: 24 },
];

const series = [{ name: 'count', label: 'Dispatches', color: 'blue' }];

export function Range() {
  const [range, setRange] = useState({ startIndex: 0, endIndex: 3 });

  return (
    <>
      <VoiceOverStart />
      <AreaChart
        h={300}
        data={data}
        dataKey="day"
        series={series}
        areaChartProps={{ title: 'Dispatch history' }}
      >
        <ChartBrush dataKey="day" {...range} onChange={setRange} />
      </AreaChart>
      <p>
        Window: {data[range.startIndex].day} to {data[range.endIndex].day}
      </p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Embedded() {
  const [range, setRange] = useState({ startIndex: 1, endIndex: 2 });

  return (
    <>
      <VoiceOverStart />
      <LineChart
        h={300}
        data={data}
        dataKey="day"
        series={series}
        withBrush
        brushProps={{ ...range, onChange: setRange, ariaLabel: 'Dispatch days' }}
        lineChartProps={{ title: 'Dispatch window', accessibilityLayer: false }}
      />
      <p>
        Window: {data[range.startIndex].day} to {data[range.endIndex].day}
      </p>
      <input aria-label="After" readOnly />
    </>
  );
}

const recoveryData = [...data, { day: 'Friday', count: 31 }];

function BrushRecovery({ gap, startIndex }: { gap: 1 | 2; startIndex: 0 | 2 }) {
  const [changes, setChanges] = useState<{ startIndex: number; endIndex: number }[]>([]);
  const range = changes.at(-1) ?? { startIndex, endIndex: 4 };

  return (
    <>
      <VoiceOverStart />
      <AreaChart
        h={300}
        data={recoveryData}
        dataKey="day"
        series={series}
        xAxisProps={{ interval: 0 }}
        areaChartProps={{ title: 'Dispatch history' }}
      >
        <ChartBrush
          dataKey="day"
          gap={gap}
          alwaysShowText
          {...range}
          onChange={(next) => setChanges((current) => [...current, next])}
        />
      </AreaChart>
      <p
        data-brush-window
        data-start={range.startIndex}
        data-end={range.endIndex}
        data-changes={JSON.stringify(changes)}
      >
        Window: {recoveryData[range.startIndex]?.day} to {recoveryData[range.endIndex]?.day}
      </p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function StartGapRecovery() {
  return <BrushRecovery startIndex={2} gap={2} />;
}

export function StartUnitRecovery() {
  return <BrushRecovery startIndex={2} gap={1} />;
}

export function EndGapRecovery() {
  return <BrushRecovery startIndex={0} gap={2} />;
}

export function EndUnitRecovery() {
  return <BrushRecovery startIndex={0} gap={1} />;
}
