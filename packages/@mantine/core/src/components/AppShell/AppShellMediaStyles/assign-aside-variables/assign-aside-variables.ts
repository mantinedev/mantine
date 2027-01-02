import { keys, MantineTheme, rem } from '../../../../core';
import type { AppShellProps } from '../../AppShell';
import { getBaseSize } from '../get-base-size/get-base-size';
import { getMobileMaxBreakpoint } from '../get-mobile-max-breakpoint/get-mobile-max-breakpoint';
import { getResizedValue } from '../get-resized-value/get-resized-value';
import type { CSSVariables, MediaQueryVariables } from '../get-variables/get-variables';
import { isPrimitiveSize } from '../is-primitive-size/is-primitive-size';
import { isResponsiveSize } from '../is-responsive-size/is-responsive-size';

interface AssignAsideVariablesInput {
  baseStyles: CSSVariables;
  minMediaStyles: MediaQueryVariables;
  maxMediaStyles: MediaQueryVariables;
  aside: AppShellProps['aside'] | undefined;
  theme: MantineTheme;
  mode: 'fixed' | 'static';
  resizedSize?: number;
  resizable?: boolean;
}

export function assignAsideVariables({
  baseStyles,
  minMediaStyles,
  maxMediaStyles,
  aside,
  theme,
  mode,
  resizedSize,
  resizable,
}: AssignAsideVariablesInput) {
  const asideWidth = aside?.width;
  const collapsedAsideTransform = 'translateX(var(--app-shell-aside-width))';
  const collapsedAsideTransformRtl = 'translateX(calc(var(--app-shell-aside-width) * -1))';

  if (aside?.breakpoint !== undefined && !aside?.collapsed?.mobile) {
    const breakpointValue = getMobileMaxBreakpoint(aside.breakpoint, theme.breakpoints);
    maxMediaStyles[breakpointValue] = maxMediaStyles[breakpointValue] || {};
    if (mode === 'fixed') {
      maxMediaStyles[breakpointValue]['--app-shell-aside-width'] = '100%';
      maxMediaStyles[breakpointValue]['--app-shell-aside-offset'] = '0px';
    } else {
      maxMediaStyles[breakpointValue]['--app-shell-aside-width'] = '0px';
      maxMediaStyles[breakpointValue]['--app-shell-aside-offset'] = '0px';
    }
    if (resizable) {
      maxMediaStyles[breakpointValue]['--app-shell-aside-resize-handle-display'] = 'none';
    }
  }

  if (resizedSize !== undefined) {
    const resizedValue = getResizedValue(resizedSize, 'horizontal');
    baseStyles['--app-shell-aside-width'] = resizedValue;
    baseStyles['--app-shell-aside-offset'] = resizedValue;
  } else {
    if (isPrimitiveSize(asideWidth)) {
      const baseSize = rem(getBaseSize(asideWidth));
      baseStyles['--app-shell-aside-width'] = baseSize;
      baseStyles['--app-shell-aside-offset'] = baseSize;
    }

    if (isResponsiveSize(asideWidth)) {
      if (typeof asideWidth.base !== 'undefined') {
        baseStyles['--app-shell-aside-width'] = rem(asideWidth.base);
        baseStyles['--app-shell-aside-offset'] = rem(asideWidth.base);
      }

      keys(asideWidth).forEach((key) => {
        if (key !== 'base') {
          minMediaStyles[key] = minMediaStyles[key] || {};
          minMediaStyles[key]['--app-shell-aside-width'] = rem(asideWidth![key]);
          minMediaStyles[key]['--app-shell-aside-offset'] = rem(asideWidth![key]);
        }
      });
    }
  }

  if (aside?.breakpoint !== undefined && mode === 'static') {
    minMediaStyles[aside.breakpoint] = minMediaStyles[aside.breakpoint] || {};
    minMediaStyles[aside.breakpoint]['--app-shell-aside-position'] = 'sticky';
    minMediaStyles[aside.breakpoint]['--app-shell-aside-grid-row'] = '2';
    minMediaStyles[aside.breakpoint]['--app-shell-aside-grid-column'] = '3';
    // Adjust main column end when aside is visible
    minMediaStyles[aside.breakpoint]['--app-shell-main-column-end'] = '3';
  }

  if (aside?.collapsed?.desktop) {
    const breakpointValue = aside!.breakpoint;
    minMediaStyles[breakpointValue] = minMediaStyles[breakpointValue] || {};
    minMediaStyles[breakpointValue]['--app-shell-aside-transform'] = collapsedAsideTransform;
    minMediaStyles[breakpointValue]['--app-shell-aside-transform-rtl'] = collapsedAsideTransformRtl;
    if (mode === 'fixed') {
      minMediaStyles[breakpointValue]['--app-shell-aside-offset'] = '0px !important';
    } else {
      minMediaStyles[breakpointValue]['--app-shell-aside-width'] = '0px';
      minMediaStyles[breakpointValue]['--app-shell-aside-display'] = 'none';
      minMediaStyles[breakpointValue]['--app-shell-main-column-end'] = '-1';
    }
    minMediaStyles[breakpointValue]['--app-shell-aside-scroll-locked-visibility'] = 'hidden';
    if (resizable) {
      minMediaStyles[breakpointValue]['--app-shell-aside-resize-handle-display'] = 'none';
    }
  }

  if (aside?.collapsed?.mobile) {
    const breakpointValue = getMobileMaxBreakpoint(aside.breakpoint, theme.breakpoints);
    maxMediaStyles[breakpointValue] = maxMediaStyles[breakpointValue] || {};
    if (mode === 'fixed') {
      maxMediaStyles[breakpointValue]['--app-shell-aside-width'] = '100%';
      maxMediaStyles[breakpointValue]['--app-shell-aside-offset'] = '0px';
    } else {
      maxMediaStyles[breakpointValue]['--app-shell-aside-width'] = '0px';
    }
    maxMediaStyles[breakpointValue]['--app-shell-aside-transform'] = collapsedAsideTransform;
    maxMediaStyles[breakpointValue]['--app-shell-aside-transform-rtl'] = collapsedAsideTransformRtl;
    maxMediaStyles[breakpointValue]['--app-shell-aside-scroll-locked-visibility'] = 'hidden';
    if (resizable) {
      maxMediaStyles[breakpointValue]['--app-shell-aside-resize-handle-display'] = 'none';
    }
  }
}
