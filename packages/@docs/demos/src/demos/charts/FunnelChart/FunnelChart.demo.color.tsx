import { FunnelChart } from '@mantine/charts';
import { MantineDemo } from '@mantinex/demo';
import { data, dataCode } from './_data';

const code = (props: any) => `
import { FunnelChart } from '@mantine/charts';
import { data } from './data';

function Demo() {
  return (
    <FunnelChart
      data={data.map((item) => ({
        ...item,
        color: item.name === 'Order completed' ? '${props.color}' : 'gray.6',
      }))}
      withLegend
      withLabels
      labelsPosition="inside"
    />
  );
}
`;

function Wrapper(props: any) {
  return (
    <FunnelChart
      data={data.map((item) => ({
        ...item,
        color: item.name === 'Order completed' ? props.color : 'gray.6',
      }))}
      withLegend
      withLabels
      labelsPosition="inside"
    />
  );
}

export const color: MantineDemo = {
  type: 'configurator',
  component: Wrapper,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
  centered: true,
  controls: [{ type: 'color', prop: 'color', initialValue: 'blue', libraryValue: '__' }],
};
