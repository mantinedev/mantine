import { useCallback, useMemo } from 'react';
import { createParser, parseAsBoolean, parseAsStringLiteral, throttle, useQueryStates } from 'nuqs';
import { barLimits, type Configuration, panelLimits, presets } from './configuration';

const defaults = presets['API reference'];
const breakpoint = parseAsStringLiteral(['xs', 'sm', 'md', 'lg', 'xl'] as const);

function pixels(min: number, max: number, initial: number) {
  return createParser({
    parse(value) {
      const n = Number(value);
      return /^\d+$/.test(value) && n >= min && n <= max ? n : null;
    },
    serialize: String,
  }).withDefault(initial);
}

const parsers = {
  layout: parseAsStringLiteral(['default', 'alt'] as const).withDefault(defaults.layout),
  padding: pixels(0, 64, defaults.main.padding),
  headroom: parseAsStringLiteral(['off', 'snap', 'gradual'] as const).withDefault(
    defaults.headroom
  ),
  fixedAt: pixels(0, 600, defaults.fixedAt),
  rail: parseAsBoolean.withDefault(defaults.rail),
  railWidth: pixels(56, 128, defaults.railWidth),
  header: parseAsBoolean.withDefault(defaults.header.enabled),
  headerHeight: pixels(barLimits.min, barLimits.max, defaults.header.height),
  headerCollapsed: parseAsBoolean.withDefault(defaults.header.collapsed),
  footer: parseAsBoolean.withDefault(defaults.footer.enabled),
  footerHeight: pixels(barLimits.min, barLimits.max, defaults.footer.height),
  footerCollapsed: parseAsBoolean.withDefault(defaults.footer.collapsed),
  navbar: parseAsBoolean.withDefault(defaults.navbar.enabled),
  navWidth: pixels(panelLimits.min, panelLimits.max, defaults.navbar.width),
  navBreakpoint: breakpoint.withDefault('sm'),
  navMobile: parseAsBoolean.withDefault(defaults.navbar.collapsed.mobile),
  navDesktop: parseAsBoolean.withDefault(defaults.navbar.collapsed.desktop),
  aside: parseAsBoolean.withDefault(defaults.aside.enabled),
  asideWidth: pixels(panelLimits.min, panelLimits.max, defaults.aside.width),
  asideBreakpoint: breakpoint.withDefault('md'),
  asideMobile: parseAsBoolean.withDefault(defaults.aside.collapsed.mobile),
  asideDesktop: parseAsBoolean.withDefault(defaults.aside.collapsed.desktop),
};

export function useLayoutParams() {
  const [params, update] = useQueryStates(parsers, {
    history: 'replace',
    limitUrlUpdates: throttle(200),
  });
  const config = useMemo<Configuration>(
    () => ({
      layout: params.layout,
      main: { padding: params.padding },
      headroom: params.headroom,
      fixedAt: params.fixedAt,
      rail: params.rail,
      railWidth: params.railWidth,
      header: {
        enabled: params.header,
        height: params.headerHeight,
        collapsed: params.headerCollapsed,
      },
      footer: {
        enabled: params.footer,
        height: params.footerHeight,
        collapsed: params.footerCollapsed,
      },
      navbar: {
        enabled: params.navbar,
        width: params.rail ? Math.max(params.railWidth + 1, params.navWidth) : params.navWidth,
        breakpoint: params.navBreakpoint,
        collapsed: { mobile: params.navMobile, desktop: params.navDesktop },
      },
      aside: {
        enabled: params.aside,
        width: params.asideWidth,
        breakpoint: params.asideBreakpoint,
        collapsed: { mobile: params.asideMobile, desktop: params.asideDesktop },
      },
    }),
    [params]
  );
  const setConfig = useCallback(
    (c: Configuration) =>
      update({
        layout: c.layout,
        padding: c.main.padding,
        headroom: c.headroom,
        fixedAt: c.fixedAt,
        rail: c.rail,
        railWidth: c.railWidth,
        header: c.header.enabled,
        headerHeight: c.header.height,
        headerCollapsed: c.header.collapsed,
        footer: c.footer.enabled,
        footerHeight: c.footer.height,
        footerCollapsed: c.footer.collapsed,
        navbar: c.navbar.enabled,
        navWidth: c.navbar.width,
        navBreakpoint: c.navbar.breakpoint,
        navMobile: c.navbar.collapsed.mobile,
        navDesktop: c.navbar.collapsed.desktop,
        aside: c.aside.enabled,
        asideWidth: c.aside.width,
        asideBreakpoint: c.aside.breakpoint,
        asideMobile: c.aside.collapsed.mobile,
        asideDesktop: c.aside.collapsed.desktop,
      }),
    [update]
  );
  return { config, setConfig };
}
