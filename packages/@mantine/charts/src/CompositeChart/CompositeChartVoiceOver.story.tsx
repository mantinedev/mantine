import { VoiceOverStart } from '../../../../../.storybook/VoiceOverStart';
import { CompositeChart } from './CompositeChart';

export default { title: 'VoiceOver/CompositeChart' };

export function Mixed() {
  return (
    <>
      <VoiceOverStart />
      <CompositeChart
        h={300}
        data={[
          { day: 'Friday', actual: 16, planned: 20, reserve: 4 },
          { day: 'Saturday', actual: 22, planned: 18, reserve: 0 },
        ]}
        dataKey="day"
        series={[
          { type: 'bar', name: 'actual', label: 'Packed', color: 'blue' },
          { type: 'line', name: 'planned', label: 'Target', color: 'teal' },
          { type: 'area', name: 'reserve', label: 'Reserve', color: 'orange' },
        ]}
        unit=" crates"
        withLegend
        valueFormatter={(value) => value.toFixed(1)}
        accessibilityLayer={false}
        composedChartProps={{ title: 'Packing totals', accessibilityLayer: true }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Units() {
  return (
    <>
      <VoiceOverStart />
      <CompositeChart
        h={300}
        data={[
          { shift: 'Morning', cargo: 32, delay: 7 },
          { shift: 'Night', cargo: 45, delay: 2 },
        ]}
        dataKey="shift"
        series={[
          { type: 'bar', name: 'cargo', label: 'Freight', color: 'blue' },
          { type: 'line', name: 'delay', label: 'Delay', color: 'red', yAxisId: 'right' },
        ]}
        withRightYAxis
        barProps={{ unit: ' tons' }}
        lineProps={{ unit: ' minutes' }}
        yAxisProps={{ unit: ' tons' }}
        rightYAxisProps={{ unit: ' minutes' }}
        composedChartProps={{ title: 'Dock performance' }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}
