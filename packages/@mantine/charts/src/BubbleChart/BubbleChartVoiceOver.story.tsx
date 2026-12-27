import { useId } from 'react';
import { VoiceOverStart } from '../../../../../.storybook/VoiceOverStart';
import { BubbleChart } from './BubbleChart';

export default { title: 'VoiceOver/BubbleChart' };

export function Samples() {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <>
      <VoiceOverStart />
      <h2 id={titleId}>Irrigation samples</h2>
      <p id={descriptionId}>Water use by tree species and plot count.</p>
      <BubbleChart
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        h={200}
        label="Plots"
        dataKey={{ x: 'species', y: 'plots', z: 'water' }}
        data={[
          { species: 'Oak', plots: 2, water: 4 },
          { species: 'Elm', plots: 4, water: 0 },
          { species: 'Ash', plots: 3, water: 7.5 },
        ]}
        range={[16, 225]}
        valueFormatter={(value) => `${value.toFixed(1)} liters`}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function WithoutTooltip() {
  return (
    <>
      <VoiceOverStart />
      <BubbleChart
        aria-label="Hourly sales"
        h={200}
        dataKey={{ x: 'hour', y: 'counter', z: 'sales' }}
        data={[
          { hour: 'Noon', counter: 1, sales: 25 },
          { hour: 'Noon', counter: 2, sales: 15.5 },
          { hour: 'Evening', counter: 1, sales: 10 },
        ]}
        range={[16, 225]}
        withTooltip={false}
        valueFormatter={(value) => `${value.toFixed(2)} USD`}
      />
      <input aria-label="After" readOnly />
    </>
  );
}
