'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  IconChartBar,
  IconFileInvoice,
  IconHome,
  IconPlus,
  IconSettings,
  IconUsers,
} from '@tabler/icons-react';
import cx from 'clsx';
import {
  Anchor,
  Avatar,
  Button,
  Checkbox,
  createTheme,
  defaultCssVariablesResolver,
  Group,
  type MantineColorShade,
  type MantineColorsTuple,
  MantineProvider,
  NavLink,
  Pagination,
  Progress,
  Radio,
  Stack,
  Switch,
  Table,
  Tabs,
  Text,
  TextInput,
  useComputedColorScheme,
  useMantineTheme,
  virtualColor,
} from '@mantine/core';
import { getVirtualColorNames } from '@/preview';
import type { Palette } from './palette';
import classes from './ColorsGenerator.module.css';

const PREVIEW_ID = 'colors-generator-preview';
const TOKENS = [
  { key: 'filled', usage: 'Background of filled buttons, badges and checked inputs' },
  { key: 'filled-hover', usage: 'Filled background on hover' },
  { key: 'subtle-hover', usage: 'Hover of the subtle variant and menu items, selected rows' },
  { key: 'light', usage: 'Background of the light variant' },
  { key: 'light-hover', usage: 'Light background on hover' },
  { key: 'light-color', usage: 'Text of the light variant' },
  { key: 'subtle-color', usage: 'Text of the subtle variant' },
  { key: 'outline', usage: 'Border and text of the outline variant' },
  { key: 'outline-hover', usage: 'Outline background on hover' },
  { key: 'text', usage: 'Links and colored text' },
];

function formatTokenValue(value: string | undefined, name: string) {
  return (value ?? '')
    .replace(/var\(--mantine-color-body\)/g, 'body')
    .replace(/var\(--mantine-color-(white|black)\)/g, '$1')
    .replace(new RegExp(`var\\(--mantine-color-${name}-([a-z-]+)\\)`, 'g'), '$1')
    .replace(/var\(--mantine-color-[a-z0-9-]+-(\d)\)/g, 'shade $1');
}

interface TokensListProps {
  name: string;
  scheme: 'light' | 'dark';
}

function TokensList({ name, scheme }: TokensListProps) {
  const theme = useMantineTheme();
  const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    setValues(defaultCssVariablesResolver(theme)[scheme]);
  }, [theme, scheme]);

  return (
    <Table className={classes.tokens} verticalSpacing="xs" horizontalSpacing="xs">
      <Table.Thead>
        <Table.Tr>
          <Table.Th>Color</Table.Th>
          <Table.Th>Token</Table.Th>
          <Table.Th className={classes.tokenOptional}>Value</Table.Th>
          <Table.Th className={classes.tokenOptional}>Used for</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {TOKENS.map((token) => {
          const variable = `--mantine-color-${name}-${token.key}`;

          return (
            <Table.Tr key={token.key}>
              <Table.Td className={classes.tokenSwatchCell}>
                <div
                  className={classes.tokenSwatch}
                  style={{ backgroundColor: `var(${variable})` }}
                />
              </Table.Td>
              <Table.Td className={classes.tokenName}>{variable}</Table.Td>
              <Table.Td className={cx(classes.tokenValue, classes.tokenOptional)}>
                {formatTokenValue(values[variable], name)}
              </Table.Td>
              <Table.Td className={classes.tokenOptional}>{token.usage}</Table.Td>
            </Table.Tr>
          );
        })}
      </Table.Tbody>
    </Table>
  );
}

const NAVIGATION = [
  { label: 'Overview', icon: IconHome },
  { label: 'Invoices', icon: IconFileInvoice },
  { label: 'Customers', icon: IconUsers },
  { label: 'Reports', icon: IconChartBar },
  { label: 'Settings', icon: IconSettings },
];

const INVOICES = [
  { id: 'INV-2041', customer: 'Northwind Traders', initials: 'NT', status: 'Paid', amount: 4280 },
  { id: 'INV-2040', customer: 'Aster & Vale', initials: 'AV', status: 'Sent', amount: 1150 },
  { id: 'INV-2039', customer: 'Juniper Labs', initials: 'JL', status: 'Paid', amount: 9600 },
  { id: 'INV-2038', customer: 'Harbor Cycle Co.', initials: 'HC', status: 'Draft', amount: 740 },
  { id: 'INV-2037', customer: 'Olmstead Studio', initials: 'OS', status: 'Sent', amount: 2315 },
] as const;

const formatAmount = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

function AppPreview() {
  const [selected, setSelected] = useState<string[]>(['INV-2040']);

  const toggle = (id: string) =>
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );

  return (
    <div className={classes.app}>
      <div className={classes.appSidebar}>
        <div className={classes.appBrand}>
          <span className={classes.appBrandMark}>
            <IconFileInvoice size={16} />
          </span>
          Ledgerly
        </div>

        <div className={classes.appNav}>
          {NAVIGATION.map((item) => (
            <NavLink
              key={item.label}
              component="button"
              variant="rail"
              label={item.label}
              active={item.label === 'Invoices'}
              leftSection={<item.icon size={18} stroke={1.5} />}
            />
          ))}
        </div>

        <div className={classes.appUsage}>
          <div className={classes.appUsageLabel}>
            <span>Monthly invoices</span>
            <span>65/100</span>
          </div>
          <Progress value={65} size="sm" aria-label="Monthly invoices" />
        </div>
      </div>

      <div className={classes.appMain}>
        <div className={classes.appHeader}>
          <Text component="h3" className={classes.appTitle}>
            Invoices
          </Text>
          <Group gap="xs">
            <Button variant="default" size="xs">
              Export
            </Button>
            <Button size="xs" leftSection={<IconPlus size={14} />}>
              New invoice
            </Button>
          </Group>
        </div>

        <Tabs defaultValue="all" classNames={{ list: classes.appTabsList }}>
          <Tabs.List>
            <Tabs.Tab value="all">All</Tabs.Tab>
            <Tabs.Tab value="unpaid">Unpaid</Tabs.Tab>
            <Tabs.Tab value="drafts">Drafts</Tabs.Tab>
          </Tabs.List>
        </Tabs>

        <Table className={classes.appTable} verticalSpacing="xs" highlightOnHover>
          <Table.Tbody>
            {INVOICES.map((invoice) => (
              <Table.Tr
                key={invoice.id}
                className={classes.appRow}
                data-selected={selected.includes(invoice.id) || undefined}
              >
                <Table.Td className={classes.appCheckboxCell}>
                  <Checkbox
                    size="xs"
                    aria-label={`Select ${invoice.id}`}
                    checked={selected.includes(invoice.id)}
                    onChange={() => toggle(invoice.id)}
                  />
                </Table.Td>
                <Table.Td>
                  <div className={classes.appCustomer}>
                    <Avatar size="sm" className={classes.appOptional}>
                      {invoice.initials}
                    </Avatar>
                    <span className={classes.appCustomerName}>{invoice.customer}</span>
                  </div>
                </Table.Td>
                <Table.Td className={classes.appOptional}>
                  <Anchor component="button" type="button" size="sm">
                    {invoice.id}
                  </Anchor>
                </Table.Td>
                <Table.Td>
                  <span className={classes.appStatus} data-status={invoice.status}>
                    {invoice.status}
                  </span>
                </Table.Td>
                <Table.Td className={classes.appAmount}>
                  {formatAmount.format(invoice.amount)}
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>

        <div className={classes.appFooter}>
          <Text size="xs">
            {selected.length} of {INVOICES.length} selected
          </Text>
          <Pagination total={4} defaultValue={2} size="xs" />
        </div>
      </div>

      <div className={classes.appDetails}>
        <Text component="h3" className={classes.appTitle}>
          New invoice
        </Text>
        <TextInput label="Customer" defaultValue="Northwind Traders" size="xs" />
        <TextInput label="Amount" defaultValue="$4,280" size="xs" />
        <Radio.Group label="Payment terms" defaultValue="30" size="xs">
          <Stack gap={6} mt={6}>
            <Radio value="15" label="Net 15" size="xs" />
            <Radio value="30" label="Net 30" size="xs" />
          </Stack>
        </Radio.Group>
        <Switch defaultChecked label="Send payment reminders" size="xs" />
        <Text size="xs">
          Customers on autopay are charged on the due date.{' '}
          <Anchor component="button" type="button" inherit>
            Manage autopay
          </Anchor>
        </Text>
        <div className={classes.appDetailsActions}>
          <Button variant="default" size="xs">
            Cancel
          </Button>
          <Button size="xs">Create invoice</Button>
        </div>
      </div>
    </div>
  );
}

interface ComponentsPreviewProps {
  name: string;
  light: Palette;
  dark: Palette | null;
}

export function ComponentsPreview({ name, light, dark }: ComponentsPreviewProps) {
  const ref = useRef<HTMLDivElement>(null);
  const scheme = useComputedColorScheme('light', { getInitialValueInEffect: true });

  const theme = useMemo(() => {
    const lightTuple = light.colors as unknown as MantineColorsTuple;
    const darkTuple = dark?.colors as unknown as MantineColorsTuple | undefined;
    const names = getVirtualColorNames(name);

    return createTheme({
      colors: darkTuple
        ? {
            [names.light]: lightTuple,
            [names.dark]: darkTuple,
            [name]: virtualColor({ name, ...names }),
          }
        : { [name]: lightTuple },
      primaryColor: name,
      primaryShade: {
        light: light.baseColorIndex as MantineColorShade,
        dark: (dark ?? light).baseColorIndex as MantineColorShade,
      },
    });
  }, [name, light, dark]);

  return (
    <div ref={ref} id={PREVIEW_ID} className={classes.preview}>
      <MantineProvider
        theme={theme}
        cssVariablesSelector={`#${PREVIEW_ID}`}
        getRootElement={() => ref.current ?? undefined}
        forceColorScheme={scheme}
        withGlobalClasses={false}
      >
        <section>
          <Text component="h2" size="xl" className={classes.sectionLabel} mb="sm">
            Preview
          </Text>
          <AppPreview />
        </section>

        <section>
          <Text component="h2" size="xl" className={classes.sectionLabel} mb="sm">
            Tokens
          </Text>
          <TokensList name={name} scheme={scheme} />
        </section>
      </MantineProvider>
    </div>
  );
}
