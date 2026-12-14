import { CSSProperties, useRef } from 'react';
import type { MantineStyleProp } from '../../Box';
import { FactoryPayload } from '../../factory';
import {
  useMantineClassNamesPrefix,
  useMantineIsHeadless,
  useMantineTheme,
  useMantineWithStaticClasses,
} from '../../MantineProvider';
import { shallowEqual } from '../../utils/shallow-equal/shallow-equal';
import { PartialVarsResolver, VarsResolver } from '../create-vars-resolver/create-vars-resolver';
import {
  Attributes,
  ClassNames,
  ClassNamesArray,
  GetStylesApiOptions,
  Styles,
} from '../styles-api.types';
import { getClassName } from './get-class-name/get-class-name';
import { resolveClassNames } from './get-class-name/resolve-class-names/resolve-class-names';
import { getStyle } from './get-style/get-style';
import { resolveStyle } from './get-style/resolve-style/resolve-style';
import { resolveStyles } from './get-style/resolve-styles/resolve-styles';
import { mergeVars } from './get-style/resolve-vars/merge-vars';
import { useStylesTransform } from './use-transformed-styles';

export interface UseStylesInput<Payload extends FactoryPayload> {
  name: string | (string | undefined)[];
  classes: Payload['stylesNames'] extends string ? Record<string, string> : never;
  props: Payload['props'];
  themeProps?: Record<string, Record<string, any>>;
  stylesCtx?: Payload['ctx'];
  className?: string | undefined;
  style?: MantineStyleProp;
  rootSelector?: Payload['stylesNames'];
  unstyled?: boolean;
  classNames?: ClassNames<Payload> | ClassNamesArray<Payload>;
  styles?: Styles<Payload>;
  vars?: PartialVarsResolver<Payload>;
  varsResolver?: VarsResolver<Payload>;
  attributes?: Attributes<Payload>;
  stable?: boolean;
}

export type GetStylesApi<Payload extends FactoryPayload> = (
  selector: NonNullable<Payload['stylesNames']>,
  options?: GetStylesApiOptions
) => {
  className: string;
  style: CSSProperties;
};

export function useStyles<Payload extends FactoryPayload>(input: UseStylesInput<Payload>) {
  return useStylesWithThemeProps<Payload>(input);
}

export function useStylesWithThemeProps<
  Payload extends FactoryPayload,
  Parent extends FactoryPayload = Payload,
>({
  name,
  classes,
  props,
  themeProps,
  inherited,
  stylesCtx,
  className,
  style,
  rootSelector = 'root' as NonNullable<Payload['stylesNames']>,
  unstyled,
  classNames,
  styles,
  vars,
  varsResolver,
  attributes,
  stable,
}: UseStylesInput<Payload> & {
  inherited?: Pick<UseStylesInput<Parent>, 'props' | 'classNames' | 'styles' | 'vars'>;
}): GetStylesApi<Payload> {
  const theme = useMantineTheme();
  const classNamesPrefix = useMantineClassNamesPrefix();
  const withStaticClasses = useMantineWithStaticClasses();
  const headless = useMantineIsHeadless();
  const themeName = (Array.isArray(name) ? name : [name]).filter((n) => n) as string[];
  const componentStyles = inherited?.styles ?? styles;
  const componentStylesProps = inherited?.styles ? inherited.props : props;
  const { withStylesTransform, getTransformedStyles } = useStylesTransform({
    props,
    componentStylesProps,
    themeProps,
    stylesCtx,
    themeName,
    theme,
  });

  const resolvedClassNames = resolveClassNames({
    theme,
    classNames: inherited?.classNames ?? classNames,
    props: inherited?.classNames ? inherited.props : props,
    stylesCtx,
  });
  const resolvedThemeClassNames = themeName.map((n) =>
    resolveClassNames({
      theme,
      classNames: theme.components[n]?.classNames,
      props: themeProps?.[n] ?? props,
      stylesCtx,
    })
  );

  const resolvedComponentStyles = withStylesTransform
    ? {}
    : resolveStyles({ theme, styles: componentStyles, props: componentStylesProps, stylesCtx });

  const resolvedThemeStyles: Record<string, any> = {};

  if (!withStylesTransform) {
    for (const n of themeName) {
      const resolved = resolveStyles({
        theme,
        styles: theme.components[n]?.styles,
        props: themeProps?.[n] ?? props,
        stylesCtx,
      });

      for (const key of Object.keys(resolved)) {
        resolvedThemeStyles[key] = { ...resolvedThemeStyles[key], ...resolved[key] };
      }
    }
  }

  const resolvedVars = mergeVars([
    headless ? {} : varsResolver?.(theme, props, stylesCtx),
    ...themeName.map((n) =>
      theme.components?.[n]?.vars?.(theme, themeProps?.[n] ?? props, stylesCtx)
    ),
    inherited?.vars
      ? inherited.vars(theme, inherited.props, stylesCtx)
      : vars?.(theme, props, stylesCtx),
  ]);

  const resolvedRootStyle = resolveStyle({ style, theme });

  const getStyles: GetStylesApi<Payload> = (selector, options) => ({
    ...attributes?.[selector],

    className: getClassName({
      theme,
      options,
      themeName,
      selector,
      classNamesPrefix,
      resolvedClassNames,
      resolvedThemeClassNames,
      classes,
      unstyled,
      className,
      rootSelector,
      props,
      stylesCtx,
      withStaticClasses,
      headless,
      transformedStyles: getTransformedStyles(options?.styles, componentStyles),
    }),

    style: getStyle({
      theme,
      selector,
      options,
      props,
      stylesCtx,
      rootSelector,
      withStylesTransform,
      resolvedStyles: resolvedComponentStyles,
      resolvedThemeStyles,
      resolvedVars,
      resolvedRootStyle,
    }),
  });

  return useStableGetStyles(getStyles, !!stable, [
    theme,
    classNamesPrefix,
    withStaticClasses,
    headless,
    withStylesTransform ? props : null,
    withStylesTransform ? themeProps : null,
    withStylesTransform ? inherited?.props : null,
    withStylesTransform ? inherited?.styles : null,
    classes,
    unstyled,
    className,
    rootSelector,
    attributes,
    stylesCtx,
    resolvedClassNames,
    resolvedThemeClassNames,
    resolvedComponentStyles,
    resolvedThemeStyles,
    resolvedVars,
    resolvedRootStyle,
  ]);
}

function useStableGetStyles<Payload extends FactoryPayload>(
  getStyles: GetStylesApi<Payload>,
  stable: boolean,
  deps: unknown[]
): GetStylesApi<Payload> {
  const cache = useRef<{ deps: unknown[]; getStyles: GetStylesApi<Payload> }>(null);

  if (!stable) {
    return getStyles;
  }

  if (!cache.current || !shallowEqual(cache.current.deps, deps, 3)) {
    cache.current = { deps, getStyles };
  }

  return cache.current.getStyles;
}
