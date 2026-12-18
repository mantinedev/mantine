---
name: mantine-theming
description: >
  Create or apply a Mantine theme with themes.mantine.dev presets, theme editor, colors generator,
  typography editor and shadows generator: theme object, CSS variables resolver, preset component
  styles, fonts, palettes and shadows. Use this skill when the user: (1) shares a
  themes.mantine.dev link (preset page https://themes.mantine.dev/slate/, editor link
  https://themes.mantine.dev/?preset=slate&primary=..., colors, typography or shadows link),
  (2) names a preset ("use the Saltwater Pass theme"), hands over the theme ZIP or theme.ts, or
  pastes a prompt copied from the site, (3) asks for a new theme or a restyle from a description
  ("brand color #6d28d9, calm and compact"), (4) wants to change the app's colors, fonts, radius,
  spacing or shadows, (5) wants a palette from a brand color, or (6) wants pages that follow a
  preset's look.
---

# Apply a Mantine 10 theme

Find the app's `MantineProvider`, theme, global styles and font loader. If Mantine is missing, report it and [set it up](https://mantine.dev/getting-started/) only on request.

## Match the requested scope

Keep the full [themes.mantine.dev](https://themes.mantine.dev/) URL including query parameters. Identify [named presets](references/presets.md) and describe [overrides](references/url-params.md) in plain language.

- **Whole theme:** `/?preset=<id>&...` and `/<id>/?...` use the same parameters. Default preset: `generic`. Follow the export steps below.
- **[Colors](references/colors.md):** `/colors-generator/` supplies a palette only. Ask before promoting an accent to primary. For a primary change, check the resolver and module for old palette names, focus rings, links and hover colors.
- **[Typography](references/url-params.md#typography-editor):** `/typography/` replaces only `fontFamily`, `fontFamilyMonospace`, `fontSmoothing`, `fontWeights`, `fontSizes`, `lineHeights` and `headings`. Omitted settings revert to Mantine defaults. Load the fonts too.
- **[Shadows](references/url-params.md#shadows):** `/shadows-generator/` replaces `theme.shadows`. Check resolver overrides of `--mantine-shadow-*` in dark mode.
- **Small changes:** Edit only the requested tokens. Use the generators for palettes, neutral ramps and shadows.

Run from the project directory. `${CLAUDE_SKILL_DIR}` is this skill's folder. Palette generation needs `@mantine/colors-generator` 10.x.

```sh
node "${CLAUDE_SKILL_DIR}/scripts/generate-palette.mjs" --url '<full link>'
node "${CLAUDE_SKILL_DIR}/scripts/generate-shadows.mjs" --url '<full link>'
```

## Get the theme files

Use the first available source:

1. The user's exported ZIP, files or **Copy prompt** output. Preserve generated values. Treat `App.tsx` as a usage example.
2. Open the editor with the same preset and query. In **Code**, read every file tab or download the ZIP: `theme.ts`, optional `theme.module.css`, `App.tsx` and optional `index.html` font tags. Keep the requested component styles.
3. Fetch `theme.ts` and the corresponding CSS from `https://raw.githubusercontent.com/mantinedev/mantine/master/apps/themes.mantine.dev/src/presets/<id>/`. Copy `../brand-hover.ts` and fix its import if used. Keep the resolver function. Load the fonts named in the source. Apply [URL overrides](references/url-params.md#theme-editor) with `mergeThemeOverrides(presetTheme, overrides)`, scaling from the preset values.

## Build from a description

Infer brand, density and fonts from the app. Ask only for missing decisions that change the result. Choose a [base preset](references/presets.md#look) or use `createTheme` for `generic`. Build a preview URL with the chosen parameters and use it to generate values.

- Pin the brand color to the base light shade and set `shade-dark` to the preset's dark shade. For `generic`: `colors=brand:%236d28d9:6.97.40.10.55.0&primary=brand&shade-dark=7`. `primaryShade` affects **all** colors. Check status colors and [palette warnings](references/colors.md#wire-it-into-the-theme). Flag unexpected shades in a supplied link without silently changing it.
- Match neutral ramps to the brand (`gray=warm&dark=warm` or `cold`). For tools try one sans family, heading weights 600–700, spacing and font sizes at 90–95%, subtle shadows. For editorial pages try serif headings, 100–115% and smaller radii.
- Keep light pages, panels, dropdowns and default buttons white. Check `surfaces.light.page`, the resolver's `--mantine-color-default` and dropdown module styles. Preserve dark surfaces.

## Integrate without losing app behavior

- Keep one provider, its other props and one `@mantine/core/styles.css` import before package and app styles. Save the module beside `theme.ts`. Configure [Mantine PostCSS](https://mantine.dev/styles/postcss-preset/) with `autoRem: true`. Keep package-specific styles only for components in use; match package versions.
- For full replacements remove stale visual overrides. Preserve referenced app colors, behavior defaults and `other` with `mergeThemeOverrides` (last wins). Merge overlapping component entries by hand: preset `classNames` and `vars`, app `defaultProps`.
- Pass `theme` and the exported `cssVariablesResolver` to the provider. If the app has a resolver too, combine each map separately:

```tsx
import type { CSSVariablesResolver } from '@mantine/core';

const resolver: CSSVariablesResolver = (theme) => {
  const app = appResolver(theme);
  const preset = cssVariablesResolver(theme);
  return {
    variables: { ...app.variables, ...preset.variables },
    light: { ...app.light, ...preset.light },
    dark: { ...app.dark, ...preset.dark },
  };
};
```

- Add exported font tags to `<head>` or use the font loader's actual family names in the theme. Remove unused imports. Identify hardcoded CSS and props that bypass the theme. Ask before replacing them with semantic tokens.
- For pages matching a preset, use its [source](https://github.com/mantinedev/mantine/tree/master/apps/themes.mantine.dev/src/presets) as a layout reference. Rebuild with public components, the user's content and licensed images with alt text and required credits. The ZIP contains no demo pages.

## Verify

Run formatting, lint, typecheck, build and tests. Compare desktop and mobile in both schemes against the supplied preset or preview. Check fonts, surfaces, borders, primary and status colors. Open a `Select` and a `Menu`. Check contrast: 4.5:1 for normal text, 3:1 for large text and relevant UI boundaries, icons and focus indicators. For new pages also complete the `mantine-ui` checker and visual review when available.

Report the link, choices, files and dependencies changed, preserved overrides, remaining hardcoded values and any unverified results.
