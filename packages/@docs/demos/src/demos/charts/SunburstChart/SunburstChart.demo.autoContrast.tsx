import { SunburstChart, SunburstChartProps } from '@mantine/charts';
import { MantineDemo } from '@mantinex/demo';
import { contrastData as data, contrastDataCode as dataCode } from './_data';

const code = `
import { SunburstChart } from '@mantine/charts';
import { data } from './data';

function Demo() {
  return (
    <SunburstChart
      data={data}
      withLabels
      valueFormatter={(value) => \`$\${value / 1000}k\`}
      {{props}}
    />
  );
}
`;

function Wrapper(props: Pick<SunburstChartProps, 'autoContrast'>) {
  return (
    <SunburstChart
      data={data}
      withLabels
      valueFormatter={(value) => `$${value / 1000}k`}
      {...props}
    />
  );
}

export const autoContrast: MantineDemo = {
  type: 'configurator',
  component: Wrapper,
  centered: true,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'data.ts', code: dataCode, language: 'tsx' },
  ],
  controls: [{ type: 'boolean', prop: 'autoContrast', initialValue: true, libraryValue: '__' }],
};
