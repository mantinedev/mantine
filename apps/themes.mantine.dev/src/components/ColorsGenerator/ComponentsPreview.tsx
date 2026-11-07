'use client';

import React, { useMemo, useRef } from 'react';
import { IconCheck, IconHeart, IconHome, IconPalette, IconSettings } from '@tabler/icons-react';
import {
  ActionIcon,
  Alert,
  Anchor,
  Avatar,
  Badge,
  Blockquote,
  Button,
  Checkbox,
  Chip,
  createTheme,
  Divider,
  Group,
  Indicator,
  Loader,
  type MantineColorShade,
  type MantineColorsTuple,
  MantineProvider,
  NavLink,
  Notification,
  Pagination,
  Progress,
  Radio,
  RingProgress,
  SegmentedControl,
  SimpleGrid,
  Slider,
  Stepper,
  Switch,
  Tabs,
  Text,
  ThemeIcon,
  Timeline,
  Toggle,
  useComputedColorScheme,
  useMantineTheme,
  virtualColor,
} from '@mantine/core';
import { getVirtualColorNames } from '@/preview';
import type { Palette } from './palette';
import classes from './ColorsGenerator.module.css';

const PREVIEW_ID = 'colors-generator-preview';
const VARIANTS = ['filled', 'light', 'outline', 'subtle', 'transparent'];

function VariantsPreview({ color }: { color: string }) {
  const theme = useMantineTheme();

  return (
    <div className={classes.variants}>
      {VARIANTS.map((variant) => {
        const colors = theme.variantColorResolver({ color, theme, variant });

        return (
          <div
            key={variant}
            className={classes.variant}
            style={
              {
                '--variant-bg': colors.background,
                '--variant-hover': colors.hover,
                '--variant-color': colors.color,
                '--variant-hover-color': colors.hoverColor ?? colors.color,
                '--variant-bd': colors.border,
              } as React.CSSProperties
            }
          >
            {variant}
          </div>
        );
      })}
    </div>
  );
}

interface PreviewBlockProps {
  title: string;

  /** `wide` spans two columns when the grid has them, `wide-lg` only in the three columns layout, `full` spans the whole row */
  span?: 'wide' | 'wide-lg' | 'full';
  children: React.ReactNode;
}

function PreviewBlock({ title, span, children }: PreviewBlockProps) {
  return (
    <div className={classes.previewBlock} data-span={span}>
      <Text size="sm" className={classes.previewTitle}>
        {title}
      </Text>
      {children}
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
        <VariantsPreview color={name} />

        <Divider my="xl" />

        <div className={classes.previewGrid}>
          <PreviewBlock title="Buttons and badges">
            <Group gap="xs">
              <Button>Save</Button>
              <ActionIcon size="lg" aria-label="Like">
                <IconHeart size={18} />
              </ActionIcon>
              <Badge>New</Badge>
              <Badge variant="dot">Online</Badge>
            </Group>
          </PreviewBlock>

          <PreviewBlock title="Inputs">
            <SimpleGrid cols={2} spacing="sm" verticalSpacing="sm">
              <Checkbox defaultChecked label="Checkbox" />
              <Switch defaultChecked label="Switch" />
              <Radio defaultChecked label="Radio" readOnly />
              <Chip defaultChecked>Chip</Chip>
            </SimpleGrid>
          </PreviewBlock>

          <PreviewBlock title="Segmented control">
            <SegmentedControl
              color={name}
              fullWidth
              data={['Day', 'Week', 'Month']}
              defaultValue="Week"
            />
          </PreviewBlock>

          <PreviewBlock title="Slider and progress">
            <Slider defaultValue={40} thumbLabel="Preview slider" mb="md" />
            <Progress value={65} />
          </PreviewBlock>

          <PreviewBlock title="Tabs">
            <Tabs defaultValue="overview">
              <Tabs.List>
                <Tabs.Tab value="overview">Overview</Tabs.Tab>
                <Tabs.Tab value="activity">Activity</Tabs.Tab>
                <Tabs.Tab value="files">Files</Tabs.Tab>
              </Tabs.List>
            </Tabs>
          </PreviewBlock>

          <PreviewBlock title="Pagination">
            <Pagination total={5} defaultValue={2} size="sm" />
          </PreviewBlock>

          <PreviewBlock title="Stepper" span="wide">
            <Stepper active={1} size="sm">
              <Stepper.Step label="Account" />
              <Stepper.Step label="Verify" />
              <Stepper.Step label="Done" />
            </Stepper>
          </PreviewBlock>

          <PreviewBlock title="Toggle">
            <Group gap={4}>
              <Toggle active aria-label="Bold">
                B
              </Toggle>
              <Toggle aria-label="Italic">I</Toggle>
              <Toggle active aria-label="Underline">
                U
              </Toggle>
            </Group>
          </PreviewBlock>

          <PreviewBlock title="Timeline">
            <Timeline active={1} bulletSize={18} lineWidth={2}>
              <Timeline.Item title="Palette created">
                <Text size="xs">Base color picked</Text>
              </Timeline.Item>
              <Timeline.Item title="Shades adjusted">
                <Text size="xs">Lightest and darkest set</Text>
              </Timeline.Item>
              <Timeline.Item title="Theme exported">
                <Text size="xs">Waiting for review</Text>
              </Timeline.Item>
            </Timeline>
          </PreviewBlock>

          <PreviewBlock title="Navigation">
            <NavLink variant="rail" label="Dashboard" leftSection={<IconHome size={16} />} />
            <NavLink
              variant="rail"
              label="Palettes"
              active
              leftSection={<IconPalette size={16} />}
            />
            <NavLink variant="rail" label="Settings" leftSection={<IconSettings size={16} />} />
          </PreviewBlock>

          <PreviewBlock title="Indicators">
            <Group gap="lg">
              <Loader size="sm" />
              <ThemeIcon size="lg" radius="xl">
                <IconPalette size={18} />
              </ThemeIcon>
              <Indicator color={name} offset={4}>
                <Avatar color={name} variant="light" radius="xl">
                  MT
                </Avatar>
              </Indicator>
              <RingProgress size={56} thickness={6} sections={[{ value: 65, color: name }]} />
            </Group>
          </PreviewBlock>

          <PreviewBlock title="Notification">
            <Notification title="Theme saved" withCloseButton={false}>
              New shades are applied to every component
            </Notification>
          </PreviewBlock>

          <PreviewBlock title="Blockquote and link" span="wide-lg">
            <Blockquote cite="Mantine documentation">
              Every color in the theme is an array of ten shades. Read more about{' '}
              <Anchor href="https://mantine.dev/theming/colors/" target="_blank" inherit>
                colors in the theme
              </Anchor>
              .
            </Blockquote>
          </PreviewBlock>

          <PreviewBlock title="Alert" span="full">
            <Alert title="Palette ready" icon={<IconCheck size={18} />}>
              {dark && dark.baseColorIndex !== light.baseColorIndex
                ? `Shade ${light.baseColorIndex} in light and shade ${dark.baseColorIndex} in dark color scheme are used for filled components.`
                : `Shade ${light.baseColorIndex} is used for filled components in both color schemes.`}
            </Alert>
          </PreviewBlock>
        </div>
      </MantineProvider>
    </div>
  );
}
