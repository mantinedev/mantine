---
name: mantine-theming
description: >
  Apply a Mantine theme preset from themes.mantine.dev to an application: theme object, CSS
  variables resolver, preset component styles, fonts and color palettes. Use this skill when:
  (1) the user shares a themes.mantine.dev link, a preset page (https://themes.mantine.dev/slate/)
  or a theme editor link with their tweaks (https://themes.mantine.dev/?preset=slate&primary=...),
  (2) names a preset ("use the Saltwater Pass theme") or hands over the theme ZIP or theme.ts
  exported from the editor, (3) wants to change the app's colors, fonts, radius, spacing or
  shadows starting from a preset, (4) wants a Mantine palette from a brand color or a colors
  generator link, or (5) wants pages that follow a preset's look.
---

# Mantine Theming Skill

Written for Mantine 10.x. A theme from themes.mantine.dev is a `createTheme` object, an optional
`cssVariablesResolver`, an optional `theme.module.css` with component styles, and font tags. This
skill gets those files from the user's link and wires them into the app.

9.x: exported themes do not apply as is. They use `surfaces`, `disabledOpacity` and
`overlayStack` in the theme and the `--mantine-color-surface-*`, `--mantine-color-border*`,
`--mantine-color-text-muted` and `--mantine-color-hover` variables, which are new in 10.x. Tell
the user and offer to upgrade every `@mantine/*` package to 10.x first; do not strip the 10.x
parts silently.

## 1. Read the link

- `https://themes.mantine.dev/?preset=<id>&...` is the theme editor. Without `preset`, the
  preset is `generic` (the default Mantine theme).
- `https://themes.mantine.dev/<id>/?...` is the preset page. It accepts the same query parameters
  as the editor, so `/<id>/?primary=teal` and `/?preset=<id>&primary=teal` are the same theme.
- `/colors-generator/?...` is a single palette, not a preset: follow
  [Color workflow](references/colors.md). `/typography/` is a tool page, not a preset.
- Keep the full URL. Every tweak the user made is in the query string, nothing is stored on a
  server. List the tweaks for the user in plain words ("custom primary color brand #176d75,
  Inter body font, radius at 150%"), using [URL parameters](references/url-params.md).
- A preset named in words ("the podcast one", "Clay & Wheel"): find its id in
  [Presets](references/presets.md).

## 2. Get the exported files

Use the first source that is available:

1. **Files from the user.** A `<id>-theme.zip` from **Download zip**, or `theme.ts` pasted from
   the editor. These are exact.
2. **A browser tool** (Playwright, Chrome DevTools). Open
   `https://themes.mantine.dev/?preset=<id>&<the user's query>` and switch to the **Code** tab.
   It shows up to four files: `theme.ts`; `theme.module.css` (presets with component styles,
   while **Include preset component styles** is on, the default); `App.tsx`; `index.html` (font
   tags, only when the theme sets fonts). Read every file tab, or use **Download zip**. Do not
   change anything in the editor: the code reflects the URL.
3. **No browser, and the link has no tweaks** (only the preset id). Fetch the preset source:
   `https://raw.githubusercontent.com/mantinedev/mantine/master/apps/themes.mantine.dev/src/presets/<id>/theme.ts`
   and `theme.module.css` next to it. It exports `theme` and `cssVariablesResolver` like the
   editor does, with three differences: the resolver is a function that reads the theme (keep
   it); some presets import `shouldUseBrandHover` from `../brand-hover` (fetch
   `.../src/presets/brand-hover.ts`, save it next to `theme.ts` and fix the import); there is no
   `index.html`, so load the fonts named in `fontFamily`, `fontFamilyMonospace` and
   `headings.fontFamily` yourself.
4. **No browser, and the link has tweaks.** Ask the user to open the link, switch to **Code**,
   click **Download zip** and give you the path. The editor generates palettes, neutral ramps,
   scales and shadows in the browser; rebuilding them by hand drifts from what the user saw.
   Only when the user cannot do that, start from source (3) and apply the tweaks by hand with
   [URL parameters](references/url-params.md), and say which ones are approximate.

`App.tsx` in the export is a usage sample, not a file to copy over the app's own root.

## 3. Apply the theme to the app

- **Version.** Check `@mantine/core` in `package.json`: the export needs 10.x (see the 9.x note).
- **Files.** Save `theme.ts` (and `theme.module.css`) where the project keeps its theme, next to
  the component that renders `MantineProvider` if there is no such place. Keep the
  `./theme.module.css` import path valid.
- **One provider.** Pass `theme` and, when exported, `cssVariablesResolver` to the existing
  `MantineProvider`. Do not add a second provider. `@mantine/core/styles.css` stays imported
  once, before the app's own styles.
- **Existing theme.** The preset decides the look: colors, fonts, sizes, radius, shadows,
  surfaces, component styles. From the old theme keep only what the app relies on: extra colors
  referenced in code (`color="success"`), component `defaultProps` that change behavior, `other`.
  Merge them on top with `mergeThemeOverrides(theme, { colors: { success: successColor } })`
  from `@mantine/core` (later arguments win) and tell the user what was kept and what was
  replaced.
  When the old and new theme both set `components.<Name>`, merge by hand: the preset's
  `classNames` and `vars` plus the app's `defaultProps`.
- **Existing resolver.** `MantineProvider` takes one `cssVariablesResolver`. Combine them, the
  preset last so its values win and the app keeps only the variables the preset does not set:

  ```tsx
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
- **Other packages.** Some presets style components from other packages in `theme.ts` (for
  example `@mantine/dates` or `@mantine/code-highlight`). If the app uses those components,
  install the package (same version as `@mantine/core`) and import its `styles.css` after the
  core styles. If it does not, remove those `components` entries and their imports.
- **PostCSS.** `theme.module.css` uses `postcss-preset-mantine` (`@mixin hover`, `@mixin dark`,
  `light-dark()`). Set it up if the project does not have it
  (https://mantine.dev/styles/postcss-preset/). Presets are written with `autoRem: true`; without
  it `px` values in the CSS module do not follow `theme.scale`.
- **Fonts.** Put the tags from `index.html` into the document `<head>` and keep the font stacks
  in `theme.ts` as they are. With a font loader that renames families (`next/font/google` in
  Next.js), load the same families and weights and replace the family name in the theme with the
  loader's value (`inter.style.fontFamily`, or `var(--font-inter)` with the `variable` option on
  the root element); the literal `'Inter'` from the export does not match the loaded font.
- **Hardcoded colors in the app.** The preset changes page, card, input and border colors through
  semantic variables. App CSS and props that hardcode them do not follow the theme: hex values,
  fixed shades for surfaces (`var(--mantine-color-gray-0)`, `var(--mantine-color-dark-7)`,
  `white`), `color="blue"` on elements that should use the primary color. Replace them where the
  intent is a role (`--mantine-color-body`, `--mantine-color-surface-panel`,
  `--mantine-color-border`, `--mantine-color-text`, `--mantine-color-dimmed`, primary color) and
  list the rest for the user. Token list: https://mantine.dev/theming/colors/.

## 4. Change colors and other values

- **Prefer changing the link.** Add or edit query parameters on the user's link (see
  [URL parameters](references/url-params.md)), for example
  `&colors=brand:%23176d75&primary=brand` for a custom primary color, then export as in step 2,
  or give the new link to the user to check and export. The editor recomputes everything that
  depends on the change.
- **Editing the exported `theme.ts` by hand.** The exported `cssVariablesResolver` is a snapshot
  computed for the colors at export time. Presets set variables named after their primary color
  (`--mantine-color-<name>-filled-hover`) and map roles to its shades (`--mantine-color-error`,
  focus ring, anchors). After changing `primaryColor` or a palette, search `theme.ts` and
  `theme.module.css` for the old color name and update each match, or re-export from a link.
- **New palettes** from a brand color or a colors generator link: follow
  [Color workflow](references/colors.md).

## 5. Pages in the preset's style

The ZIP contains the theme only, not the preset page. When the user also wants layouts like the
preset (hero, cards, navigation, timetable):

- Read the page source on GitHub, the `.tsx` and `.module.css` files in
  `https://github.com/mantinedev/mantine/tree/master/apps/themes.mantine.dev/src/presets/<id>`
  (the **on GitHub** link in the Code tab).
- Rebuild the sections with the user's content and public Mantine components. Do not import
  preset components, and do not copy the demo copy, data or routes.
- Preset photos are not licensed for reuse by default (some are CC BY-SA with credits in the page
  footer). Use the user's own images or properly licensed ones, with alt text and attribution.

## 6. Verify

- Run the project's formatter, linter, typecheck, build and tests.
- Render the app in light and dark color schemes (the theme sets both) at desktop and mobile
  widths. Compare with the preset page at the same URL and scheme (`mod+J` toggles the scheme on
  preset pages): page background, cards, inputs, buttons, headings, borders.
- Check contrast: body text and muted text on every surface, labels on filled primary buttons,
  focus rings, icons and control borders (4.5:1 for text, 3:1 for large text and UI parts).
- Report: the link used and the tweaks it contained, files added and changed, what was kept from
  the old theme, packages installed, hardcoded colors left for the user, and anything not
  verified (for example, no browser to compare with the preset page).
