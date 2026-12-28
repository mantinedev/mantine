import { PieChart, PieChartCell } from './PieChart';

export default { title: 'PieChart' };

const data: PieChartCell[] = [
  { name: 'Group A', value: 400, color: 'indigo.6' },
  { name: 'Group B', value: 300, color: 'yellow.6' },
  { name: 'Group C', value: 300, color: 'teal.6' },
  { name: 'Group D', value: 200, color: 'pink.6' },
  { key: 'e-1', name: 'Group E', value: 100, color: 'red.6' },
  { key: 'e-2', name: 'Group E', value: 150, color: 'orange.6' },
];

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <PieChart data={data} strokeWidth={1} strokeColor="red" />
    </div>
  );
}
