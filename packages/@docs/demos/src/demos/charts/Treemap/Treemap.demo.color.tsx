import { Treemap } from '@mantine/charts';
import { MantineDemo } from '@mantinex/demo';
import { colorData as data, colorDataCode as dataCode } from './_data';

const code = `
import { Treemap } from '@mantine/charts';
import { data } from './data';

function Demo() {
  return <Treemap data={data} valueFormatter={(value) => \`\${value} KB\`} />;
}
`;

function Demo() {
  return <Treemap data={data} valueFormatter={(value) => `${value} KB`} />;
}

export const color: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
