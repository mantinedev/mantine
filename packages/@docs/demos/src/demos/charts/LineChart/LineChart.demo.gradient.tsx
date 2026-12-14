import { LineChart } from '@mantine/charts';
import { MantineDemo } from '@mantinex/demo';
import { temperaturesData, temperaturesDataCode } from './_data';

const code = `
import { LineChart } from '@mantine/charts';
import { data } from './data';

function Demo() {
  return (
    <LineChart
      h={300}
      data={data}
      series={[{ name: 'temperature', label: 'Avg. Temperature' }]}
      dataKey="date"
      type="gradient"
      dotProps={{ fill: 'var(--mantine-color-neutral-7)' }}
      activeDotProps={{ fill: 'var(--mantine-color-neutral-7)' }}
      gradientStops={[
        { offset: 0, color: 'red.6' },
        { offset: 20, color: 'orange.6' },
        { offset: 40, color: 'yellow.5' },
        { offset: 70, color: 'lime.5' },
        { offset: 80, color: 'cyan.5' },
        { offset: 100, color: 'blue.5' },
      ]}
      strokeWidth={5}
      curveType="natural"
      yAxisProps={{ domain: [-25, 40] }}
      valueFormatter={(value) => \`\${value}°C\`}
    />
  );
}
`;

function Demo() {
  return (
    <LineChart
      h={300}
      data={temperaturesData}
      series={[{ name: 'temperature', label: 'Avg. Temperature' }]}
      dataKey="date"
      type="gradient"
      dotProps={{ fill: 'var(--mantine-color-neutral-7)' }}
      activeDotProps={{ fill: 'var(--mantine-color-neutral-7)' }}
      gradientStops={[
        { offset: 0, color: 'red.6' },
        { offset: 20, color: 'orange.6' },
        { offset: 40, color: 'yellow.5' },
        { offset: 70, color: 'lime.5' },
        { offset: 80, color: 'cyan.5' },
        { offset: 100, color: 'blue.5' },
      ]}
      strokeWidth={5}
      curveType="natural"
      yAxisProps={{ domain: [-25, 40] }}
      valueFormatter={(value) => `${value}°C`}
    />
  );
}

export const gradient: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { code, language: 'tsx', fileName: 'Demo.tsx' },
    { code: temperaturesDataCode, language: 'tsx', fileName: 'data.ts' },
  ],
};
