import { MantineTheme, useMantineStylesTransform } from '../../MantineProvider';

interface UseTransformedStylesInput {
  props: Record<string, any>;
  themeProps?: Record<string, Record<string, any>>;
  stylesCtx: Record<string, any> | undefined;
  themeName: string[];
  theme: MantineTheme;
}

export function useStylesTransform({
  props,
  themeProps,
  stylesCtx,
  themeName,
  theme,
}: UseTransformedStylesInput) {
  const stylesTransform = useMantineStylesTransform()?.();

  const getTransformedStyles = (styles: any[]) => {
    if (!stylesTransform) {
      return [];
    }

    const transformedStyles = styles.map((style) =>
      stylesTransform(style, { props, theme, ctx: stylesCtx })
    );

    return [
      ...transformedStyles,
      ...themeName.map((n) =>
        stylesTransform(theme.components[n]?.styles, {
          props: themeProps?.[n] ?? props,
          theme,
          ctx: stylesCtx,
        })
      ),
    ].filter(Boolean) as Record<string, string>[];
  };

  return {
    getTransformedStyles,
    withStylesTransform: !!stylesTransform,
  };
}
