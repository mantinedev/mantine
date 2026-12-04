import { IconMoon, IconSun, IconTextSize } from '@tabler/icons-react';
import {
  ActionIcon,
  Group,
  Input,
  Kbd,
  Popover,
  SegmentedControl,
  Stack,
  Text,
  useComputedColorScheme,
  useMantineColorScheme,
  VisuallyHidden,
} from '@mantine/core';
import { useOs } from '@mantine/hooks';
import {
  useReadingSettings,
  type BodyFont,
  type LineSpacing,
  type TextSize,
} from './reading-settings-context';
import classes from './ReadingSettings.module.css';

const TEXT_SIZES: { value: TextSize; label: string }[] = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
  { value: 'xl', label: 'Extra large' },
];

export function ReadingSettingsMenu() {
  const { settings, update } = useReadingSettings();
  const { setColorScheme } = useMantineColorScheme();
  const colorScheme = useComputedColorScheme('light');
  const os = useOs();
  const mod = os === 'macos' || os === 'ios' ? '⌘' : 'Ctrl';

  return (
    <Popover position="bottom-end" width={300} floatingStrategy="fixed" offset={8}>
      <Popover.Target>
        <ActionIcon aria-label="Reading settings">
          <IconTextSize size={18} stroke={1.75} />
        </ActionIcon>
      </Popover.Target>

      <Popover.Dropdown p="md">
        <Text className={classes.title}>Reading settings</Text>
        <Stack gap="md" mt="sm">
          <Input.Wrapper label="Text size" labelElement="div">
            <SegmentedControl
              fullWidth
              aria-label="Text size"
              value={settings.size}
              onChange={(value) => update({ size: value as TextSize })}
              data={TEXT_SIZES.map((size) => ({
                value: size.value,
                label: (
                  <>
                    <span aria-hidden className={classes.sizeGlyph} data-size={size.value}>
                      A
                    </span>
                    <VisuallyHidden>{size.label}</VisuallyHidden>
                  </>
                ),
              }))}
            />
          </Input.Wrapper>

          <Input.Wrapper label="Typeface" labelElement="div">
            <SegmentedControl
              fullWidth
              aria-label="Typeface"
              value={settings.font}
              onChange={(value) => update({ font: value as BodyFont })}
              data={[
                { value: 'serif', label: <span className={classes.serif}>Serif</span> },
                { value: 'sans', label: <span className={classes.sans}>Sans-serif</span> },
              ]}
            />
          </Input.Wrapper>

          <Input.Wrapper label="Line spacing" labelElement="div">
            <SegmentedControl
              fullWidth
              aria-label="Line spacing"
              value={settings.spacing}
              onChange={(value) => update({ spacing: value as LineSpacing })}
              data={[
                { value: 'standard', label: 'Standard' },
                { value: 'relaxed', label: 'Relaxed' },
              ]}
            />
          </Input.Wrapper>

          <Input.Wrapper label="Color scheme" labelElement="div">
            <SegmentedControl
              fullWidth
              aria-label="Color scheme"
              value={colorScheme}
              onChange={(value) => setColorScheme(value as 'light' | 'dark')}
              data={[
                {
                  value: 'light',
                  label: (
                    <Group gap={6} wrap="nowrap">
                      <IconSun size={16} stroke={1.75} />
                      Light
                    </Group>
                  ),
                },
                {
                  value: 'dark',
                  label: (
                    <Group gap={6} wrap="nowrap">
                      <IconMoon size={16} stroke={1.75} />
                      Dark
                    </Group>
                  ),
                },
              ]}
            />
          </Input.Wrapper>
        </Stack>

        <Text size="xs" mt="sm">
          Color scheme shortcut:{' '}
          <span className={classes.keys}>
            <Kbd size="xs">{mod}</Kbd> + <Kbd size="xs">J</Kbd>
          </span>
        </Text>
      </Popover.Dropdown>
    </Popover>
  );
}
