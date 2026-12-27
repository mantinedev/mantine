import { useId } from 'react';
import { VoiceOverStart } from '../../../../../.storybook/VoiceOverStart';
import { AreaChart } from './AreaChart';

export default { title: 'VoiceOver/AreaChart' };

const data = [
  { time: 'Dawn', pv: 2.5, Wind: 0 },
  { time: 'Noon', pv: 12, Wind: 3.5 },
];

const series = [
  { name: 'pv', label: 'Solar', color: 'orange' },
  { name: 'Wind', color: 'blue' },
];

export function Series() {
  const nameId = useId();
  const helpId = useId();
  const chartProps = {
    title: 'Generation',
    'aria-labelledby': nameId,
    'aria-describedby': helpId,
  };

  return (
    <>
      <VoiceOverStart />
      <h2 id={nameId}>Power by source</h2>
      <p id={helpId}>Use left and right arrows to compare times.</p>
      <AreaChart
        h={300}
        data={data}
        dataKey="time"
        type="stacked"
        series={series}
        withLegend
        unit=" kWh"
        valueFormatter={(value) => value.toFixed(1)}
        areaChartProps={chartProps}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Alternative() {
  const detailsId = useId();
  const chartProps = {
    title: 'Energy production',
    desc: 'Both sources generate more energy at noon. Exact values follow.',
    'aria-details': detailsId,
  };

  return (
    <>
      <VoiceOverStart />
      <AreaChart
        h={300}
        data={data}
        dataKey="time"
        series={series}
        unit=" kWh"
        accessibilityLayer={false}
        areaChartProps={chartProps}
      />
      <details id={detailsId}>
        <summary>Show energy readings</summary>
        <table>
          <caption>Energy by time</caption>
          <thead>
            <tr>
              <th scope="col">Time</th>
              <th scope="col">Solar (kWh)</th>
              <th scope="col">Wind (kWh)</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.time}>
                <th scope="row">{row.time}</th>
                <td>{row.pv}</td>
                <td>{row.Wind}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <input aria-label="After" readOnly />
    </>
  );
}
