import { Button, Progress, SimpleGrid, Stack, Text, TextInput } from '@mantine/core';
import { useThemeSettings } from './theme-settings';
import { ThemePalette } from './ThemePalette';
import { ThemeSettingsFields } from './ThemeSettingsFields';

export function InlineThemeControl() {
  const { reset } = useThemeSettings();
  return (
    <SimpleGrid type="container" cols={{ base: 1, '620px': 2 }}>
      <ThemeSettingsFields />
      <Stack>
        <Text size="sm" fw={500}>
          Theme palette
        </Text>
        <ThemePalette />
        <TextInput label="Project name" defaultValue="Mantine" />
        <div>
          <Text size="sm" mb={4}>
            Project progress
          </Text>
          <Progress value={65} aria-label="Project progress" />
        </div>
        <Button onClick={reset}>Reset palette</Button>
      </Stack>
    </SimpleGrid>
  );
}
