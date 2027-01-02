import { RadialBarChart } from '@mantine/charts';
import { ColorSwatch, getThemeColor, Group, Stack, Text, useMantineTheme } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { workspaceData as data, workspaceDataCode } from './_data';

const code = `
import { RadialBarChart } from '@mantine/charts';
import { ColorSwatch, getThemeColor, Group, Stack, Text, useMantineTheme } from '@mantine/core';
import { data } from './data';

function Demo() {
  const theme = useMantineTheme();

  return (
    <Stack maw={400} mx="auto">
      <div>
        <Text fw={500} ta="center">Current plan usage</Text>
        <Text size="sm" c="dimmed" ta="center">API allowance resets monthly</Text>
      </div>
      <RadialBarChart
        data={data}
        dataKey="value"
        domain={[0, 100]}
        h={240}
        withTooltip={false}
        radialBarChartProps={{ innerRadius: '35%', outerRadius: '90%' }}
      />
      {data.map((item) => (
        <Group key={item.name} justify="space-between">
          <Group gap="xs">
            <ColorSwatch color={getThemeColor(item.color, theme)} size={12} />
            <Text size="sm">{item.name}</Text>
          </Group>
          <Text size="sm">{item.description} ({item.value}%)</Text>
        </Group>
      ))}
    </Stack>
  );
}
`;

function Demo() {
  const theme = useMantineTheme();

  return (
    <Stack maw={400} mx="auto">
      <div>
        <Text fw={500} ta="center">
          Current plan usage
        </Text>
        <Text size="sm" c="dimmed" ta="center">
          API allowance resets monthly
        </Text>
      </div>
      <RadialBarChart
        data={data}
        dataKey="value"
        domain={[0, 100]}
        h={240}
        withTooltip={false}
        radialBarChartProps={{ innerRadius: '35%', outerRadius: '90%' }}
      />
      {data.map((item) => (
        <Group key={item.name} justify="space-between">
          <Group gap="xs">
            <ColorSwatch color={getThemeColor(item.color, theme)} size={12} />
            <Text size="sm">{item.name}</Text>
          </Group>
          <Text size="sm">
            {item.description} ({item.value}%)
          </Text>
        </Group>
      ))}
    </Stack>
  );
}

export const noTooltip: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'data.ts', code: workspaceDataCode, language: 'tsx' },
  ],
};
