import { SunburstChart } from '@mantine/charts';
import { MantineDemo } from '@mantinex/demo';
import { data, dataCode } from './_data';

const code = `
import { SunburstChart } from '@mantine/charts';
import { data } from './data';

function Demo() {
  return (
    <SunburstChart
      data={data}
      withLegend
      legendProps={{ position: 'top' }}
      valueFormatter={(value) => \`\${value} GB\`}
    />
  );
}
`;

function Demo() {
  return (
    <SunburstChart
      data={data}
      withLegend
      legendProps={{ position: 'top' }}
      valueFormatter={(value) => `${value} GB`}
    />
  );
}

export const legendPosition: MantineDemo = {
  type: 'code',
  component: Demo,
  centered: true,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'data.ts', code: dataCode, language: 'tsx' },
  ],
};
