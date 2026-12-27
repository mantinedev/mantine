import { VoiceOverStart } from '../../../../../.storybook/VoiceOverStart';
import { DonutChart } from './DonutChart';

export default { title: 'VoiceOver/DonutChart' };

const data = [
  { name: 'Desk', value: 9, color: 'teal' },
  { name: 'Garden', value: 7, color: 'blue' },
  { name: 'Kitchen', value: 4, color: 'orange' },
];

export function Total() {
  return (
    <>
      <VoiceOverStart />
      <DonutChart
        pieChartProps={{ title: 'Volunteer shifts', desc: 'Shifts by assignment.' }}
        data={data}
        chartLabel="20 shifts"
        withLegend
        tooltipDataSource="all"
        valueFormatter={(value) => `${value} shifts`}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function DisabledLayer() {
  return (
    <>
      <VoiceOverStart />
      <DonutChart
        pieChartProps={{ title: 'Shift distribution' }}
        data={data}
        accessibilityLayer={false}
        withTooltip={false}
        withLegend
        withLabels
        valueFormatter={(value) => `${value} shifts`}
      />
      <input aria-label="After" readOnly />
    </>
  );
}
