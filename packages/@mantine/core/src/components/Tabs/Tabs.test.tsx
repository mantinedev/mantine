import { useState } from 'react';
import { fireEvent } from '@testing-library/react';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { DirectionProvider } from '../../core';
import { Tabs, TabsProps, TabsStylesNames } from './Tabs';
import { TabsList } from './TabsList/TabsList';
import { TabsPanel } from './TabsPanel/TabsPanel';
import { TabsTab } from './TabsTab/TabsTab';

const defaultProps: TabsProps = {
  children: (
    <>
      <Tabs.List aria-label="test-tabs">
        <Tabs.Tab value="tab-1">tab-1</Tabs.Tab>
        <Tabs.Tab value="tab-2">tab-2</Tabs.Tab>
        <Tabs.Tab value="tab-3">tab-3</Tabs.Tab>
      </Tabs.List>

      <Tabs.Panel value="tab-1">tab-1 panel</Tabs.Panel>
      <Tabs.Panel value="tab-2">tab-2 panel</Tabs.Panel>
      <Tabs.Panel value="tab-3">tab-3 panel</Tabs.Panel>
    </>
  ),
};

const TAB_VALUES = ['tab-1', 'tab-2', 'tab-3'] as const;
type TabValue = (typeof TAB_VALUES)[number];

const expectActiveTab = (value: TabValue | null) => {
  const hidden = ['tab-1', 'tab-2', 'tab-3'].filter((panel) => panel !== value);
  hidden.forEach((panel) => {
    expect(screen.queryByText(`${panel} panel`)).toHaveStyle({ display: 'none' });
  });

  if (value) {
    expect(screen.getByText(`${value} panel`)).not.toHaveStyle({ display: 'none' });
  }
};

const getTab = (value: TabValue) => {
  const index = TAB_VALUES.indexOf(value);
  const tabs = screen.getAllByRole('tab');
  return tabs[index];
};

const clickTab = (value: TabValue) => userEvent.click(getTab(value));

function renderDisabledLink() {
  const onClick = jest.fn();
  const onChange = jest.fn();
  render(
    <Tabs defaultValue="overview" onChange={onChange}>
      <Tabs.List>
        <Tabs.Tab value="overview">Overview</Tabs.Tab>
        <Tabs.Tab value="reports">Reports</Tabs.Tab>
        <Tabs.Tab
          value="restricted"
          disabled
          onClick={onClick}
          renderRoot={(props) => <a href="#restricted" {...props} />}
        >
          Restricted
        </Tabs.Tab>
      </Tabs.List>
    </Tabs>
  );

  return { onClick, onChange };
}

describe('@mantine/core/Tabs', () => {
  tests.axe([<Tabs {...defaultProps} defaultValue="tab-1" key="1" />]);
  tests.itSupportsSystemProps<TabsProps, TabsStylesNames>({
    component: Tabs,
    props: defaultProps,
    varsResolver: true,
    displayName: '@mantine/core/Tabs',
    children: true,
    stylesApiSelectors: ['root', 'tab', 'list', 'panel'],
  });

  it('supports controlled state', async () => {
    const spy = jest.fn();
    render(<Tabs {...defaultProps} value="tab-1" onChange={spy} />);
    expectActiveTab('tab-1');

    await clickTab('tab-2');
    expectActiveTab('tab-1');

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith('tab-2');
  });

  it('supports uncontrolled state', async () => {
    const spy = jest.fn();
    render(<Tabs {...defaultProps} defaultValue="tab-1" onChange={spy} />);
    expectActiveTab('tab-1');

    await clickTab('tab-2');
    expectActiveTab('tab-2');

    expect(spy).toHaveBeenCalledWith('tab-2');
  });

  it('handles arrow events correctly (default)', async () => {
    render(<Tabs {...defaultProps} defaultValue="tab-1" />);

    await userEvent.type(getTab('tab-1'), '{arrowright}');
    expectActiveTab('tab-2');

    await userEvent.type(getTab('tab-2'), '{arrowright}');
    expectActiveTab('tab-3');

    await userEvent.type(getTab('tab-3'), '{arrowright}');
    expectActiveTab('tab-1');

    await userEvent.type(getTab('tab-1'), '{arrowleft}');
    expectActiveTab('tab-3');

    await userEvent.type(getTab('tab-2'), '{arrowleft}');
    expectActiveTab('tab-1');
  });

  it('handles arrows events correctly (loop = false)', async () => {
    render(<Tabs {...defaultProps} defaultValue="tab-3" loop={false} />);

    await userEvent.type(getTab('tab-3'), '{arrowright}');
    expectActiveTab('tab-3');

    await clickTab('tab-1');
    await userEvent.type(getTab('tab-1'), '{arrowleft}');
    expectActiveTab('tab-1');
  });

  it('handles arrow events correctly (RTL direction)', async () => {
    render(
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <Tabs {...defaultProps} defaultValue="tab-2" loop={false} />
      </DirectionProvider>
    );

    await userEvent.type(getTab('tab-2'), '{arrowright}');
    expectActiveTab('tab-1');

    await userEvent.type(getTab('tab-1'), '{arrowleft}');
    expectActiveTab('tab-2');
  });

  it('handles arrow events correctly (vertical orientation, loop = true)', async () => {
    render(<Tabs {...defaultProps} defaultValue="tab-2" orientation="vertical" />);

    await userEvent.type(getTab('tab-2'), '{arrowup}');
    expectActiveTab('tab-1');

    await userEvent.type(getTab('tab-1'), '{arrowup}');
    expectActiveTab('tab-3');

    await userEvent.type(getTab('tab-3'), '{arrowdown}');
    expectActiveTab('tab-1');

    await userEvent.type(getTab('tab-1'), '{arrowdown}');
    expectActiveTab('tab-2');
  });

  it('handles arrow events correctly (vertical orientation, loop = false)', async () => {
    render(<Tabs {...defaultProps} defaultValue="tab-2" orientation="vertical" loop={false} />);

    await userEvent.type(getTab('tab-1'), '{arrowup}');
    expectActiveTab('tab-1');

    await userEvent.type(getTab('tab-1'), '{arrowdown}');
    expectActiveTab('tab-2');

    await userEvent.type(getTab('tab-3'), '{arrowdown}');
    expectActiveTab('tab-3');

    await userEvent.type(getTab('tab-3'), '{arrowup}');
    expectActiveTab('tab-2');
  });

  it('does not activate the current tab when an arrow cannot move past a boundary', async () => {
    const onChange = jest.fn();
    render(
      <Tabs
        {...defaultProps}
        defaultValue="tab-1"
        orientation="vertical"
        loop={false}
        allowTabDeactivation
        onChange={onChange}
      />
    );

    await userEvent.tab();
    await userEvent.keyboard('{ArrowUp}');
    expect(getTab('tab-1')).toHaveFocus();
    expectActiveTab('tab-1');
    expect(onChange).not.toHaveBeenCalled();

    await userEvent.keyboard('{End}{ArrowDown}');
    expect(getTab('tab-3')).toHaveFocus();
    expectActiveTab('tab-3');
    expect(onChange).toHaveBeenCalledTimes(1);
    await userEvent.keyboard('[Space]');
    expectActiveTab(null);
    await userEvent.tab({ shift: true });
    expect(getTab('tab-2')).toHaveFocus();
  });

  it('handles arrow events correctly (activateTabWithKeyboard = false)', async () => {
    render(<Tabs {...defaultProps} defaultValue="tab-2" activateTabWithKeyboard={false} />);

    await userEvent.type(getTab('tab-2'), '{arrowright}');
    expectActiveTab('tab-2');

    await userEvent.type(getTab('tab-2'), '{arrowleft}');
    expectActiveTab('tab-2');
  });

  it.each(['Home', 'End'])('exits manual tabs in one step after %s', async (key) => {
    const onChange = jest.fn();
    const reverse = key === 'End';
    render(
      <>
        <button type="button">Before</button>
        <Tabs
          {...defaultProps}
          defaultValue="tab-2"
          activateTabWithKeyboard={false}
          onChange={onChange}
        />
      </>
    );

    await userEvent.tab();
    await userEvent.tab();
    expect(getTab('tab-2')).toHaveFocus();
    await userEvent.keyboard(`{${key}}`);
    expect(getTab(reverse ? 'tab-3' : 'tab-1')).toHaveFocus();
    expectActiveTab('tab-2');

    await userEvent.tab({ shift: reverse });
    expect(reverse ? screen.getByText('Before') : screen.getByRole('tabpanel')).toHaveFocus();
    await userEvent.tab({ shift: !reverse });
    expect(getTab('tab-2')).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('keeps explicit tabIndex and restores the latest controlled selection on re-entry', async () => {
    const tabs = (value: string) => (
      <Tabs value={value} activateTabWithKeyboard={false}>
        <Tabs.List>
          <Tabs.Tab value="notes" tabIndex={-1}>
            Notes
          </Tabs.Tab>
          <Tabs.Tab value="reports">Reports</Tabs.Tab>
          <Tabs.Tab value="tasks">Tasks</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="tasks">
          <Tabs defaultValue="tasks" activateTabWithKeyboard={false}>
            <Tabs.List>
              <Tabs.Tab value="tasks">Current tasks</Tabs.Tab>
              <Tabs.Tab value="notes">Task notes</Tabs.Tab>
            </Tabs.List>
          </Tabs>
        </Tabs.Panel>
      </Tabs>
    );
    const { rerender } = render(tabs('reports'));
    await userEvent.tab();
    await userEvent.keyboard('{ArrowLeft}');
    rerender(tabs('tasks'));

    const notes = screen.getByRole('tab', { name: 'Notes' });
    expect(notes).toHaveFocus();
    expect(notes).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('tab', { name: 'Current tasks' })).toHaveAttribute('tabindex', '0');
    await userEvent.tab();
    expect(screen.getByRole('tabpanel')).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(screen.getByRole('tab', { name: 'Tasks', selected: true })).toHaveFocus();
  });

  it('handles arrow events correctly (disabled tab)', async () => {
    render(
      <Tabs defaultValue="tab-1">
        <Tabs.List aria-label="test-tabs">
          <Tabs.Tab value="tab-1">tab-1</Tabs.Tab>
          <Tabs.Tab value="tab-2" disabled>
            tab-2
          </Tabs.Tab>
          <Tabs.Tab value="tab-3">tab-3</Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="tab-1">tab-1 panel</Tabs.Panel>
        <Tabs.Panel value="tab-2">tab-2 panel</Tabs.Panel>
        <Tabs.Panel value="tab-3">tab-3 panel</Tabs.Panel>
      </Tabs>
    );

    await userEvent.type(getTab('tab-1'), '{arrowright}');
    expectActiveTab('tab-3');

    await userEvent.type(getTab('tab-3'), '{arrowleft}');
    expectActiveTab('tab-1');
  });

  it('prevents direct activation and navigation on a disabled tab link', () => {
    const { onClick, onChange } = renderDisabledLink();
    const link = screen.getByRole('tab', { name: 'Restricted' });
    expect(fireEvent.click(link, { detail: 0 })).toBe(false);
    expect(onClick).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('tab', { selected: true })).toHaveTextContent('Overview');
  });

  it('activates manual tab links and buttons once on Space and respects cancellation', async () => {
    const onChange = jest.fn();
    const onClick = jest.fn((event: React.MouseEvent) => event.preventDefault());
    const onKeyDown = jest.fn().mockImplementationOnce((event: React.KeyboardEvent) => {
      event.preventDefault();
    });
    render(
      <Tabs defaultValue="overview" activateTabWithKeyboard={false} onChange={onChange}>
        <Tabs.List>
          <Tabs.Tab value="overview">Overview</Tabs.Tab>
          <Tabs.Tab
            value="reports"
            renderRoot={(props) => <a href="#reports" {...props} />}
            onClick={onClick}
            onKeyDown={onKeyDown}
          >
            Reports
          </Tabs.Tab>
        </Tabs.List>
      </Tabs>
    );

    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}[Space]');
    const link = screen.getByRole('tab', { name: 'Reports' });
    expect(link).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();

    await userEvent.keyboard('[Space]');
    expect(link).toHaveAttribute('aria-selected', 'true');
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('reports');
    await userEvent.keyboard('{ArrowLeft}[Space]');
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenLastCalledWith('overview');
  });

  it('skips disabled tab links on End and when wrapping with arrows', async () => {
    const { onChange } = renderDisabledLink();

    await userEvent.tab();
    await userEvent.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Reports', selected: true })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Overview', selected: true })).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Reports', selected: true })).toHaveFocus();
    expect(onChange).not.toHaveBeenCalledWith('restricted');
  });

  it('handles Home and End keys correctly', async () => {
    render(<Tabs {...defaultProps} defaultValue="tab-1" />);

    await userEvent.type(getTab('tab-1'), '{end}');
    expect(getTab('tab-3')).toHaveFocus();
    expectActiveTab('tab-3');

    await userEvent.type(getTab('tab-3'), '{home}');
    expect(getTab('tab-1')).toHaveFocus();
    expectActiveTab('tab-1');
  });

  it('does not deactivate a selected tab with repeated Home or End keys', async () => {
    render(<Tabs {...defaultProps} defaultValue="tab-1" allowTabDeactivation />);

    await userEvent.type(getTab('tab-1'), '{home}');
    expectActiveTab('tab-1');

    await userEvent.type(getTab('tab-1'), '{end}{end}');
    expectActiveTab('tab-3');

    await userEvent.type(getTab('tab-3'), '{home}{home}');
    expectActiveTab('tab-1');
  });

  it('does not display any tab if value in null', async () => {
    render(<Tabs {...defaultProps} value={null} />);
    expectActiveTab(null);
  });

  it('does not display any tab if defaultValue in null', async () => {
    render(<Tabs {...defaultProps} defaultValue={null} />);
    expectActiveTab(null);

    await clickTab('tab-1');
    expectActiveTab('tab-1');
  });

  it('allows to deactivate tab when allowTabDeactivation is true', async () => {
    render(<Tabs {...defaultProps} defaultValue="tab-1" allowTabDeactivation />);
    expectActiveTab('tab-1');
    await clickTab('tab-1');
    expectActiveTab(null);
  });

  it('handles tab key correctly (with selected tab)', async () => {
    render(<Tabs {...defaultProps} defaultValue="tab-2" />);
    expect(document.body).toHaveFocus();

    await userEvent.tab();
    expect(getTab('tab-2')).toHaveFocus();

    await userEvent.tab();
    expect(screen.getByRole('tabpanel')).toHaveFocus();

    await userEvent.tab();
    expect(document.body).toHaveFocus();
  });

  it.each(['removed', 'disabled'])('keeps an entry when the selection is %s', async (change) => {
    const onChange = jest.fn();
    const tabs = (updated: boolean) => (
      <>
        <button type="button">Before</button>
        <Tabs value="notes" onChange={onChange}>
          <Tabs.List>
            <Tabs.Tab value="archive" tabIndex={-1}>
              Archive
            </Tabs.Tab>
            {(!updated || change === 'disabled') && (
              <Tabs.Tab value="notes" disabled={updated}>
                Notes
              </Tabs.Tab>
            )}
            <Tabs.Tab value="tasks">Tasks</Tabs.Tab>
            <Tabs.Tab value="files">Files</Tabs.Tab>
          </Tabs.List>
        </Tabs>
        <button type="button">After</button>
      </>
    );
    const { rerender } = render(tabs(false));
    await userEvent.tab();
    rerender(tabs(true));
    expect(screen.getByText('Before')).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('tab', { name: 'Tasks', selected: false })).toHaveFocus();
    expect(screen.queryAllByRole('tab', { selected: true })).toHaveLength(
      change === 'disabled' ? 1 : 0
    );

    await userEvent.tab();
    expect(screen.getByText('After')).toHaveFocus();
    rerender(tabs(false));
    await userEvent.tab({ shift: true });
    expect(screen.getByRole('tab', { name: 'Notes', selected: true })).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('handles tab key correctly (without selected tab)', async () => {
    render(<Tabs {...defaultProps} />);
    expect(document.body).toHaveFocus();

    await userEvent.tab();
    expect(getTab('tab-1')).toHaveFocus();

    await userEvent.tab();
    expect(getTab('tab-2')).toHaveFocus();

    await userEvent.tab();
    expect(getTab('tab-3')).toHaveFocus();

    await userEvent.tab();
    expect(document.body).toHaveFocus();
  });

  it('unmounts Tab.Panel content if keepMounted is set to false', () => {
    const { container } = render(
      <Tabs {...defaultProps} keepMounted={false} defaultValue="tab-1" />
    );
    expect(container.querySelectorAll('.mantine-Tabs-panel')[1].textContent).toBe('');
  });

  it('keeps inactive panels in the DOM hidden with display: none when keepMountedMode="display-none"', () => {
    render(<Tabs {...defaultProps} keepMountedMode="display-none" defaultValue="tab-1" />);
    expect(screen.getByText('tab-2 panel')).toBeInTheDocument();
    expectActiveTab('tab-1');
  });

  it('keeps Tabs.Panel content mounted when panel keepMounted overrides parent keepMounted={false}', async () => {
    render(
      <Tabs keepMounted={false} defaultValue="tab-1">
        <Tabs.List aria-label="test-tabs">
          <Tabs.Tab value="tab-1">tab-1</Tabs.Tab>
          <Tabs.Tab value="tab-2">tab-2</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="tab-1">tab-1 panel</Tabs.Panel>
        <Tabs.Panel value="tab-2" keepMounted>
          tab-2 panel
        </Tabs.Panel>
      </Tabs>
    );

    expect(screen.getByText('tab-2 panel')).toHaveStyle({ display: 'none' });

    await userEvent.click(screen.getAllByRole('tab')[1]);
    expect(screen.queryByText('tab-1 panel')).not.toBeInTheDocument();
    expect(screen.getByText('tab-2 panel')).not.toHaveStyle({ display: 'none' });
  });

  it('makes panels focusable by default and allows overriding tabIndex', () => {
    const { rerender } = render(
      <Tabs defaultValue="tab-1">
        <Tabs.Panel value="tab-1">tab-1 panel</Tabs.Panel>
      </Tabs>
    );
    expect(screen.getByRole('tabpanel')).toHaveAttribute('tabindex', '0');

    rerender(
      <Tabs defaultValue="tab-1">
        <Tabs.Panel value="tab-1" tabIndex={-1}>
          tab-1 panel
        </Tabs.Panel>
      </Tabs>
    );
    expect(screen.getByRole('tabpanel')).toHaveAttribute('tabindex', '-1');
  });

  it('exposes TabsList, TabsTab and TabsPanel component with as static properties', () => {
    expect(Tabs.Tab).toBe(TabsTab);
    expect(Tabs.List).toBe(TabsList);
    expect(Tabs.Panel).toBe(TabsPanel);
  });

  it('names the correct panel for spaced values and literal escape sequences', async () => {
    render(
      <Tabs id="trip" defaultValue="Travel plans">
        <Tabs.List>
          <Tabs.Tab value="Travel plans">Plans</Tabs.Tab>
          <Tabs.Tab value="Travel%20plans">Encoded</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="Travel plans">Trip details</Tabs.Panel>
        <Tabs.Panel value="Travel%20plans">Other details</Tabs.Panel>
      </Tabs>
    );

    await userEvent.tab();
    expect(screen.getByRole('tabpanel', { name: 'Plans' })).toHaveTextContent('Trip details');
    await userEvent.keyboard('{ArrowRight}');
    const panel = screen.getByRole('tabpanel', { name: 'Encoded' });
    expect(panel).toHaveTextContent('Other details');
    expect(screen.getByRole('tab', { selected: true })).toHaveAttribute('aria-controls', panel.id);
  });

  it('sets aria-controls to the matching panel id on the initial render', () => {
    render(<Tabs {...defaultProps} defaultValue="tab-1" />);

    const activeTab = getTab('tab-1');
    const panel = screen.getByText('tab-1 panel');

    expect(panel.id).toBeTruthy();
    expect(activeTab).toHaveAttribute('aria-controls', panel.id);
  });

  it('keeps aria-controls in sync for every tab with a panel', () => {
    render(<Tabs {...defaultProps} defaultValue="tab-1" />);

    TAB_VALUES.forEach((value) => {
      const tab = getTab(value);
      const panel = screen.getByText(`${value} panel`);
      expect(tab).toHaveAttribute('aria-controls', panel.id);
    });
  });

  it('updates aria-controls when a panel mounts after the tab (panel registration triggers a re-render)', async () => {
    function DynamicPanel() {
      const [mounted, setMounted] = useState(false);
      return (
        <Tabs defaultValue="a">
          <Tabs.List>
            <Tabs.Tab value="a">a</Tabs.Tab>
          </Tabs.List>
          {mounted && <Tabs.Panel value="a">a panel</Tabs.Panel>}
          <button type="button" onClick={() => setMounted(true)}>
            add panel
          </button>
        </Tabs>
      );
    }

    render(<DynamicPanel />);

    const tab = screen.getByRole('tab', { name: 'a' });
    expect(tab).not.toHaveAttribute('aria-controls');

    await userEvent.click(screen.getByText('add panel'));

    const panel = screen.getByText('a panel');
    expect(tab).toHaveAttribute('aria-controls', panel.id);
  });

  it('does not set aria-controls when a tab has no associated panel', () => {
    render(
      <Tabs defaultValue="a">
        <Tabs.List>
          <Tabs.Tab value="a">a</Tabs.Tab>
          <Tabs.Tab value="b">b</Tabs.Tab>
        </Tabs.List>
      </Tabs>
    );

    expect(screen.getByRole('tab', { name: 'a' })).not.toHaveAttribute('aria-controls');
    expect(screen.getByRole('tab', { name: 'b' })).not.toHaveAttribute('aria-controls');
  });
});
