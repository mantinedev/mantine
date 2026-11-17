import { Treemap } from '@mantine/charts';
import { MantineDemo } from '@mantinex/demo';
import { lightData as data, lightDataCode as dataCode } from './_data';

const code = `
import { Treemap } from '@mantine/charts';
import { data } from './data';

function Demo() {
  return <Treemap data={data} textColor="blue.9" valueFormatter={(value) => \`\${value} KB\`} />;
}
`;

function Demo() {
  return <Treemap data={data} textColor="blue.9" valueFormatter={(value) => `${value} KB`} />;
}

export const textColor: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
