import { BulletChart } from './BulletChart';

export default { title: 'BulletChart' };

const ranges = [
  { value: 100000, color: 'red.8', label: 'Poor' },
  { value: 200000, color: 'yellow.8', label: 'Average' },
  { value: 300000, color: 'teal.8', label: 'Good' },
];

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 400 }}>
      <BulletChart
        value={230000}
        target={150000}
        ranges={ranges}
        label="Revenue"
        valueFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
      />
    </div>
  );
}
