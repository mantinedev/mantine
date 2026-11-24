import type { AppShellProps } from '@mantine/core';

export const sections = ['header', 'navbar', 'main', 'aside', 'footer'] as const;
export type Section = (typeof sections)[number];
export const labels = {
  header: 'Header',
  navbar: 'Navbar',
  main: 'Main',
  aside: 'Aside',
  footer: 'Footer',
} as const;

interface Bar {
  enabled: boolean;
  height: number;
  collapsed: boolean;
}

interface Panel {
  enabled: boolean;
  width: number;
  breakpoint: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  collapsed: { mobile: boolean; desktop: boolean };
}

export interface Configuration {
  layout: 'default' | 'alt';
  main: { padding: number };
  headroom: 'off' | 'gradual' | 'snap';
  fixedAt: number;
  rail: boolean;
  railWidth: number;
  header: Bar;
  footer: Bar;
  navbar: Panel;
  aside: Panel;
}

export const barLimits = { min: 24, max: 160 };
export const panelLimits = { min: 64, max: 400 };

export function getPanelMinWidth(config: Configuration, rail: boolean) {
  return rail ? Math.max(panelLimits.min, config.railWidth + 1) : panelLimits.min;
}

const full: Configuration = {
  layout: 'default',
  main: { padding: 24 },
  headroom: 'off',
  fixedAt: 120,
  rail: false,
  railWidth: 80,
  header: { enabled: true, height: 64, collapsed: false },
  footer: { enabled: true, height: 48, collapsed: false },
  navbar: {
    enabled: true,
    width: 220,
    breakpoint: 'sm',
    collapsed: { mobile: true, desktop: false },
  },
  aside: {
    enabled: true,
    width: 264,
    breakpoint: 'md',
    collapsed: { mobile: true, desktop: false },
  },
};

const noNavbar = { ...full.navbar, enabled: false };
const noAside = { ...full.aside, enabled: false };
const noHeader = { ...full.header, enabled: false };
const noFooter = { ...full.footer, enabled: false };

export const presets: Record<string, Configuration> = {
  'API reference': full,
  'Reading view': {
    ...full,
    headroom: 'gradual',
    navbar: noNavbar,
    footer: noFooter,
    aside: noAside,
  },
  'Compact rail': {
    ...full,
    layout: 'alt',
    rail: true,
    aside: { ...full.aside, collapsed: { mobile: true, desktop: true } },
  },
  'Top and bottom': { ...full, navbar: noNavbar, aside: noAside },
  'Left sidebar': { ...full, aside: noAside, footer: noFooter },
  'Right inspector': { ...full, navbar: noNavbar, footer: noFooter },
  'Twin sidebars': { ...full, header: noHeader, footer: noFooter },
  'Full-height nav': { ...full, layout: 'alt', aside: noAside },
  'Focus canvas': { ...full, header: noHeader, navbar: noNavbar, aside: noAside, footer: noFooter },
  'Status bar': { ...full, header: noHeader, navbar: noNavbar, aside: noAside },
};

function enabledProps<T extends { enabled: boolean }>({ enabled, ...props }: T) {
  return enabled ? props : undefined;
}

export function getShellProps(config: Configuration, pinned = true, expanded = false) {
  return {
    layout: config.layout,
    padding: config.main.padding,
    header: enabledProps({
      ...config.header,
      collapsed:
        config.headroom === 'off' ? config.header.collapsed : config.headroom === 'snap' && !pinned,
    }),
    navbar: enabledProps({
      ...config.navbar,
      width: config.rail && !expanded ? config.railWidth : config.navbar.width,
    }),
    aside: enabledProps(config.aside),
    footer: enabledProps(config.footer),
  } satisfies AppShellProps;
}

function formatProp(value: number | string | boolean | object): string {
  if (typeof value === 'object') {
    return `{ ${Object.entries(value)
      .map(([key, entry]) => `${key}: ${formatProp(entry)}`)
      .join(', ')} }`;
  }

  return typeof value === 'string' ? `'${value}'` : String(value);
}

export function getSectionStyles(config: Configuration) {
  const gradual = config.header.enabled && config.headroom === 'gradual';
  return {
    ...(gradual && {
      header: { transitionProperty: 'margin-inline-start, margin-inline-end' },
      aside: { transitionProperty: 'transform' },
    }),
    ...((gradual || (config.navbar.enabled && config.rail)) && {
      navbar: {
        transitionProperty: gradual ? 'transform, width' : 'transform, top, height, width',
      },
    }),
  };
}

export function getLayoutCode(config: Configuration) {
  const headroom = config.header.enabled && config.headroom !== 'off';
  const gradual = headroom && config.headroom === 'gradual';
  const rail = config.navbar.enabled && config.rail;
  const panels = (['navbar', 'aside'] as const).filter((key) => config[key].enabled);
  const headerNavToggle =
    config.navbar.enabled &&
    config.header.enabled &&
    !config.header.collapsed &&
    !headroom &&
    config.layout === 'default';
  const mainPanels = panels.filter((key) => key !== 'navbar' || !headerNavToggle);
  const panelName = { navbar: 'navigation', aside: 'details' };
  const panelState = panels.map(
    (
      key
    ) => `  const [${key}Collapsed, set${labels[key]}Collapsed] = useState(${formatProp(config[key].collapsed)});
  const ${key}Desktop = useMediaQuery(\`(min-width: \${breakpoints.${config[key].breakpoint}})\`);
  const ${key}Mode = ${key}Desktop ? 'desktop' : 'mobile';
  const toggle${labels[key]} = () => set${labels[key]}Collapsed((state) => ({ ...state, [${key}Mode]: !state[${key}Mode] }));`
  );
  const styles = getSectionStyles(config);
  const props = Object.entries(getShellProps(config))
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => {
      if (key === 'header' && headroom && !gradual) {
        return `      header={{ height: ${config.header.height}, collapsed: !pinned }}`;
      }
      if (key === 'navbar' || key === 'aside') {
        const width =
          key === 'navbar' && rail
            ? `expanded ? ${config.navbar.width} : ${config.railWidth}`
            : config[key].width;
        return `      ${key}={{ width: ${width}, breakpoint: '${config[key].breakpoint}', collapsed: ${key}Collapsed }}`;
      }
      return `      ${key}=${typeof value === 'string' ? `"${value}"` : `{${formatProp(value!)}}`}`;
    })
    .join('\n');
  const children = sections
    .filter((key) => key === 'main' || config[key].enabled)
    .map((key) => {
      const pt = key === 'main' && headroom ? ` pt="${headroomPadding}"` : '';
      if (key === 'navbar' || key === 'aside') {
        const content =
          key === 'navbar' && rail
            ? `<Button visibleFrom="${config.navbar.breakpoint}" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Collapse' : 'Expand'}
        </Button>
        <NavLink variant="filled" noWrap label="Overview" aria-label="Overview" leftSection={<IconBook size={20} />}
          styles={{ body: { opacity: navbarDesktop && !expanded ? 0 : 1, transition: 'opacity var(--app-shell-transition-duration) ease' } }} />`
            : labels[key];
        const closeButton =
          key === 'navbar' && headerNavToggle
            ? ''
            : `\n        <Button onClick={toggle${labels[key]}}>Close ${panelName[key]}</Button>`;
        return `      <AppShell.${labels[key]} inert={${key}Collapsed[${key}Mode]}>${closeButton}
        ${content}
      </AppShell.${labels[key]}>`;
      }
      if (key === 'header' && headerNavToggle) {
        return `      <AppShell.Header>
        <Button aria-expanded={!navbarCollapsed[navbarMode]} onClick={toggleNavbar}>
          {navbarCollapsed[navbarMode] ? 'Open navigation' : 'Close navigation'}
        </Button>
      </AppShell.Header>`;
      }
      if (key === 'main' && mainPanels.length) {
        return `      <AppShell.Main${pt}>\n${mainPanels.map((panel) => `        {${panel}Collapsed[${panel}Mode] && <Button onClick={toggle${labels[panel]}}>Open ${panelName[panel]}</Button>}`).join('\n')}
        {children}
      </AppShell.Main>`;
      }
      const style =
        key === 'header' && gradual
          ? ` style={{ transform: \`translateY(\${(scrollProgress - 1) * 100}%)\` }}`
          : '';
      return `      <AppShell.${labels[key]}${pt}${style}>${key === 'main' ? '{children}' : labels[key]}</AppShell.${labels[key]}>`;
    })
    .join('\n');

  const hooks = [headroom && 'useHeadroom', panels.length > 0 && 'useMediaQuery']
    .filter(Boolean)
    .join(', ');
  return `'use client';

import { ${panels.length ? 'useState, ' : ''}type ReactNode } from 'react';${rail ? "\nimport { IconBook } from '@tabler/icons-react';" : ''}
import { AppShell${panels.length ? ', Button' : ''}${rail ? ', NavLink' : ''}${panels.length ? ', useMantineTheme' : ''} } from '@mantine/core';${hooks ? `\nimport { ${hooks} } from '@mantine/hooks';` : ''}

export function Layout({ children }: { children: ReactNode }) {${rail ? '\n  const [expanded, setExpanded] = useState(false);' : ''}${panels.length ? `\n  const { breakpoints } = useMantineTheme();\n${panelState.join('\n')}\n` : ''}${headroom ? `\n  const { ${gradual ? 'scrollProgress' : 'pinned'} } = useHeadroom({ fixedAt: ${config.fixedAt}, scrollDistance: ${config.header.height} });\n` : ''}
  return (
    <AppShell
${props}${gradual ? `\n      style={{ '--app-shell-header-offset': \`calc(var(--app-shell-header-height) * \${scrollProgress})\` }}` : ''}${Object.keys(styles).length ? `\n      styles={${formatProp(styles)}}` : ''}
    >
${children}
    </AppShell>
  );
}`;
}

export const headroomPadding = 'calc(var(--app-shell-header-height) + var(--app-shell-padding))';
