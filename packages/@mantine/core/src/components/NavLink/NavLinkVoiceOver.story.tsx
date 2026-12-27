import { useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { MantineThemeProvider } from '../../core';
import { NavLink } from './NavLink';

export default { title: 'VoiceOver/NavLink' };

export function Nested() {
  const [current, setCurrent] = useState('start');

  return (
    <>
      <VoiceOverStart />
      <nav aria-label="Library">
        <NavLink id="books" label="Books">
          <NavLink id="guides" label="Guides" keepMounted={false}>
            <NavLink
              label="Quick start"
              description="New readers"
              href="#start"
              aria-current={current === 'start' ? 'location' : undefined}
              onClick={() => setCurrent('start')}
            />
            <NavLink
              label="Examples"
              href="#examples"
              aria-current={current === 'examples' ? 'location' : undefined}
              onClick={() => setCurrent('examples')}
            />
          </NavLink>
        </NavLink>
      </nav>
      <h2 id="start" tabIndex={-1}>
        Quick start guide
      </h2>
      <h2 id="examples" tabIndex={-1}>
        Worked examples
      </h2>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Active() {
  const [active, setActive] = useState('Overview');

  return (
    <>
      <VoiceOverStart />
      <nav aria-label="Workspace">
        <NavLink
          label="Overview"
          href="#workspace"
          active={active === 'Overview'}
          onClick={(event) => {
            event.preventDefault();
            setActive('Overview');
          }}
        />
        <NavLink label="Archive" href="#archive" disabled onClick={() => setActive('Archive')} />
        <NavLink id="access" label="Access" disabled>
          <NavLink label="Permissions" href="#permissions" />
        </NavLink>
        <NavLink
          label="Alerts"
          description="Two unread"
          href="#workspace"
          active={active === 'Alerts'}
          onClick={(event) => {
            event.preventDefault();
            setActive('Alerts');
          }}
        />
      </nav>
      <h2 id="workspace">Viewing {active}</h2>
      <h2 id="archive" tabIndex={-1}>
        Archived items
      </h2>
      <h2 id="permissions" tabIndex={-1}>
        Permission settings
      </h2>
      <input aria-label="After" readOnly />
    </>
  );
}

export function ParentLink() {
  const [opened, setOpened] = useState(true);

  return (
    <>
      <VoiceOverStart />
      <nav aria-label="Services">
        <NavLink id="catalog" label="Catalog" href="#list" opened={opened} onChange={setOpened}>
          <NavLink label="Repairs" href="#repairs" />
        </NavLink>
      </nav>
      <h2 id="list" tabIndex={-1}>
        Service list
      </h2>
      <h2 id="repairs" tabIndex={-1}>
        Repair options
      </h2>
      <input aria-label="After" readOnly />
    </>
  );
}

function InstantDisclosure({ keepMounted }: { keepMounted: boolean }) {
  return (
    <MantineThemeProvider
      theme={{ components: { Collapse: { defaultProps: { transitionDuration: 0 } } } }}
    >
      <VoiceOverStart />
      <nav aria-label="Library">
        <NavLink id="guides" label="Guides" keepMounted={keepMounted}>
          <NavLink id="examples" component="button" label="Examples" />
        </NavLink>
      </nav>
      <input aria-label="After" readOnly />
    </MantineThemeProvider>
  );
}

export function DisclosureUnmounted() {
  return <InstantDisclosure keepMounted={false} />;
}

export function DisclosureRetained() {
  return <InstantDisclosure keepMounted />;
}
