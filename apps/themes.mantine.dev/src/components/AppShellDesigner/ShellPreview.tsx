'use client';

import { useEffect, useLayoutEffect, useState } from 'react';
import {
  IconArrowUp,
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
  IconMenu2,
  IconX,
} from '@tabler/icons-react';
import {
  ActionIcon,
  AppShell,
  Button,
  type CSSVariablesResolver,
  Group,
  MantineProvider,
  Stack,
  Text,
  Title,
  useMantineColorScheme,
  useMantineTheme,
} from '@mantine/core';
import { useHeadroom, useHotkeys, useMediaQuery, useScrollSpy } from '@mantine/hooks';
import { plans } from '@/presets/tern/data';
import { TernLogo } from '@/presets/tern/TernLogo';
import { cssVariablesResolver, theme } from '@/presets/tern/theme';
import {
  type Configuration,
  getSectionStyles,
  getShellProps,
  headroomPadding,
  presets,
} from './configuration';
import { DocsNavigation, ForecastDocs } from './ForecastDocs';
import classes from './DocsPreview.module.css';

const previewTheme = { ...theme, primaryShade: 6 } as const;
const previewVariables: CSSVariablesResolver = (resolvedTheme) => {
  const variables = cssVariablesResolver(resolvedTheme);
  return {
    ...variables,
    dark: {
      ...variables.dark,
      '--mantine-color-tern-filled-hover': 'var(--mantine-color-tern-7)',
      '--mantine-primary-color-filled-hover': 'var(--mantine-color-tern-7)',
    },
  };
};

function DocsShell() {
  const { toggleColorScheme } = useMantineColorScheme();
  useHotkeys([['mod+J', toggleColorScheme]], [], true);
  const [config, setConfig] = useState(presets['API reference']);
  const [expanded, setExpanded] = useState(false);
  const { scrollProgress, pinned } = useHeadroom({
    fixedAt: config.fixedAt,
    scrollDistance: config.header.height,
  });
  const { breakpoints } = useMantineTheme();
  const navbarDesktop = useMediaQuery(`(min-width: ${breakpoints[config.navbar.breakpoint]})`);
  const asideDesktop = useMediaQuery(`(min-width: ${breakpoints[config.aside.breakpoint]})`);
  const [overrides, setOverrides] = useState<
    Partial<
      Record<'navbar' | 'aside', { device: 'desktop' | 'mobile'; initial: boolean; value: boolean }>
    >
  >({});
  const device = {
    navbar: navbarDesktop ? 'desktop' : 'mobile',
    aside: asideDesktop ? 'desktop' : 'mobile',
  } as const;
  function panelState(key: 'navbar' | 'aside') {
    const override = overrides[key];
    const base = config[key].collapsed;
    return override && override.device === device[key]
      ? { ...base, [device[key]]: override.value }
      : base;
  }
  function collapse(key: 'navbar' | 'aside', value: boolean) {
    setOverrides((current) => ({
      ...current,
      [key]: { device: device[key], initial: config[key].collapsed[device[key]], value },
    }));
  }
  const navbar = panelState('navbar');
  const aside = panelState('aside');
  const compact = !!navbarDesktop && config.rail && !expanded;
  const props = getShellProps(config, pinned, expanded);
  const headroom = config.header.enabled && config.headroom !== 'off';
  const gradual = headroom && config.headroom === 'gradual';
  const headerOffset =
    props.header && !props.header.collapsed
      ? props.header.height * (gradual ? scrollProgress : 1)
      : 0;
  const spy = useScrollSpy({ selector: '[data-doc-section]', offset: headerOffset });

  useEffect(() => {
    let revision: number | undefined;
    function receive(event: MessageEvent) {
      if (
        event.source === window.parent &&
        event.origin === window.location.origin &&
        event.data?.type === 'shell-designer:update'
      ) {
        document.documentElement.classList.add(classes.editing);
        const next: Configuration = event.data.config;
        const presetChanged = revision !== event.data.revision;
        revision = event.data.revision;
        if (presetChanged || !next.rail || !next.navbar.enabled) {
          setExpanded(false);
        }
        setOverrides((current) => {
          if (presetChanged) {
            return {};
          }
          const result = { ...current };
          for (const key of ['navbar', 'aside'] as const) {
            const override = current[key];
            if (
              override &&
              (!next[key].enabled || override.initial !== next[key].collapsed[override.device])
            ) {
              delete result[key];
            }
          }
          return result;
        });
        setConfig(next);
      }
    }
    window.addEventListener('message', receive);
    window.parent.postMessage({ type: 'shell-designer:ready' }, window.location.origin);
    return () => window.removeEventListener('message', receive);
  }, []);

  useLayoutEffect(() => {
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() =>
        document.documentElement.classList.remove(classes.editing)
      );
    });
    return () => cancelAnimationFrame(frame);
  }, [config]);

  const headerVisible = !!props.header && !props.header.collapsed && (!gradual || pinned);
  const headerNavToggle = headerVisible && config.layout === 'default';
  const navClosed = navbar[device.navbar];
  const navToggle = props.navbar && (
    <ActionIcon
      size={26}
      aria-controls="docs-navigation"
      aria-expanded={!navClosed}
      aria-label={navClosed ? 'Open navigation' : 'Close navigation'}
      onClick={() => collapse('navbar', !navClosed)}
    >
      {navClosed ? <IconMenu2 size={16} /> : <IconX size={16} />}
    </ActionIcon>
  );
  const allowClose = (key: 'navbar' | 'aside') =>
    device[key] === 'mobile' || config[key].collapsed.desktop;
  const openAside = props.aside && aside[device.aside] && (
    <Button size="compact-sm" variant="default" onClick={() => collapse('aside', false)}>
      Rate limits
    </Button>
  );

  return (
    <AppShell
      {...props}
      className={classes.shell}
      data-headroom={headroom || undefined}
      styles={getSectionStyles(config)}
      data-gradual-headroom={gradual || undefined}
      style={gradual ? { '--header-progress': scrollProgress } : undefined}
      navbar={props.navbar && { ...props.navbar, collapsed: navbar }}
      aside={props.aside && { ...props.aside, collapsed: aside }}
    >
      {props.header && (
        <AppShell.Header
          inert={gradual ? !pinned : props.header.collapsed}
          style={gradual ? { transform: `translateY(${(scrollProgress - 1) * 100}%)` } : undefined}
        >
          <Group h="100%" px="sm" justify="space-between" wrap="nowrap">
            <Group gap="xs" wrap="nowrap">
              {(headerNavToggle || navClosed) && navToggle}
              <TernLogo />
              <Text fw={700} size="xl">
                Tern
              </Text>
            </Group>
            {openAside || <Text size="sm">API reference</Text>}
          </Group>
        </AppShell.Header>
      )}
      {props.navbar && (
        <AppShell.Navbar id="docs-navigation" inert={navClosed}>
          <Stack
            className={classes.panel}
            gap="sm"
            data-rail={(navbarDesktop && config.rail) || undefined}
            data-align-header={
              (navbarDesktop &&
                config.rail &&
                config.layout === 'alt' &&
                props.header &&
                (headroom || !props.header.collapsed)) ||
              undefined
            }
            data-compact={compact || undefined}
            style={{ '--rail-width': `${config.railWidth}px` }}
          >
            <div className={classes.queueHeader}>
              {navbarDesktop && config.rail && (
                <div className={classes.toggleSlot}>
                  <ActionIcon
                    size={26}
                    aria-expanded={expanded}
                    aria-label={expanded ? 'Collapse rail' : 'Expand rail'}
                    onClick={() => setExpanded(!expanded)}
                  >
                    {expanded ? (
                      <IconLayoutSidebarLeftCollapse size={18} />
                    ) : (
                      <IconLayoutSidebarLeftExpand size={18} />
                    )}
                  </ActionIcon>
                </div>
              )}
              <Text
                className={classes.queueLabel}
                aria-hidden={compact || undefined}
                size="sm"
                fw={700}
              >
                On this page
              </Text>
              {!headerNavToggle && !navClosed && allowClose('navbar') && (
                <div className={classes.closeNav}>{navToggle}</div>
              )}
            </div>
            <DocsNavigation
              compact={compact}
              active={spy.data[spy.active]?.id}
              onNavigate={() => {
                if (allowClose('navbar')) {
                  collapse('navbar', true);
                }
              }}
            />
          </Stack>
        </AppShell.Navbar>
      )}
      <AppShell.Main pt={headroom ? headroomPadding : undefined}>
        {(!props.header || (!headroom && props.header.collapsed)) &&
          ((navClosed && navToggle) || openAside) && (
            <Group mb="sm">
              {navClosed && navToggle}
              {openAside}
            </Group>
          )}
        <ForecastDocs />
      </AppShell.Main>
      {props.aside && (
        <AppShell.Aside inert={aside[device.aside]}>
          <Stack className={classes.panel} gap="lg">
            <Group justify="space-between">
              <Title order={3}>Rate limits</Title>
              {allowClose('aside') && (
                <ActionIcon
                  size={26}
                  aria-label="Close rate limits"
                  onClick={() => collapse('aside', true)}
                >
                  <IconX size={16} />
                </ActionIcon>
              )}
            </Group>
            {plans.map((plan) => (
              <div key={plan.plan}>
                <Text fw={600}>{plan.plan}</Text>
                <Text size="sm">{plan.perMinute} requests per minute</Text>
                <Text size="sm" c="dimmed">
                  {plan.maxHours}-hour forecast
                </Text>
              </div>
            ))}
          </Stack>
        </AppShell.Aside>
      )}
      {props.footer && (
        <AppShell.Footer inert={props.footer.collapsed}>
          <Group h="100%" px="sm" gap="xs" wrap="nowrap" justify="space-between">
            <Text size="sm" truncate>
              Tern API · v2
            </Text>
            <Button
              size="compact-xs"
              variant="default"
              leftSection={<IconArrowUp size={14} />}
              onClick={() => window.scrollTo(0, 0)}
            >
              Back to top
            </Button>
          </Group>
        </AppShell.Footer>
      )}
    </AppShell>
  );
}

export function ShellPreview() {
  return (
    <MantineProvider theme={previewTheme} cssVariablesResolver={previewVariables}>
      <DocsShell />
    </MantineProvider>
  );
}
