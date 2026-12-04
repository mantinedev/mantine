import { BarChart } from '@mantine/charts';
import { MantineDemo } from '@mantinex/demo';
import { data, dataCode } from './_data';

const code = `
import { BarChart } from '@mantine/charts';
import { data } from './data';

function Demo() {
  return (
    <BarChart
      h={300}
      data={data}
      dataKey="month"
      type="stacked"
      withLegend
      legendProps={{ position: 'bottom' }}
      series={[
        { name: 'Smartphones', label: 'Smartphones sales', color: 'violet.7' },
        { name: 'Laptops', label: 'Laptops sales', color: 'blue.7' },
        { name: 'Tablets', label: 'Tablets sales', color: 'teal.7' },
      ]}
    />
  );
}
`;

function Demo() {
  return (
    <BarChart
      h={300}
      data={data}
      dataKey="month"
      type="stacked"
      withLegend
      legendProps={{ position: 'bottom' }}
      series={[
        { name: 'Smartphones', label: 'Phone sales', color: 'violet.7' },
        { name: 'Laptops', label: 'Laptop sales', color: 'blue.7' },
        { name: 'Tablets', label: 'Tablet sales', color: 'teal.7' },
      ]}
    />
  );
}

export const seriesLabels: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
