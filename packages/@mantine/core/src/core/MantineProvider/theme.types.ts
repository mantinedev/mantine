import { PartialDeep } from 'type-fest';
import type { VariantColorsResolver } from './color-functions';

export interface MantineTheme {
  /** Controls focus ring styles. Supports the following options:
   *  - `auto` – focus ring is displayed only when the user navigates with keyboard (default value)
   *  - `always` – focus ring is displayed when the user navigates with keyboard and mouse
   *  - `never` – focus ring is always hidden (not recommended)
   */
  focusRing: 'auto' | 'always' | 'never';

  /** Rem units scale, change if you customize font-size of `html` element
   *  default value is `1` (for `100%`/`16px` font-size on `html`)
   */
  scale: number;

  /** Determines whether `font-smoothing` property should be set on the body, `true` by default */
  fontSmoothing: boolean;

  /** White color */
  white: string;

  /** Black color */
  black: string;

  /** Object of colors, key is color name, value is an array of at least 10 strings (colors) */
  colors: MantineThemeColors;

  /** Per-scheme overrides for surface color tokens @default {} */
  surfaces: MantineThemeSurfaces;

  /** Index of theme.colors[color].
   *  Primary shade is used in all components to determine which color from theme.colors[color] should be used.
   *  Can be either a number (0–9) or an object to specify different color shades for light and dark color schemes.
   *  Default value `{ light: 6, dark: 7 }`
   *
   *  For example,
   *  { primaryShade: 6 } // shade 6 is used both for dark and light color schemes
   *  { primaryShade: { light: 6, dark: 7 } } // different shades for dark and light color schemes
   * */
  primaryShade: MantineColorShade | MantinePrimaryShade;

  /** Key of `theme.colors`, hex/rgb/hsl values are not supported.
   *  Determines which color will be used in all components by default.
   *  Default value – `blue`.
   * */
  primaryColor: string;

  /** Function to resolve colors based on variant.
   *  Can be used to deeply customize how colors are applied to `Button`, `ActionIcon`, `ThemeIcon`
   *  and other components that use colors from theme.
   * */
  variantColorResolver: VariantColorsResolver;

  /** Determines whether text color must be changed based on the given `color` prop in filled variant
   *  For example, if you pass `color="blue.1"` to Button component, text color will be changed to `var(--mantine-color-black)`
   *  Default value – `true`
   * */
  autoContrast: boolean;

  /** Determines which luminance value is used to determine if text color should be light or dark.
   *  Used only if `theme.autoContrast` is set to `true`.
   *  Default value is `0.2`
   * */
  luminanceThreshold: number;

  /** Font-family used in all components, system fonts by default */
  fontFamily: string;

  /** Monospace font-family, used in code and other similar components, system fonts by default  */
  fontFamilyMonospace: string;

  /** Controls various styles of h1-h6 elements, used in Typography and Title components */
  headings: {
    fontFamily: string;
    fontWeight: string;
    textWrap: 'wrap' | 'nowrap' | 'balance' | 'pretty' | 'stable';
    sizes: {
      h1: HeadingStyle;
      h2: HeadingStyle;
      h3: HeadingStyle;
      h4: HeadingStyle;
      h5: HeadingStyle;
      h6: HeadingStyle;
    };
  };

  /** Object of values that are used to set `border-radius` in all components that support it */
  radius: MantineRadiusValues;

  /** Key of `theme.radius` or any valid CSS value. Default `border-radius` used by most components */
  defaultRadius: MantineRadius;

  /** Object of values that are used to set various CSS properties that control spacing between elements */
  spacing: MantineSpacingValues;

  /** Object of values that are used to control `font-size` property in all components */
  fontSizes: MantineFontSizesValues;

  /** Object of values that are used to control `line-height` property in `Text` component */
  lineHeights: MantineLineHeightValues;

  /** Object of values that are used to control `font-weight` property in components */
  fontWeights: MantineFontWeightsValues;

  /** Object of values that are used to control breakpoints in all components,
   *  values are expected to be defined in em
   * */
  breakpoints: MantineBreakpointsValues;

  /** Object of values that are used to add `box-shadow` styles to components that support `shadow` prop */
  shadows: MantineShadowsValues;

  /** Determines whether user OS settings to reduce motion should be respected, `false` by default */
  respectReducedMotion: boolean;

  /** Determines whether all `Modal` and `Drawer` components should be rendered in the shared `Modal.Stack` and `Drawer.Stack`
   *  without wrapping them manually, `false` by default. Accepts an object to configure the shared stacks.
   */
  overlayStack: boolean | MantineThemeOverlayStack;

  /** Determines which cursor type will be used for interactive elements
   * - `default` – cursor that is used by native HTML elements, for example, `input[type="checkbox"]` has `cursor: default` styles
   * - `pointer` – sets `cursor: pointer` on interactive elements that do not have these styles by default
   */
  cursorType: 'default' | 'pointer';

  /** Opacity of disabled elements in all components, `0.5` by default.
   *  Emitted as `--mantine-disabled-opacity` CSS variable.
   */
  disabledOpacity: number;

  /** Default gradient configuration for components that support `variant="gradient"` */
  defaultGradient: MantineGradient;

  /** Class added to the elements that have active styles, for example, `Button` and `ActionIcon` */
  activeClassName: string;

  /** Class added to the elements that have focus styles, for example, `Button` or `ActionIcon`.
   *  Overrides `theme.focusRing` property.
   */
  focusClassName: string;

  /** Allows adding `classNames`, `styles` and `defaultProps` to any component */
  components: MantineThemeComponents;

  /** Any other properties that you want to access with the theme objects */
  other: MantineThemeOther;
}

export type MantineColorScheme = 'light' | 'dark' | 'auto';

export interface MantineThemeOverlayStack {
  /** Maximum number of stacked items that remain visible behind the top one, others are hidden @default 5 */
  maxDepth?: number;

  /** If set, stacked items are offset and scaled to reveal the items behind the top one @default true */
  withStackTransform?: boolean;
}

export type MantineThemeOverride = PartialDeep<MantineTheme>;

export type MantineStylesRecord = Record<string, React.CSSProperties>;

export interface MantineThemeComponent {
  classNames?: any;
  styles?: any;
  vars?: any;
  defaultProps?: any;
}

export type MantineThemeComponents = Record<string, MantineThemeComponent>;

export interface HeadingStyle {
  fontSize: string;
  fontWeight?: string;
  lineHeight: string;
}

export type MantineSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type DefaultMantineSize = MantineSize;
export interface MantineThemeSizesOverride {}

export type MantineBreakpoint =
  | (MantineThemeSizesOverride extends {
      breakpoints: Record<infer CustomBreakpoints, string>;
    }
      ? CustomBreakpoints
      : MantineSize)
  | (string & {});
export type MantineBreakpointsValues = Record<MantineBreakpoint, string>;

export type MantineFontSize =
  | (MantineThemeSizesOverride extends {
      fontSizes: Record<infer CustomFontSizes, string>;
    }
      ? CustomFontSizes
      : MantineSize)
  | (string & {});
export type MantineFontSizesValues = Record<MantineFontSize, string>;

type _MantineRadius =
  | (MantineThemeSizesOverride extends {
      radius: Record<infer CustomRadius, string>;
    }
      ? CustomRadius
      : MantineSize)
  | (string & {});
export type MantineRadius = _MantineRadius | number;
export type MantineRadiusValues = Record<_MantineRadius, string>;

type _MantineSpacing =
  | (MantineThemeSizesOverride extends {
      spacing: Record<infer CustomSpacing, string>;
    }
      ? CustomSpacing
      : MantineSize)
  | (string & {});
export type MantineSpacing = _MantineSpacing | number;
export type MantineSpacingValues = Record<MantineSpacing, string>;

export type MantineShadow =
  | (MantineThemeSizesOverride extends {
      shadows: Record<infer CustomShadow, string>;
    }
      ? CustomShadow
      : MantineSize)
  | (string & {});
export type MantineShadowsValues = Record<MantineShadow, string>;

export type MantineLineHeight =
  | (MantineThemeSizesOverride extends {
      lineHeights: Record<infer CustomLineHeight, string>;
    }
      ? CustomLineHeight
      : MantineSize)
  | (string & {});
export type MantineLineHeightValues = Record<MantineLineHeight, string>;

export type MantineFontWeight =
  | (MantineThemeSizesOverride extends {
      fontWeights: Record<infer CustomFontWeight, string>;
    }
      ? CustomFontWeight
      : 'regular' | 'medium' | 'bold')
  | (string & {});
export type MantineFontWeightsValues = Record<MantineFontWeight, string>;

export interface MantineThemeOther {
  [key: string]: any;
}

export interface MantineThemeSurfaceValues {
  /** Background of the app/page and floating dropdowns (Popover, Menu, Select, HoverCard), `--mantine-color-surface-page` */
  page?: string;

  /** Background of raised containers (cards, notifications) and default buttons via `--mantine-color-default`, `--mantine-color-surface-panel`. More components will migrate to this token incrementally. */
  panel?: string;

  /** Background of the second raised step used by nested surfaces, `--mantine-color-surface-panel-2` */
  panel2?: string;

  /** Background of wells that hold a raised child (SegmentedControl root, Tabs `contained` list, ScrollArea scrollbars), `--mantine-color-surface-sunken` */
  sunken?: string;

  /** Background of code and inset content surfaces (Code, Kbd, CodeHighlight, Typography `pre`), `--mantine-color-surface-muted` */
  muted?: string;

  /** Background of inputs and other editable fields (Input, Checkbox, Radio, Dropzone, RichTextEditor), `--mantine-color-surface-input`. Same as the page in dark mode, so fields are sunken on every Surface level. */
  input?: string;
}

export interface MantineThemeSurfaces {
  light?: MantineThemeSurfaceValues;
  dark?: MantineThemeSurfaceValues;
}

export interface MantineGradient {
  from: string;
  to: string;
  deg?: number;
}

export type MantineColorsTuple = readonly [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  ...string[],
];

export type MantineColorShade = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface MantinePrimaryShade {
  light: MantineColorShade;
  dark: MantineColorShade;
}

export type DefaultMantineColor =
  | 'neutral'
  | 'dark'
  | 'gray'
  | 'red'
  | 'pink'
  | 'grape'
  | 'violet'
  | 'indigo'
  | 'blue'
  | 'cyan'
  | 'green'
  | 'lime'
  | 'yellow'
  | 'orange'
  | 'teal'
  | (string & {});

export interface MantineThemeColorsOverride {}

export type MantineThemeColors = MantineThemeColorsOverride extends {
  colors: Record<infer CustomColors, MantineColorsTuple>;
}
  ? Record<CustomColors, MantineColorsTuple>
  : Record<DefaultMantineColor, MantineColorsTuple>;

export type MantineColor = keyof MantineThemeColors;
