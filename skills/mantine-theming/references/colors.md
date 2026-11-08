# Color workflow

A Mantine color is a palette of 10 shades (0 lightest, 9 darkest). One brand hex value is not a
palette: generate all 10 shades, and keep page, card, text and border colors separate from the
brand palette (they come from `gray`, `dark` and the semantic surface variables).

## Pick the route

1. **A colors generator link** (`https://themes.mantine.dev/colors-generator/?color=...`), an
   editor link with `colors=`, `gray=` or `dark=`, or a theme you are building as a link: run the
   script with `--url`. It reproduces the site's palettes and neutral ramps exactly, including
   the generator options in the link.
2. **Only a brand color.** For the primary color, write an editor link with the color pinned to
   the primary shade (`?colors=brand:%23<hex>:6.97.40.10.55.0&primary=brand`, see
   [Wire it into the theme](#wire-it-into-the-theme)) and run the script with `--url`; add
   `gray=` and `dark=` when you also need neutral ramps. `--light` (and `--dark` for a separate
   dark scheme color) is for extra colors that are not primary. The user can tune the palette
   visually in the colors generator: `https://themes.mantine.dev/colors-generator/?color=176d75`.
3. **The app already uses a preset theme.** Generate the new palette as above and replace it in
   `theme.ts`, then update what depends on the old primary color (see below), or re-export the
   theme from the editor with the new color.

## Script

`scripts/generate-palette.mjs` needs `@mantine/colors-generator` 10.x installed in the target
project (the same major as `@mantine/core`) for palettes; gray and dark ramps need nothing. Versions
before 10 use a different algorithm and do not match the site; the script stops with an error on
them. Run it from the project directory:

```sh
node /path/to/mantine-theming/scripts/generate-palette.mjs --light '#176d75' --dark '#5ce1d1' --name brand
node /path/to/mantine-theming/scripts/generate-palette.mjs --url 'https://themes.mantine.dev/colors-generator/?color=176d75&dark=true'
node /path/to/mantine-theming/scripts/generate-palette.mjs --url 'https://themes.mantine.dev/?colors=brand:%23176d75&primary=brand&gray=warm&dark=warm'
```

Output is JSON:

- `palettes`: `name`, `light` and optional `dark`, each with `baseShade` (the index of the input
  color) and ten `colors`. Colors are `oklch(...)` strings like the site's; `--format hex|rgb|hsl`
  changes that.
- `primaryColor` and `primaryShade` when the link makes a custom color primary.
- `neutrals`: `gray` and `dark` ramps when the link sets them, as the site exports them.
- `ignored`: link values the editor would ignore too (invalid names, Mantine color names,
  unsupported color formats). Tell the user.
- `warnings`: the custom primary color lands outside shades 5-7, which moves `primaryShade` and
  darkens or lightens every color of the scheme. The warning prints a `colors=` entry that pins
  the color to shade 6; use it for a theme you build, tell the user for a link they gave you.

A colors generator link without `name` prints `brand`; the page suggests a name from the color
instead. The script prints only, it does not edit files.

## Wire it into the theme

Merge only the color settings into the existing theme; keep everything else. A palette with a dark
scheme variant becomes a virtual color, named like the editor names it:

```tsx
import { createTheme, virtualColor, type MantineColorsTuple } from '@mantine/core';

const brandLight: MantineColorsTuple = [/* palettes[0].light.colors */];
const brandDark: MantineColorsTuple = [/* palettes[0].dark.colors */];

export const theme = createTheme({
  colors: {
    'brand-light': brandLight,
    'brand-dark': brandDark,
    brand: virtualColor({ name: 'brand', light: 'brand-light', dark: 'brand-dark' }),
    gray: [/* neutrals.gray.colors */],
    dark: [/* neutrals.dark.colors */],
  },
  primaryColor: 'brand',
  primaryShade: { light: 6, dark: 4 }, // light.baseShade (pinned to 5-7), a lighter dark shade
});
```

With one palette: `colors: { brand: palette }` and `primaryShade` set for both schemes (the base
shade in light; check that shade on dark surfaces before reusing it). `primaryShade` picks the
filled, outline and text shade of every color, not only the primary one: keep the light value at
5-7 by pinning the brand color's shade (`--url` with `<name>:<value>:6.97.40.10.55.0`, a lower
`darkest` for dark colors) rather than moving `primaryShade` to wherever the color lands.

The same holds for a dark palette (`dark=true`): its dark color lands where the generator puts
it (a light teal like `#2dd4bf` lands on shade 3). Keep `primaryShade.dark` at the base theme's
dark shade (7 in the default theme, the preset's `shade-dark`) and regenerate the dark palette
with that shade pinned (`dark-shade=7` in a colors generator link); the script warns and prints
the pinned link. Setting `primaryShade.dark` to 3 instead makes every filled color of the dark
scheme light, a red delete button included.

**Primary color.** When the user builds a theme around a brand color, it is the primary color.
When they only bring a palette (a colors generator link, "add our accent color"), ask whether it
should become the primary color, and set `primaryColor` and `primaryShade` only if they confirm.

When replacing the primary color of a preset theme by hand, also search `theme.ts` and
`theme.module.css` for the old color name. The `cssVariablesResolver` sets variables such as
`--mantine-color-<old>-filled-hover` and maps roles to the old palette (Larder sets the focus ring
to `tomato-4`). An exported resolver is a snapshot of these values; a resolver from the preset
source reads `theme.primaryColor` for some of them and names the preset's colors for others.
Update each match that should follow the new primary color, or re-export from the editor.

## Check contrast

After a palette change, check the rendered combinations in both schemes: body text 4.5:1, large
text 3:1, icons and control borders 3:1. Look at filled, outline and default buttons, selected
and hover states, badges, links on every surface, and the focus ring. `autoContrast` (on by
default in 10.x) picks label colors on filled shades for Mantine components only; custom CSS
that puts text on a primary shade needs its own check. A palette that looks good in the swatches
can still fail on a surface.
