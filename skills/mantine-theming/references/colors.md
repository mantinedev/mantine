# Color workflow

A Mantine color is a palette of 10 shades (0 lightest, 9 darkest). One brand hex value is not a
palette: generate all 10 shades, and keep page, card, text and border colors separate from the
brand palette (they come from `gray`, `dark` and the semantic surface variables).

## Pick the route

1. **The app uses a preset theme.** Change the color in the editor, not in the exported
   `theme.ts`: add `colors=<name>:<value>` and `primary=<name>` to the user's link (see
   [URL parameters](url-params.md)), or ask the user to use **Colors > Custom colors > Add color**
   in the editor, then export. Preset resolvers and component styles depend on the primary color;
   the editor recomputes them, a hand edit does not.
2. **A colors generator link** (`https://themes.mantine.dev/colors-generator/?color=...`) or an
   editor link with `colors=`: run the script with `--url`. It reproduces the site's palettes
   exactly, including the generator options in the link.
3. **Only a brand color.** Run the script with `--light` (and `--dark` for a separate dark scheme
   color), or give the user a colors generator link to tune the palette visually:
   `https://themes.mantine.dev/colors-generator/?color=176d75`. Its **Different shades in dark
   color scheme** switch adds a dark palette; **Usage with MantineProvider** shows the code.

## Script

`scripts/generate-palette.mjs` needs `@mantine/colors-generator` 10.x installed in the target
project (the same major as `@mantine/core`). Versions before 10 use a different algorithm and do
not match the site; the script stops with an error on them. Run it from the project directory:

```sh
node /path/to/mantine-theming/scripts/generate-palette.mjs --light '#176d75' --dark '#5ce1d1' --name brand
node /path/to/mantine-theming/scripts/generate-palette.mjs --url 'https://themes.mantine.dev/colors-generator/?color=176d75&dark=true'
node /path/to/mantine-theming/scripts/generate-palette.mjs --url 'https://themes.mantine.dev/?preset=slate&colors=brand:%23176d75&primary=brand'
```

Output is JSON: `palettes` with `name`, `light` and optional `dark` (`baseShade`, the index of the
input color, and ten `colors`), plus `primaryColor` and `primaryShade` when an editor link sets a
custom primary color. Colors are `oklch(...)` strings like the site's; `--format hex|rgb|hsl`
changes that. The script prints only, it does not edit files.

## Wire it into the theme

Merge only the color settings into the existing theme; keep everything else the preset sets. A
palette with a dark scheme variant becomes a virtual color, named like the editor names it:

```tsx
import { createTheme, virtualColor, type MantineColorsTuple } from '@mantine/core';

const brandLight: MantineColorsTuple = [/* palettes[0].light.colors */];
const brandDark: MantineColorsTuple = [/* palettes[0].dark.colors */];

export const theme = createTheme({
  colors: {
    'brand-light': brandLight,
    'brand-dark': brandDark,
    brand: virtualColor({ name: 'brand', light: 'brand-light', dark: 'brand-dark' }),
  },
  primaryColor: 'brand',
  primaryShade: { light: 7, dark: 2 }, // light.baseShade, dark.baseShade
});
```

With one palette: `colors: { brand: palette }`, `primaryColor: 'brand'`, and `primaryShade` set
for both schemes (the base shade in light; check that shade on dark surfaces before reusing it).

When replacing the primary color of a preset theme by hand, also search `theme.ts` and
`theme.module.css` for the old color name: the exported `cssVariablesResolver` sets variables
such as `--mantine-color-<old>-filled-hover` and maps `--mantine-color-error` or the focus ring to
the old palette. Update each match or re-export from the editor.

## Check contrast

After a palette change, check the rendered combinations in both schemes: body text 4.5:1, large
text 3:1, icons and control borders 3:1. Look at filled, outline and default buttons, selected
and hover states, badges, links on every surface, and the focus ring. `autoContrast` (on by
default in 10.x) picks label colors on filled shades for Mantine components only; custom CSS
that puts text on a primary shade needs its own check. A palette that looks good in the swatches can still fail on a surface.
