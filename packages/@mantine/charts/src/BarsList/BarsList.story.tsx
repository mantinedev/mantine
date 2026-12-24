import { BarsList } from './BarsList';

export default { title: 'BarsList' };

const data = [
  { name: 'Google', value: 1200000 },
  { name: 'Direct', value: 100000 },
  { name: 'Bing', value: 200000 },
  { name: 'Yahoo', value: 20000 },
  { name: 'ChatGPT', value: 1345000 },
  { name: 'Github', value: 100000 },
  { name: 'Yandex', value: 100000 },
];

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 600 }}>
      <BarsList data={data} />
    </div>
  );
}
