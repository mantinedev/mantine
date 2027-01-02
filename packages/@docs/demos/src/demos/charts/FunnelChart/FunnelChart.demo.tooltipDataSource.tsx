import { FunnelChart } from '@mantine/charts';
import { Group, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { data, dataCode } from './_data';

const code = `
import { Group, Text } from '@mantine/core';
import { FunnelChart } from '@mantine/charts';
import { data } from './data';

function Demo() {
  return (
    <Group gap={50}>
      <div>
        <Text fz="xs" mb="sm" ta="center">
          Data only for hovered segment
        </Text>
        <FunnelChart
          data={data}
          tooltipDataSource="segment"
          mx="auto"
          withLabels
          labelsPosition="inside"
        />
      </div>

      <div>
        <Text fz="xs" mb="sm" ta="center">
          Data for all segments
        </Text>
        <FunnelChart data={data} mx="auto" withLabels labelsPosition="inside" />
      </div>
    </Group>
  );
}
`;

function Demo() {
  return (
    <Group gap={50}>
      <div>
        <Text fz="xs" mb="sm" ta="center">
          Data only for hovered segment
        </Text>
        <FunnelChart
          data={data}
          tooltipDataSource="segment"
          mx="auto"
          withLabels
          labelsPosition="inside"
        />
      </div>

      <div>
        <Text fz="xs" mb="sm" ta="center">
          Data for all segments
        </Text>
        <FunnelChart data={data} mx="auto" withLabels labelsPosition="inside" />
      </div>
    </Group>
  );
}

export const tooltipDataSource: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: dataCode, language: 'tsx', fileName: 'data.ts' },
  ],
  centered: true,
};
