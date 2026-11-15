import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react';
import { Button, Divider, Stack, Text } from '@mantine/core';
import {
  CopyThemePromptButton,
  ThemeSettingsFields,
  useThemeSettings,
} from '@/components/ThemeControl';
import { HomePageContainer } from '../shared/HomePageContainer/HomePageContainer';
import { HomePageDescription } from '../shared/HomePageDescription/HomePageDescription';
import { HomePageLearnMore } from '../shared/HomePageLearnMore/HomePageLearnMore';
import { HomePageTitle } from '../shared/HomePageTitle/HomePageTitle';
import { HomePageColorsPreview } from './HomePageColorsPreview';
import classes from './HomePageColors.module.css';

const SHADES = Array.from({ length: 10 }, (_, index) => index);

interface PaletteRowProps {
  name: string;
  variable: string;
}

function PaletteRow({ name, variable }: PaletteRowProps) {
  const shades = SHADES.map((shade) => (
    <div
      key={shade}
      className={classes.shade}
      style={{ backgroundColor: `var(${variable}-${shade})` }}
    />
  ));

  return (
    <div className={classes.paletteRow}>
      <Text size="sm" className={classes.paletteName}>
        {name}
      </Text>
      <div className={classes.shades}>{shades}</div>
    </div>
  );
}

export function HomePageColors() {
  const { settings, reset } = useThemeSettings();

  return (
    <section className={classes.root}>
      <HomePageContainer>
        <HomePageTitle order={2}>Bring your own colors</HomePageTitle>
        <HomePageDescription>
          Every color on this page comes from the Mantine theme. Pick a primary color, tint neutral
          shades warm or cold, or mix your primary color into them – the whole page updates as you
          go. Your choice is saved, change it anytime with the palette button in the header.
        </HomePageDescription>

        <HomePageLearnMore href="/theming/colors">Learn more about colors</HomePageLearnMore>

        <div className={classes.playground}>
          <div className={classes.controls}>
            <ThemeSettingsFields />

            <Divider my="lg" />

            <Text size="sm" className={classes.label}>
              Theme palette
            </Text>
            <div className={classes.palette}>
              <PaletteRow name={settings.primaryColor} variable="--mantine-primary-color" />
              <PaletteRow name="gray" variable="--mantine-color-gray" />
              <PaletteRow name="dark" variable="--mantine-color-dark" />
            </div>

            <Stack gap="xs" mt="xl">
              <CopyThemePromptButton justify="space-between" />
              <Button
                variant="default"
                justify="space-between"
                rightSection={<ArrowCounterClockwiseIcon size={18} />}
                onClick={reset}
              >
                Reset to defaults
              </Button>
            </Stack>
          </div>

          <HomePageColorsPreview />
        </div>
      </HomePageContainer>
    </section>
  );
}
