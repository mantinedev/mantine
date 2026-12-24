import { WaffleChart } from './WaffleChart';

export default { title: 'WaffleChart' };

const data = [
  { name: 'Chrome', value: 65, color: 'blue' },
  { name: 'Safari', value: 19, color: 'teal' },
  { name: 'Firefox', value: 10, color: 'orange' },
  { name: 'Other', value: 6, color: 'gray' },
];

export function Usage() {
  return <WaffleChart data={data} />;
}
