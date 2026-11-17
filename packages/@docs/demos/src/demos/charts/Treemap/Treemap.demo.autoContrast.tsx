import { Treemap, TreemapProps } from '@mantine/charts';
import { MantineDemo } from '@mantinex/demo';
import { contrastData as data, contrastDataCode as dataCode } from './_data';

const code = `
import { Treemap } from '@mantine/charts';
import { data } from './data';

function Demo() {
  return <Treemap data={data} valueFormatter={(value) => \`\${value} KB\`}{{props}} />;
}
`;

function Wrapper(props: Pick<TreemapProps, 'autoContrast'>) {
  return <Treemap data={data} valueFormatter={(value) => `${value} KB`} {...props} />;
}

export const autoContrast: MantineDemo = {
  type: 'configurator',
  component: Wrapper,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
  controls: [{ type: 'boolean', prop: 'autoContrast', initialValue: true, libraryValue: '__' }],
};
