# URL parameters

Theme editor links (`https://themes.mantine.dev/?preset=<id>&...`) and preset page links
(`https://themes.mantine.dev/<id>/?...`) take the same query parameters. Every parameter is
optional; an omitted parameter keeps the preset's value. Parameter values are URL-encoded: `#`
is `%23`, `:` and `,` may appear as `%3A` and `%2C`.

Use this file to tell the user what their link changes, to add a change to a link, and, only
when the exported files cannot be obtained, to apply a change by hand. "By hand" notes say
how; "editor only" means the value cannot be reproduced reliably without the editor.

## Colors

- `preset=<id>`: editor only, the preset id from [Presets](presets.md). Default `generic`.
- `primary=<name>`: `primaryColor`. A Mantine color (`blue`, `teal`, ...), a color the preset
  defines, or a custom color from `colors`. Unknown names are ignored.
- `colors=<entry>,<entry>`: custom colors. Entry: `<name>:<value>[:<light>[:<dark>[:<darkValue>]]]`
  - `name`: lowercase letter first, then lowercase letters, digits and hyphens, at most 32
    characters. Not a Mantine color name, not `gray` or `dark`, not ending in `-light` or `-dark`.
  - `value`: the base color, hex (`%23176d75`) or `oklch(L C H)`.
  - `light`, `dark`: generator options for the light and dark scheme palettes,
    `<shade>.<lightest>.<darkest>.<lightChroma>.<darkChroma>.<hueShift>`. `shade` is `a` (auto)
    or the index 0-9 that keeps the base color; `lightest` 85-99 and `darkest` 10-60 are the OKLCH
    lightness of shades 0 and 9 in percent; `lightChroma` 0-100 and `darkChroma` 0-150 are the
    chroma of shades 0 and 9 in percent of the base color's chroma; `hueShift` is -60 to 60
    degrees. Defaults: `a.97.40.10.55.0`.
  - With `dark` options present, the color has a separate dark scheme palette, generated from
    `darkValue` (or `value` when omitted). It is exported as a virtual color: `<name>-light` and
    `<name>-dark` palettes and `<name>: virtualColor({ name, light: '<name>-light', dark: '<name>-dark' })`.
  - Example: `colors=brand:%23176d75&primary=brand`; with a dark scheme variant:
    `colors=brand:%23176d75:a.97.40.10.55.0:a.97.40.10.55.0:%235ce1d1`.
  - By hand: `node scripts/generate-palette.mjs --url '<link>'` prints the exact palettes, see
    [Color workflow](colors.md).
- `shade-light`, `shade-dark`: `primaryShade.light` and `primaryShade.dark`, 0-9. For a custom
  primary color, the default is the palette's base shade (the script prints it).
- `gray`, `dark`: the `gray` and `dark` neutral palettes. `preset` (the preset's own, same as
  omitted), `default`, `warm`, `cold`, a base color that tints the default ramp, or `custom-<n>`
  for the n-th ramp in `gray-custom` / `dark-custom`. By hand: `dark=default`, `dark=warm` and
  `dark=cold` are `darkColors`, `darkWarmColors` and `darkColdColors` exported from
  `@mantine/core`; `gray=default` is `DEFAULT_THEME.colors.gray`. Other values: editor only.
- `gray-custom`, `dark-custom`: ramps typed in by the user, `<name>:<ten hex shades>` separated by
  `~`. By hand: the ten shades are the palette.
- `white`, `black`: hex, `theme.white` and `theme.black`.
- `disabled-opacity`: 0-1, `theme.disabledOpacity`.

## Typography

- `font`, `mono-font`, `headings-font`: a Google Fonts family name, or `System UI` /
  `System monospace`. Sets `fontFamily`, `fontFamilyMonospace` and `headings.fontFamily`. By hand:
  the stack is `'<Family>', <fallback>`; the fallback is `sans-serif` for sans-serif and display
  fonts, `Georgia, serif` for serif, `cursive` for handwriting, `ui-monospace, monospace` for
  monospace. `System UI` is `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`. Load the
  family from Google Fonts with the weights the theme uses.
- `weight-regular`, `weight-medium`, `weight-bold`: 100-900, rounded to hundreds, set
  `fontWeights.regular`, `.medium`, `.bold` (as strings, `'500'`).
- `headings-weight`: 100-900, `headings.fontWeight`.
- `headings-wrap`: `wrap`, `nowrap`, `balance`, `pretty` or `stable`, `headings.textWrap`.

## Sizes

- `spacing`, `radius`, `font-size`, `line-height`, `heading-size`, `heading-line-height`: scale
  of the preset's values in percent, default `100`. Ranges: spacing 50-150, radius 0-250, font
  sizes 80-130, line heights 80-130, heading sizes 70-140, heading line heights 80-130. By hand:
  each size becomes `calc(<preset value> * <percent / 100>)`; each line height becomes
  `Math.round(<preset value> * <percent>) / 100`.
- `spacing-values`, `radius-values`, `font-sizes`, `line-heights`, `heading-sizes`,
  `heading-line-heights`: exact values per key, `xs:10,sm:12,...` (`h1:40,...` for headings), in
  px for sizes and unitless for line heights. They replace the percentage for that group. By
  hand: `rem(<px>)` for sizes, the number as a string for line heights; keys not listed keep the
  preset value.
- `default-radius`: `xs`, `sm`, `md`, `lg` or `xl`, `theme.defaultRadius`.

## Shadows

- `shadow-strength` (0-40, default 12), `shadow-size` (25-250, default 100), `shadow-distance`
  (0-100, default 50), `shadow-color` (`black`, `gray` or `primary`). Any of them replaces every
  `theme.shadows` value with generated layered shadows. Editor only.
