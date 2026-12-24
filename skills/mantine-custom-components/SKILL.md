---
name: mantine-custom-components
description: >
  Build custom components that integrate with Mantine's theming, Styles API, and core features.
  Use this skill when: (1) creating a new component using factory(), polymorphicFactory(), or
  genericFactory(), (2) adding Styles API support (classNames, styles, vars, unstyled), (3)
  implementing CSS variables via createVarsResolver, (4) building compound components with
  sub-components and shared context, (5) registering a component with MantineProvider via
  Component.extend(), or (6) any task involving Factory, useProps, useStyles, BoxProps,
  StylesApiProps, or ElementProps in @mantine/core.
---

# Create a Mantine 10 component

## Choose a factory

- Default: `factory` with `Factory`. Start with the [CSS variables template](references/patterns.md#component-with-css-variables) or [minimal component](references/patterns.md#minimal-component-no-styles-api). For an occasional alternate root use `renderRoot` and spread the supplied props.
- Typed `component` prop: [polymorphicFactory](references/patterns.md#polymorphic-component) with `PolymorphicFactory`, `defaultComponent` and `defaultRef`. Use only when needed; polymorphism costs editor performance.
- Props depend on a type parameter: [genericFactory](references/patterns.md#generic-component) with `Factory` and `signature`.
- Related parts: [compound component](references/patterns.md#compound-component-with-context) for shared context and selectors, [shared configuration](references/patterns.md#components-that-share-theme-configuration) for independent components with a common base.
- Existing component: [forward the inner Styles API](references/patterns.md#wrapping-a-mantine-component) when wrapping Mantine. For inline styles or `forwardRef`, follow the [conversion steps](references/patterns.md#converting-an-existing-component).

## Keep the theme and DOM in sync

```tsx
import {
  Box, createVarsResolver, factory, getRadius, useProps, useStyles,
  type BoxProps, type ElementProps, type Factory, type MantineRadius, type StylesApiProps,
} from '@mantine/core';
import classes from './Panel.module.css';

export interface PanelProps extends BoxProps, StylesApiProps<PanelFactory>, ElementProps<'div'> {
  radius?: MantineRadius;
}

export type PanelFactory = Factory<{
  props: PanelProps;
  ref: HTMLDivElement;
  stylesNames: 'root';
  vars: { root: '--panel-radius' };
  variant: 'filled' | 'outline';
}>;

const varsResolver = createVarsResolver<PanelFactory>((_, { radius }) => ({
  root: { '--panel-radius': radius === undefined ? undefined : getRadius(radius) },
}));

export const Panel = factory<PanelFactory>((input) => {
  const props = useProps('Panel', {}, input);
  const { className, classNames, style, styles, vars, attributes, unstyled, radius, ...others } = props;
  const getStyles = useStyles<PanelFactory>({
    name: 'Panel', props, classes, varsResolver,
    className, classNames, style, styles, vars, attributes, unstyled,
  });

  return <Box {...getStyles('root')} {...others} />;
});

Panel.displayName = 'Panel';
Panel.classes = classes;
Panel.varsResolver = varsResolver;
```

```css
.root {
  border-radius: var(--panel-radius, var(--mantine-radius-default));
  &[data-variant='outline'] { border: 1px solid var(--mantine-color-border); }
}
```

- Match `useProps`, `useStyles`, `displayName` and the theme key. Consume custom props before spreading `others`; React 19 passes `ref` through those props. Call `getStyles` for each declared selector.
- Pass `variant` and `size` to `Box` for data attributes. `StylesApiProps` already types `variant`. For a CSS class like `root--outline` also pass `{ variant }` to `getStyles`. Resolve size tokens with `getSize(size, 'panel-padding')` and matching `--panel-padding-sm` etc.
- Use `getThemeColor` for one color, `theme.variantColorResolver` for [variant colors](references/api.md#custom-variant-colors). Its `border` is the entire shorthand. Keep CSS defaults for unset variables.

## Verify the public contract

Set a default with `Panel.extend()` in `theme.components.Panel`, then override it on one instance. Check the ref, native attributes and each selector. `unstyled` removes module classes but keeps static classes and variables. `withProps` does not make required props optional. Register subcomponents without dots (`MyCardSection`). See [theme integration](references/patterns.md#theme-integration) and [API](references/api.md) for factory fields, `mod`, focus and style callbacks.

Check light filled colors, focus and disabled states in both schemes. Default palette shades use `oklch()`; use `alpha`, `darken` or `lighten` instead of parsing hex.

For missing details use Mantine MCP `search_docs`, `get_item_doc` and `get_api`, or [the docs index](https://mantine.dev/llms.txt).
