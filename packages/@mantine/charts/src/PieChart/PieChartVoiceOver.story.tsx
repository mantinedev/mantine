import { useId } from 'react';
import { VoiceOverStart } from '../../../../../.storybook/VoiceOverStart';
import { PieChart } from './PieChart';

export default { title: 'VoiceOver/PieChart' };

export function Segments() {
  return (
    <>
      <VoiceOverStart />
      <PieChart
        pieChartProps={{ title: 'Lunch orders', desc: 'Three groups of lunch orders.' }}
        data={[
          { name: 'Sandwiches', value: 12, color: 'teal' },
          { key: 'first', name: 'Other', value: 5, color: 'blue' },
          { key: 'second', name: 'Other', value: 3, color: 'orange' },
        ]}
        withTooltip
        tooltipDataSource="segment"
        withLegend
        valueFormatter={(value) => `${value} orders`}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Labels() {
  const descriptionId = useId();

  return (
    <>
      <VoiceOverStart />
      <p id={descriptionId}>Share of a twenty minute commute.</p>
      <PieChart
        aria-label="Travel time"
        aria-describedby={descriptionId}
        data={[
          { name: 'Train', value: 15, color: 'teal' },
          { name: 'Bus', value: 0, color: 'blue' },
          { name: 'Walk', value: 5, color: 'orange' },
        ]}
        withLabels
        labelsType="percent"
        valueFormatter={(value) => `${value} minutes`}
      />
      <input aria-label="After" readOnly />
    </>
  );
}
