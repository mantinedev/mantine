import { SankeyChart, SankeyChartData } from './SankeyChart';

export default { title: 'SankeyChart' };

const data: SankeyChartData = {
  nodes: [
    { name: 'Visit' },
    { name: 'Direct-Favourite' },
    { name: 'Page-Click' },
    { name: 'Detail-Favourite' },
    { name: 'Lost' },
  ],
  links: [
    { source: 0, target: 1, value: 3728.3 },
    { source: 0, target: 2, value: 354170 },
    { source: 2, target: 3, value: 62429 },
    { source: 2, target: 4, value: 291741 },
  ],
};

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <SankeyChart data={data} />
    </div>
  );
}
