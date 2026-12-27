import { useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { AppShell, AppShellResizeSizes, useAppShellResize } from './index';

export default { title: 'VoiceOver/AppShell' };

export function Resize() {
  const [committed, setCommitted] = useState<AppShellResizeSizes>({});
  const controller = useAppShellResize({
    initialSizes: { navbar: 200 },
    header: { min: 40, max: 120 },
    navbar: { min: 140, max: 260, label: 'Resize projects' },
    aside: { min: 120, max: 240 },
    footer: { min: 40, max: 120 },
    onResizeEnd: setCommitted,
  });

  return (
    <>
      <VoiceOverStart />
      <AppShell
        resize={controller}
        header={{ height: 60 }}
        navbar={{ width: 180, breakpoint: 1 }}
        aside={{ width: 180, breakpoint: 1 }}
        footer={{ height: 60 }}
        transitionDuration={0}
        data-committed={JSON.stringify(committed)}
        data-sizes={JSON.stringify(controller.sizes)}
      >
        <AppShell.Header aria-label="Tools">Project tools</AppShell.Header>
        <AppShell.Navbar aria-label="Projects" id="projects">
          <AppShell.Section>Recent work</AppShell.Section>
        </AppShell.Navbar>
        <AppShell.Aside aria-label="Details">Project details</AppShell.Aside>
        <AppShell.Footer aria-label="Resources">Project resources</AppShell.Footer>
        <AppShell.Main aria-label="Document">
          <button type="button" onClick={controller.resetAll}>
            Restore sizes
          </button>
        </AppShell.Main>
      </AppShell>
      <input aria-label="After" readOnly />
    </>
  );
}

function Panels({ mode, mobile = false }: { mode: 'fixed' | 'static'; mobile?: boolean }) {
  const [opened, setOpened] = useState(true);
  const controller = useAppShellResize({ header: {}, navbar: {}, aside: {}, footer: {} });
  const sidebar = {
    width: 180,
    breakpoint: mobile ? 10000 : 1,
    collapsed: mobile ? { mobile: !opened } : { desktop: !opened },
  };

  return (
    <>
      <VoiceOverStart />
      <button
        type="button"
        aria-expanded={opened}
        aria-controls="tools projects details resources"
        onClick={() => setOpened(!opened)}
      >
        Workspace panels
      </button>
      <AppShell
        mode={mode}
        resize={controller}
        header={{ height: 60, collapsed: !opened }}
        navbar={sidebar}
        aside={sidebar}
        footer={{ height: 60, collapsed: !opened }}
        transitionDuration={0}
      >
        <AppShell.Navbar id="projects" aria-label="Projects">
          <AppShell.Section>
            <a href="#draft">Project index</a>
          </AppShell.Section>
        </AppShell.Navbar>
        <AppShell.Header id="tools" aria-label="Tools">
          <input aria-label="Search projects" />
        </AppShell.Header>
        <AppShell.Aside id="details" aria-label="Details">
          <input aria-label="Project tags" />
        </AppShell.Aside>
        <AppShell.Footer id="resources" aria-label="Resources">
          <a href="#draft">Writing guide</a>
        </AppShell.Footer>
        <AppShell.Main aria-label="Document">
          <input id="draft" aria-label="Draft" />
        </AppShell.Main>
      </AppShell>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Fixed() {
  return <Panels mode="fixed" />;
}

export function Static() {
  return <Panels mode="static" />;
}

export function Mobile() {
  return <Panels mode="fixed" mobile />;
}

export function Threshold() {
  const [collapsed, setCollapsed] = useState(false);
  const controller = useAppShellResize({
    navbar: { min: 150, max: 300, collapseThreshold: 120 },
    onCollapseChange: (_, value) => setCollapsed(value),
  });

  return (
    <>
      <VoiceOverStart />
      <button
        type="button"
        aria-controls="projects"
        aria-expanded={!collapsed}
        onClick={() => setCollapsed(!collapsed)}
      >
        Project navigation
      </button>
      <AppShell
        navbar={{ width: 160, breakpoint: 1, collapsed: { desktop: collapsed } }}
        transitionDuration={0}
        resize={controller}
        data-width={controller.navbar.size}
      >
        <AppShell.Navbar id="projects" aria-label="Projects">
          <a href="#draft">Project index</a>
        </AppShell.Navbar>
        <AppShell.Main aria-label="Document">
          <input id="draft" aria-label="Draft" />
        </AppShell.Main>
      </AppShell>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Disabled() {
  return (
    <>
      <VoiceOverStart />
      <AppShell
        disabled
        header={{ height: 60 }}
        navbar={{ width: 180, breakpoint: 1 }}
        aside={{ width: 180, breakpoint: 1 }}
        footer={{ height: 60 }}
      >
        <AppShell.Header>
          <input aria-label="Search projects" />
        </AppShell.Header>
        <AppShell.Navbar>
          <a href="#draft">Project index</a>
        </AppShell.Navbar>
        <AppShell.Aside>
          <input aria-label="Project tags" />
        </AppShell.Aside>
        <AppShell.Footer>
          <a href="#draft">Writing guide</a>
        </AppShell.Footer>
        <AppShell.Main aria-label="Document">
          <input id="draft" aria-label="Draft" />
        </AppShell.Main>
      </AppShell>
      <input aria-label="After" readOnly />
    </>
  );
}
