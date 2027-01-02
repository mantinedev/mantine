import { SunburstChart, SunburstChartProps } from '@mantine/charts';
import { MantineDemo } from '@mantinex/demo';
import { data, dataCode } from './_data';

const code = `
import { SunburstChart } from '@mantine/charts';
import { data } from './data';

function Demo() {
  return (
    <SunburstChart
      data={data}
      valueFormatter={(value) => \`\${value} GB\`}
      {{props}}
    />
  );
}
`;

function Wrapper(props: Pick<SunburstChartProps, 'withLegend'>) {
  return <SunburstChart data={data} valueFormatter={(value) => `${value} GB`} {...props} />;
}

export const withLegend: MantineDemo = {
  type: 'configurator',
  component: Wrapper,
  centered: true,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'data.ts', code: dataCode, language: 'tsx' },
  ],
  controls: [{ type: 'boolean', prop: 'withLegend', initialValue: true, libraryValue: false }],
};
