import { Meta } from '@storybook/react';
import { MantineProvider } from '@mantine/core';
import { BarChart } from './BarChart';

const meta = {
  title: 'BarChart',
  component: BarChart,
  decorators: [
    (Story) => (
      <MantineProvider>
        <Story />
      </MantineProvider>
    ),
  ],
} satisfies Meta<typeof BarChart>;

export default meta;

const simpleData = [
  { product: 'Laptop', sales: 1203 },
  { product: 'Smartphone', sales: 872 },
  { product: 'Tablet', sales: 547 },
  { product: 'Headphones', sales: 918 },
  { product: 'Printer', sales: 871 },
  { product: 'Camera', sales: 110 },
];

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <BarChart
        h={300}
        data={simpleData}
        dataKey="product"
        series={[{ name: 'sales', color: 'indigo' }]}
        withLegend
        getBarColor={(value) => (value > 700 ? 'teal.8' : 'red.8')}
      />
    </div>
  );
}
