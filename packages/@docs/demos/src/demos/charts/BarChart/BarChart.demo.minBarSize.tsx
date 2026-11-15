import { BarChart } from '@mantine/charts';
import { MantineDemo } from '@mantinex/demo';
import { zeroData, zeroDataCode } from './_data';

const code = `
import { BarChart } from '@mantine/charts';
import { data } from './data';

function Demo() {
  return (
    <BarChart
      h={300}
      data={data}
      dataKey="month"
      minBarSize={10}
      series={[
        { name: 'Smartphones', color: 'violet.7' },
        { name: 'Laptops', color: 'blue.7' },
        { name: 'Tablets', color: 'teal.7' },
      ]}
    />
  );
}
`;

function Demo() {
  return (
    <BarChart
      h={300}
      data={zeroData}
      dataKey="month"
      minBarSize={10}
      series={[
        { name: 'Smartphones', color: 'violet.7' },
        { name: 'Laptops', color: 'blue.7' },
        { name: 'Tablets', color: 'teal.7' },
      ]}
    />
  );
}

export const minBarSize: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: zeroDataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
