import { RobotIcon } from '@phosphor-icons/react';
import {
  Button,
  ButtonProps,
  CopyButton,
  useComputedColorScheme,
  useMantineTheme,
} from '@mantine/core';
import { getThemeColorsPrompt } from './get-theme-colors-prompt';

export function CopyThemePromptButton(props: ButtonProps) {
  const theme = useMantineTheme();
  const colorScheme = useComputedColorScheme('light', { getInitialValueInEffect: true });

  return (
    <CopyButton value={getThemeColorsPrompt(theme, colorScheme)}>
      {({ copied, copy }) => (
        <Button
          variant="default"
          size="sm"
          rightSection={<RobotIcon size={18} />}
          onClick={copy}
          {...props}
        >
          {copied ? 'Prompt copied' : 'Copy prompt to apply colors'}
        </Button>
      )}
    </CopyButton>
  );
}
