import { useState } from 'react';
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

  it('handles arrow events correctly (activateTabWithKeyboard = false)', async () => {
    render(<Tabs {...defaultProps} defaultValue="tab-2" activateTabWithKeyboard={false} />);

    await userEvent.type(getTab('tab-2'), '{arrowright}');
    expectActiveTab('tab-2');

    await userEvent.type(getTab('tab-2'), '{arrowleft}');
    expectActiveTab('tab-2');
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
