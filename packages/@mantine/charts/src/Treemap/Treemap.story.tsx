import { Treemap, TreemapData } from './Treemap';

export default { title: 'Treemap' };

const data: TreemapData[] = [
  { name: 'USA', value: 400, color: 'indigo.6' },
  { name: 'India', value: 300, color: 'yellow.6' },
  { name: 'Japan', value: 100, color: 'teal.6' },
  { name: 'Germany', value: 200, color: 'pink.6' },
  { name: 'UK', value: 150, color: 'grape.6' },
  { name: 'France', value: 120, color: 'cyan.6' },
];

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <Treemap data={data} />
    </div>
  );
}
