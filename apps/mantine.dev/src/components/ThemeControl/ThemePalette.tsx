import { Text } from '@mantine/core';
import { useThemeSettings } from './theme-settings';
import classes from './ThemePalette.module.css';

const SHADES = Array.from({ length: 10 }, (_, index) => index);

function PaletteRow({ name, variable }: { name: string; variable: string }) {
  return (
    <div className={classes.paletteRow}>
      <Text size="sm" className={classes.paletteName}>
        {name}
      </Text>
      <div className={classes.shades}>
        {SHADES.map((shade) => (
          <div
            key={shade}
            className={classes.shade}
            style={{ backgroundColor: `var(${variable}-${shade})` }}
          />
        ))}
      </div>
    </div>
  );
}

export function ThemePalette() {
  const { settings } = useThemeSettings();
  return (
    <div className={classes.palette}>
      <PaletteRow name={settings.primaryColor} variable="--mantine-primary-color" />
      <PaletteRow name="gray" variable="--mantine-color-gray" />
      <PaletteRow name="dark" variable="--mantine-color-dark" />
    </div>
  );
}
