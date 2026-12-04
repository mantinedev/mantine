import { TrendDownIcon, TrendUpIcon } from '@phosphor-icons/react';
import {
  AreaChart,
  BarChart,
  CandlestickChart,
  DonutChart,
  SankeyChart,
  Sparkline,
  SunburstChart,
} from '@mantine/charts';
import {
  Badge,
  Box,
  Grid,
  Group,
  Paper,
  SegmentedControl,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import {
  candlestickData,
  ordersData,
  regionsData,
  revenueData,
  sankeyData,
  statsData,
  sunburstData,
} from './data';

const MEDIUM = 'var(--mantine-font-weight-medium)';
const BOLD = 'var(--mantine-font-weight-bold)';

function StatCard({ stat }: { stat: (typeof statsData)[number] }) {
  const up = stat.diff > 0;
  return (
    <Paper withBorder p="md" radius="md">
      <Text size="sm" fw={MEDIUM}>
        {stat.label}
      </Text>
      <Group justify="space-between" align="flex-end" mt={6} wrap="nowrap">
        <div>
          <Text fz={26} fw={BOLD} c="bright" lh={1.1}>
            {stat.value}
          </Text>
          <Group gap={4} mt={6} c={up ? 'teal.7' : 'red.7'}>
            {up ? <TrendUpIcon size={16} /> : <TrendDownIcon size={16} />}
            <Text size="sm" fw={MEDIUM}>
              {up ? '+' : ''}
              {stat.diff}%
            </Text>
          </Group>
        </div>
        <Sparkline
          w={110}
          h={46}
          data={stat.points}
          curveType="natural"
          color={stat.color}
          fillOpacity={0.4}
          strokeWidth={2}
        />
      </Group>
    </Paper>
  );
}

export function RevenueDashboard() {
  return (
    <Stack gap="md">
      <Group justify="space-between">
        <div>
          <Title order={3}>Revenue overview</Title>
          <Text size="sm">All stores · updated 5 minutes ago</Text>
        </div>
        <SegmentedControl value="12m" data={['7d', '30d', '3m', '12m']} />
      </Group>

      <SimpleGrid cols={4}>
        {statsData.map((stat) => (
          <StatCard key={stat.label} stat={stat} />
        ))}
      </SimpleGrid>

      <Grid>
        <Grid.Col span={8}>
          <Paper withBorder p="md" radius="md">
            <Group justify="space-between" mb="md">
              <Text fw={MEDIUM}>Revenue by stream</Text>
              <Badge variant="dot">2026</Badge>
            </Group>
            <AreaChart
              h={250}
              data={revenueData}
              dataKey="month"
              type="stacked"
              curveType="natural"
              withLegend
              legendProps={{ verticalAlign: 'bottom' }}
              withDots={false}
              gridAxis="y"
              valueFormatter={(value) => `$${Math.round(value / 1000)}k`}
              series={[
                { name: 'subscriptions', label: 'Subscriptions', color: 'blue.6' },
                { name: 'services', label: 'Services', color: 'cyan.5' },
                { name: 'marketplace', label: 'Marketplace', color: 'violet.5' },
              ]}
            />
          </Paper>
        </Grid.Col>
        <Grid.Col span={4}>
          <Paper withBorder p="md" radius="md" h="100%">
            <Text fw={MEDIUM} mb="md">
              Sales by region
            </Text>
            <Group justify="center">
              <DonutChart
                size={170}
                thickness={26}
                withLabelsLine={false}
                chartLabel="$412k"
                data={regionsData}
              />
            </Group>
            <Stack gap={6} mt="md">
              {regionsData.map((region) => (
                <Group key={region.name} justify="space-between">
                  <Group gap={8}>
                    <Box w={10} h={10} bg={region.color} style={{ borderRadius: 99 }} />
                    <Text size="sm">{region.name}</Text>
                  </Group>
                  <Text size="sm" fw={MEDIUM}>
                    {region.share}
                  </Text>
                </Group>
              ))}
            </Stack>
          </Paper>
        </Grid.Col>
      </Grid>

      <Paper withBorder p="md" radius="md">
        <Text fw={MEDIUM} mb="md">
          Orders by channel
        </Text>
        <BarChart
          h={180}
          data={ordersData}
          dataKey="month"
          type="stacked"
          gridAxis="y"
          series={[
            { name: 'Web', color: 'blue.6' },
            { name: 'Mobile', color: 'teal.5' },
            { name: 'Retail', color: 'yellow.5' },
          ]}
        />
      </Paper>
    </Stack>
  );
}

export function FlowDashboard() {
  return (
    <Stack gap="md">
      <Group justify="space-between">
        <div>
          <Title order={3}>Traffic and budget</Title>
          <Text size="sm">October 2026</Text>
        </div>
        <SegmentedControl value="Month" data={['Week', 'Month', 'Quarter']} />
      </Group>
      <Grid>
        <Grid.Col span={5}>
          <Paper withBorder p="md" radius="md" h="100%">
            <Text fw={MEDIUM} mb="md">
              Visitors by source
            </Text>
            <Group justify="center">
              <SunburstChart data={sunburstData} size={260} />
            </Group>
          </Paper>
        </Grid.Col>
        <Grid.Col span={7}>
          <Paper withBorder p="md" radius="md" h="100%">
            <Text fw={MEDIUM} mb="md">
              Budget flow
            </Text>
            <SankeyChart
              data={sankeyData}
              height={280}
              withTooltip={false}
              valueFormatter={(value) => `${Math.round(value / 1000)}k`}
            />
          </Paper>
        </Grid.Col>
      </Grid>
      <Paper withBorder p="md" radius="md">
        <Group justify="space-between" mb="md">
          <Text fw={MEDIUM}>MNTN share price</Text>
          <Text fw={BOLD} c="teal.7">
            $163.40 · +2.1%
          </Text>
        </Group>
        <CandlestickChart
          h={200}
          data={candlestickData}
          dataKey="date"
          gridAxis="y"
          valueFormatter={(value) => `$${Math.round(value)}`}
        />
      </Paper>
    </Stack>
  );
}
