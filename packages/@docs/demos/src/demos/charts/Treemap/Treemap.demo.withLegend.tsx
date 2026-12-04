import { Treemap, TreemapProps } from '@mantine/charts';
import { MantineDemo } from '@mantinex/demo';
import { nestedData as data, nestedDataCode as dataCode } from './_data';

const code = `
import { Treemap } from '@mantine/charts';
import { data } from './data';

function Demo() {
  return <Treemap data={data} valueFormatter={(value) => \`\${value} KB\`}{{props}} />;
}
`;

function Wrapper(props: Pick<TreemapProps, 'withLegend'>) {
  return <Treemap data={data} valueFormatter={(value) => `${value} KB`} {...props} />;
}

export const withLegend: MantineDemo = {
  type: 'configurator',
  component: Wrapper,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'data.ts', code: dataCode, language: 'tsx' },
  ],
  controls: [{ type: 'boolean', prop: 'withLegend', initialValue: true, libraryValue: false }],
};
