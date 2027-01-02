import { RadialBarChart } from '@mantine/charts';
import { ColorSwatch, getThemeColor, Group, Stack, Text, useMantineTheme } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { activityData as data, activityDataCode } from './_data';

const code = `
import { RadialBarChart } from '@mantine/charts';
import { ColorSwatch, getThemeColor, Group, Stack, Text, useMantineTheme } from '@mantine/core';
import { data } from './data';

function Demo() {
  const theme = useMantineTheme();

  return (
    <Stack maw={400} mx="auto">
      <Text fw={500} ta="center">Today's activity</Text>
      <RadialBarChart
        data={data}
        dataKey="value"
        domain={[0, 100]}
        valueFormatter={(value) => \`\${value}%\`}
        h={240}
        barSize={20}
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
      <Text fw={500} ta="center">
        Today's activity
      </Text>
      <RadialBarChart
        data={data}
        dataKey="value"
        domain={[0, 100]}
        valueFormatter={(value) => `${value}%`}
        h={240}
        barSize={20}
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

export const usage: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'data.ts', code: activityDataCode, language: 'tsx' },
  ],
};
