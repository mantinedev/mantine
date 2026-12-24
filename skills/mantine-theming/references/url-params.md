# URL parameters

The site keeps every setting in the query string, nothing is stored on a server. Use this file to
tell the user what a link changes, to write a link for a theme you are building, and to apply
values by hand when the exported files are not available. "By hand" notes say how.

Four tools, each with its own page:

| Tool              | Link                                                              | Parameters                                          |
| ----------------- | ----------------------------------------------------------------- | --------------------------------------------------- |
| Theme editor      | `/?preset=<id>&...`, preset page `/<id>/?...` (same parameters)   | [Theme editor](#theme-editor)                       |
| Colors generator  | `/colors-generator/?color=...`                                    | [Colors generator](#colors-generator)               |
| Typography editor | `/typography/?...`                                                | [Typography editor](#typography-editor)             |
| Shadows generator | `/shadows-generator/?...`                                         | [Shadows](#shadows), the same as in the theme editor |

Values are URL-encoded: `#` is `%23`, `:` and `,` may appear as `%3A` and `%2C`. Invalid values
are ignored, the site falls back to the default.

## Theme editor

Every parameter is optional; an omitted parameter keeps the preset's value.

### Colors

- `preset=<id>`: editor only, the preset id from [Presets](presets.md). Default `generic`.
- `primary=<name>`: `primaryColor`. A Mantine color (`blue`, `teal`, ...), a color the preset
  defines, or a custom color from `colors`. Unknown names are ignored. A Mantine or preset color
  keeps the preset's `primaryShade`; a custom color uses its base shade. `primaryShade` applies to
  every color, so pin a custom primary color to the preset's shade with the `shade` option (see
  Design choices in the skill).
- `colors=<entry>,<entry>`: custom colors. Entry: `<name>:<value>[:<light>[:<dark>[:<darkValue>]]]`
  - `name`: lowercase letter first, then lowercase letters, digits and hyphens, at most 32
    characters. Not a Mantine color name, not `gray` or `dark`, not ending in `-light` or `-dark`.
  - `value`: the base color, hex (`%23176d75`) or `oklch(L C H)`. Other formats are ignored.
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
  - By hand: `node <skill folder>/scripts/generate-palette.mjs --url '<link>'` prints the exact
    palettes and lists the entries the editor ignores, see [Color workflow](colors.md).
- `shade-light`, `shade-dark`: `primaryShade.light` and `primaryShade.dark`, 0-9. For a custom
  primary color, the default is the palette's base shade (the script prints it and warns when it
  is outside 5-7).
- `gray`, `dark`: the `gray` and `dark` neutral palettes. `preset` (the preset's own, same as
  omitted), `default`, `warm`, `cold`, a base color (hex or `oklch(L C H)`) that tints the
  default ramp, or `custom-<n>` for the n-th ramp in `gray-custom` / `dark-custom`. By hand:
  `node <skill folder>/scripts/generate-palette.mjs --url '<link>'` prints them under `neutrals`.
- `gray-custom`, `dark-custom`: ramps typed in by the user, `<name>:<ten hex shades>` separated by
  `~`. By hand: the ten shades are the palette.
- `white`, `black`: hex, `theme.white` and `theme.black`.
- `disabled-opacity`: 0-1, `theme.disabledOpacity`.

### Typography

- `font`, `mono-font`, `headings-font`: a Google Fonts family name, or `System UI` /
  `System monospace`. Sets `fontFamily`, `fontFamilyMonospace` and `headings.fontFamily`. By hand:
  the stack is `'<Family>', <fallback>`; the fallback is `sans-serif` for sans-serif and display
  fonts, `Georgia, serif` for serif, `cursive` for handwriting, `ui-monospace, monospace` for
  monospace. `System UI` is `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`. Load the
  family from Google Fonts with the weights the theme uses.
- `weight-regular`, `weight-medium`, `weight-bold`: 100-900, rounded to hundreds, set
  `fontWeights.regular`, `.medium`, `.bold` (as strings, `'500'`). Mantine defaults: 400, 600, 700.
- `headings-weight`: 100-900, `headings.fontWeight`.
- `headings-wrap`: `wrap`, `nowrap`, `balance`, `pretty` or `stable`, `headings.textWrap`.

### Sizes

- `spacing`, `radius`, `font-size`, `line-height`, `heading-size`, `heading-line-height`: scale
  of the preset's values in percent, default `100`. Ranges: spacing 50-150, radius 0-250, font
  sizes 80-130, line heights 80-130, heading sizes 70-140, heading line heights 80-130. By hand:
  each size becomes `calc(<preset value> * <percent / 100>)`; each line height becomes
  `Math.round(<preset value> * <percent>) / 100`.
- `spacing-values`, `radius-values`, `font-sizes`, `line-heights`, `heading-sizes`,
  `heading-line-heights`: exact values per key, `xs:10,sm:12,...` (`h1:40,...` for headings), in
  px for sizes and unitless for line heights. They replace the percentage for that group. Ranges:
  spacing 0-160, radius 0-64, font sizes 8-48, line heights 1-2.4, heading sizes 10-120, heading
  line heights 0.9-2. By hand: `rem(<px>)` for sizes, the number as a string for line heights;
  keys not listed keep the preset value.
- `default-radius`: `xs`, `sm`, `md`, `lg` or `xl`, `theme.defaultRadius`.

### Shadows

See [Shadows](#shadows). Any `shadow-*` parameter replaces all five `theme.shadows` values with
generated ones. Without them the preset's shadows stay.

## Colors generator

`/colors-generator/?color=...` builds one color. By hand:
`node <skill folder>/scripts/generate-palette.mjs --url '<link>'` reproduces it exactly.

- `color`: the base color, hex without `#` (`176d75`) or any CSS color. Default `5474b4`.
- `name`: the key in `theme.colors`. Without it the page suggests a name from the color; the
  script prints `brand`. Use the name the user saw or wants.
- `shade`, `lightest`, `darkest`, `light-chroma`, `dark-chroma`, `hue-shift`: the generator
  options described under `colors` above.
- `dark=true`: a separate dark scheme palette, from `dark-color` (or `color`) with the
  `dark-shade`, `dark-lightest`, `dark-darkest`, `dark-light-chroma`, `dark-dark-chroma`,
  `dark-hue-shift` options. Exported as a virtual color.
- `format`: `oklch` (default), `hex`, `rgb` or `hsl`, the format of the generated code.

## Typography editor

`/typography/?...` sets typography only, starting from Mantine defaults, not from a preset. Every
value the link omits is the Mantine default. It produces `fontFamily`, `fontFamilyMonospace`,
`fontSmoothing`, `fontWeights`, `fontSizes`, `lineHeights` and `headings`.

- `font`, `headings-font`, `mono-font`: as in the theme editor. `System monospace` keeps the
  Mantine monospace stack.
- `smoothing`: `true` (default) or `false`, `theme.fontSmoothing`.
- `weight-regular`, `weight-medium`, `weight-bold`, `headings-weight`, `headings-wrap`: as in the
  theme editor, without rounding.
- `font-sizes`, `line-heights`: `xs:15,md:17,...`, px and unitless.
- `heading-sizes`, `heading-line-heights`: `h1:44,...`, px and unitless.
- `heading-weights`: `h1:800,h2:700,...`, `headings.sizes.<h>.fontWeight`.

By hand: sizes become `rem(<px>)`, line heights and weights become strings, font stacks are built
as in the theme editor.

The theme editor reads the same parameter names except `smoothing` and `heading-weights`, so a
typography query can be added to an editor link. There, keys the typography link omits keep the
preset's values instead of Mantine defaults.

## Shadows

The theme editor (`/?...`) and the shadows generator (`/shadows-generator/?...`) use the same
parameters. Generated shadows have one key light layer and up to three ambient layers for each of
`xs`, `sm`, `md`, `lg`, `xl`.

- `shadow-strength`: 0-40, default 18. Opacity in percent.
- `shadow-size`: 25-250, default 50. Blur in percent of the base blur (xs 3px, sm 6px, md 12px,
  lg 24px, xl 40px).
- `shadow-distance`: 0-100, default 40. Vertical offset.
- `shadow-offset`: -100 to 100, default 0. Horizontal offset in percent of the vertical one,
  negative values move shadows left.
- `shadow-spread`: -50 to 25, default 0. Spread of the largest layer in percent of its blur.
- `shadow-layers`: 1-4, default 2.
- `shadow-color`: `black` (default), `gray` (`--mantine-color-gray-9`), `primary`
  (`--mantine-primary-color-9`) or hex.
- `shadow-values`: layers edited by hand, used instead of generated ones for the listed sizes.
  `<size>:<layer>~<layer>,<size>:...`, layer `<x>_<y>_<blur>_<spread>_<opacity>[_<rrggbb>]`
  in px and percent. `lg:` with no layers means no shadow.

A shadows generator link without parameters shows the generator defaults (the Crisp preset), not
Mantine's default shadows; in a theme editor link the same empty query keeps the preset's
shadows.

Generator presets, for `--preset`: `subtle`, `soft`, `crisp`, `floating`, `layered`,
`directional`, `tinted` (primary color). The Default preset is Mantine's own shadows: remove
`theme.shadows` instead.

By hand: `node <skill folder>/scripts/generate-shadows.mjs --url '<link>'`, or `--preset soft`, or
settings (`--strength 12 --size 125 --layers 3 --color primary`). It prints `theme.shadows`.
