import { Treemap } from '@mantine/charts';
import { MantineDemo } from '@mantinex/demo';
import { nestedData as data, nestedDataCode as dataCode } from './_data';

const code = `
import { Treemap } from '@mantine/charts';
import { data } from './data';

function Demo() {
  return (
    <Treemap
      data={data}
      withLegend
      legendProps={{ position: 'top' }}
      valueFormatter={(value) => \`\${value} KB\`}
    />
  );
}
`;

function Demo() {
  return (
    <Treemap
      data={data}
      withLegend
      legendProps={{ position: 'top' }}
      valueFormatter={(value) => `${value} KB`}
    />
  );
}

export const legendPosition: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'data.ts', code: dataCode, language: 'tsx' },
  ],
};
