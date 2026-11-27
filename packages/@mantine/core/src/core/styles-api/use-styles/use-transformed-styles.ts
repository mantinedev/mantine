import { MantineTheme, useMantineStylesTransform } from '../../MantineProvider';

interface UseTransformedStylesInput {
  props: Record<string, any>;
  componentStylesProps: Record<string, any>;
  themeProps?: Record<string, Record<string, any>>;
  stylesCtx: Record<string, any> | undefined;
  themeName: string[];
  theme: MantineTheme;
}

export function useStylesTransform({
  props,
  componentStylesProps,
  themeProps,
  stylesCtx,
  themeName,
  theme,
}: UseTransformedStylesInput) {
  const stylesTransform = useMantineStylesTransform()?.();

  const getTransformedStyles = (optionStyles: any, componentStyles: any) => {
    if (!stylesTransform) {
      return [];
    }

    return [
      stylesTransform(optionStyles, { props, theme, ctx: stylesCtx }),
      stylesTransform(componentStyles, { props: componentStylesProps, theme, ctx: stylesCtx }),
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
