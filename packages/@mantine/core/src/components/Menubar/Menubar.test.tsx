import { useState } from 'react';
import { act, fireEvent, waitFor } from '@testing-library/react';
import { flushSync } from 'react-dom';
import { renderToString } from 'react-dom/server';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { DirectionProvider, MantineProvider } from '../../core';
import { Menu } from '../Menu';
import { Modal } from '../Modal';
import { Menubar, MenubarProps, MenubarStylesNames } from './Menubar';
import { MenubarDropdown } from './MenubarDropdown/MenubarDropdown';
import { MenubarMenu } from './MenubarMenu/MenubarMenu';
import { MenubarTarget } from './MenubarTarget/MenubarTarget';

const defaultProps: MenubarProps = {
  children: (
    <Menubar.Menu withinPortal={false}>
      <Menubar.Target>File</Menubar.Target>
      <Menubar.Dropdown>
        <Menu.Item>New file</Menu.Item>
      </Menubar.Dropdown>
    </Menubar.Menu>
  ),
};

function TestContainer(props: Partial<MenubarProps>) {
  return (
    <Menubar {...props}>
      <Menubar.Menu withinPortal={false} transitionProps={{ duration: 0 }}>
        <Menubar.Target>File</Menubar.Target>
        <Menubar.Dropdown>
          <Menu.Item>New file</Menu.Item>
          <Menu.Item>Open</Menu.Item>
        </Menubar.Dropdown>
      </Menubar.Menu>

      <Menubar.Menu withinPortal={false} transitionProps={{ duration: 0 }}>
        <Menubar.Target>Edit</Menubar.Target>
        <Menubar.Dropdown>
          <Menu.Item>Undo</Menu.Item>
          <Menu.Item>Redo</Menu.Item>
        </Menubar.Dropdown>
      </Menubar.Menu>

      <Menubar.Menu withinPortal={false} transitionProps={{ duration: 0 }}>
        <Menubar.Target>View</Menubar.Target>
        <Menubar.Dropdown>
          <Menu.Item>Zoom in</Menu.Item>
        </Menubar.Dropdown>
      </Menubar.Menu>
    </Menubar>
  );
}

const getTarget = (name: string) => screen.getByRole('menuitem', { name });
const focusElement = (element: HTMLElement) => act(() => element.focus());
const expectMenuOpen = (itemText: string) => expect(screen.getByText(itemText)).toBeInTheDocument();
const expectAllClosed = () => expect(screen.queryAllByRole('menu')).toHaveLength(0);

function pressEscapeWithBrowserFlush(element: HTMLElement) {
  const globalScope = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };
  const actEnvironment = globalScope.IS_REACT_ACT_ENVIRONMENT;
  const flush = () => flushSync(() => {});
  globalScope.IS_REACT_ACT_ENVIRONMENT = false;
  element.addEventListener('keydown', flush);

  try {
    element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  } finally {
    element.removeEventListener('keydown', flush);
    globalScope.IS_REACT_ACT_ENVIRONMENT = actEnvironment;
  }
}

function pressKeyWithBrowserFlush(element: HTMLElement, key: string) {
  const globalScope = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };
  const actEnvironment = globalScope.IS_REACT_ACT_ENVIRONMENT;
  const flush = () => flushSync(() => {});
  globalScope.IS_REACT_ACT_ENVIRONMENT = false;
  document.body.addEventListener('keydown', flush);

  try {
    element.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  } finally {
    document.body.removeEventListener('keydown', flush);
    globalScope.IS_REACT_ACT_ENVIRONMENT = actEnvironment;
  }
}

function SubmenuContainer(props: Partial<MenubarProps>) {
  return (
    <Menubar {...props}>
      <Menubar.Menu withinPortal={false} transitionProps={{ duration: 0 }}>
        <Menubar.Target>File</Menubar.Target>
        <Menubar.Dropdown>
          <Menu.Item>New file</Menu.Item>
          <Menu.Sub transitionProps={{ duration: 0 }}>
            <Menu.Sub.Target>
              <Menu.Sub.Item>Share</Menu.Sub.Item>
            </Menu.Sub.Target>
            <Menu.Sub.Dropdown>
              <Menu.Item>Email</Menu.Item>
            </Menu.Sub.Dropdown>
          </Menu.Sub>
        </Menubar.Dropdown>
      </Menubar.Menu>

      <Menubar.Menu withinPortal={false} transitionProps={{ duration: 0 }}>
        <Menubar.Target>Edit</Menubar.Target>
        <Menubar.Dropdown>
          <Menu.Item>Undo</Menu.Item>
        </Menubar.Dropdown>
      </Menubar.Menu>
    </Menubar>
  );
}

const getItem = (text: string) => screen.getByText(text).closest('button')!;

async function openShareSubmenu() {
  focusElement(getTarget('File'));
  await userEvent.keyboard('{ArrowDown}');
  await waitFor(() => expect(getItem('New file')).toHaveFocus());
  await userEvent.keyboard('{ArrowDown}');
  await waitFor(() => expect(getItem('Share')).toHaveFocus());
  await userEvent.keyboard('{ArrowRight}');
  await waitFor(() => expect(getItem('Email')).toHaveFocus());
}

describe('@mantine/core/Menubar', () => {
  tests.itSupportsSystemProps<MenubarProps, MenubarStylesNames>({
    component: Menubar,
    props: defaultProps,
    children: true,
    refType: HTMLDivElement,
    displayName: '@mantine/core/Menubar',
    stylesApiSelectors: ['root', 'target'],
  });

  it('exposes related components as static properties', () => {
    expect(Menubar.Menu).toBe(MenubarMenu);
    expect(Menubar.Target).toBe(MenubarTarget);
    expect(Menubar.Dropdown).toBe(MenubarDropdown);
  });

  it('renders root with role="menubar" and horizontal orientation', () => {
    render(<TestContainer />);
    const menubar = screen.getByRole('menubar');
    expect(menubar).toBeInTheDocument();
    expect(menubar).toHaveAttribute('aria-orientation', 'horizontal');
  });

  it('renders targets with role="menuitem" and aria-haspopup="menu"', () => {
    render(<TestContainer />);
    expect(getTarget('File')).toHaveAttribute('aria-haspopup', 'menu');
    expect(getTarget('Edit')).toHaveAttribute('aria-haspopup', 'menu');
    expect(getTarget('View')).toHaveAttribute('aria-haspopup', 'menu');
  });

  it('uses a single tab stop (roving tabindex)', () => {
    render(<TestContainer />);
    expect(getTarget('File')).toHaveAttribute('tabindex', '0');
    expect(getTarget('Edit')).toHaveAttribute('tabindex', '-1');
    expect(getTarget('View')).toHaveAttribute('tabindex', '-1');
  });

  it('retains a tab stop when only the active target changes its availability', async () => {
    function FileTarget() {
      const [disabled, setDisabled] = useState(false);
      return (
        <Menubar.Target aria-disabled={disabled} onKeyDown={() => setDisabled(true)}>
          File
        </Menubar.Target>
      );
    }
    render(
      <Menubar>
        <Menubar.Menu>
          <FileTarget />
        </Menubar.Menu>
        <Menubar.Menu>
          <Menubar.Target>Edit</Menubar.Target>
        </Menubar.Menu>
      </Menubar>
    );
    await userEvent.tab();
    expect(getTarget('File')).toHaveFocus();
    await userEvent.keyboard('{F2}');
    expect(getTarget('File')).toHaveAttribute('tabindex', '-1');
    expect(getTarget('Edit')).toHaveAttribute('tabindex', '0');
  });

  it('waits for click when toggleOnPress is disabled on Menubar.Target', async () => {
    const user = userEvent.setup();
    render(<TestContainer />, {
      components: {
        PopoverTarget: { defaultProps: { toggleOnPress: true } },
        MenubarTarget: { defaultProps: { toggleOnPress: false } },
      },
    });
    await user.pointer({ target: getTarget('File'), keys: '[MouseLeft>]' });
    expectAllClosed();
    await user.pointer('[/MouseLeft]');
    expectMenuOpen('New file');
  });

  it('opens and closes a menu on mouse press', async () => {
    const user = userEvent.setup();
    render(<TestContainer />);
    expectAllClosed();

    await user.pointer({ target: getTarget('File'), keys: '[MouseLeft>]' });
    expectMenuOpen('New file');
    await user.pointer('[/MouseLeft]');
    expect(getTarget('File')).toHaveAttribute('aria-expanded', 'true');
    expect(getTarget('File')).toHaveAttribute('data-expanded', 'true');

    await userEvent.click(getTarget('File'));
    expectAllClosed();
  });

  it('enters the menu after a virtual press but keeps pointer focus on the target', async () => {
    const onClick = jest.fn();
    render(
      <Menubar>
        <Menubar.Menu transitionProps={{ duration: 0 }}>
          <Menubar.Target onClick={onClick}>File</Menubar.Target>
          <Menubar.Dropdown>
            <Menu.Item disabled>Unavailable</Menu.Item>
            <Menu.Item>New</Menu.Item>
          </Menubar.Dropdown>
        </Menubar.Menu>
      </Menubar>
    );

    const file = getTarget('File');
    focusElement(file);
    fireEvent.click(file, { detail: 0 });
    await waitFor(() => expect(getItem('New')).toHaveFocus());
    expect(onClick).toHaveBeenCalledTimes(1);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(file).toHaveFocus());
    await userEvent.click(file);
    await act(async () => {
      await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));
    });
    expectMenuOpen('New');
    expect(file).toHaveFocus();
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it('keeps only one menu open at a time and switches on click', () => {
    render(<TestContainer />);
    // fireEvent.click does not fire mouseover: covers clicks that are not
    // preceded by hover (keyboard/assistive technology activation)
    fireEvent.click(getTarget('File'));
    expectMenuOpen('New file');

    fireEvent.click(getTarget('Edit'));
    expectMenuOpen('Undo');
    expect(screen.queryByText('New file')).not.toBeInTheDocument();
    expect(screen.queryAllByRole('menu')).toHaveLength(1);
  });

  it('switches the opened menu on hover once a menu is open (trigger="click")', async () => {
    render(<TestContainer />);
    await userEvent.click(getTarget('File'));
    expectMenuOpen('New file');

    await userEvent.hover(getTarget('Edit'));
    expectMenuOpen('Undo');
    expect(screen.queryByText('New file')).not.toBeInTheDocument();
  });

  it('closes the menu on the first target click after switching menus with hover (trigger="click")', async () => {
    render(<TestContainer />);
    await userEvent.click(getTarget('File'));
    expectMenuOpen('New file');

    await userEvent.hover(getTarget('Edit'));
    expectMenuOpen('Undo');

    await userEvent.click(getTarget('Edit'));
    expectAllClosed();
  });

  it('does not open a menu on hover when all menus are closed (trigger="click")', async () => {
    render(<TestContainer />);
    await userEvent.hover(getTarget('File'));
    expectAllClosed();
  });

  it('opens a menu on hover when trigger="hover"', async () => {
    render(<TestContainer trigger="hover" />);
    expectAllClosed();
    await userEvent.hover(getTarget('File'));
    expectMenuOpen('New file');
  });

  it('closes a hover-opened menu when the pointer leaves (trigger="hover")', async () => {
    render(<TestContainer trigger="hover" />);
    await userEvent.hover(getTarget('File'));
    expectMenuOpen('New file');

    await userEvent.unhover(getTarget('File'));
    await waitFor(() => expectAllClosed());
  });

  it('applies the style prop to the target', () => {
    render(
      <Menubar>
        <Menubar.Menu withinPortal={false}>
          <Menubar.Target style={{ color: 'rgb(255, 0, 0)' }}>File</Menubar.Target>
          <Menubar.Dropdown>
            <Menu.Item>New file</Menu.Item>
          </Menubar.Dropdown>
        </Menubar.Menu>
      </Menubar>
    );

    expect(getTarget('File')).toHaveStyle({ color: 'rgb(255, 0, 0)' });
  });

  it('moves the active target with ArrowRight/ArrowLeft', () => {
    render(<TestContainer />);
    focusElement(getTarget('File'));

    fireEvent.keyDown(getTarget('File'), { key: 'ArrowRight' });
    expect(getTarget('Edit')).toHaveFocus();
    expect(getTarget('Edit')).toHaveAttribute('tabindex', '0');
    expect(getTarget('File')).toHaveAttribute('tabindex', '-1');

    fireEvent.keyDown(getTarget('Edit'), { key: 'ArrowLeft' });
    expect(getTarget('File')).toHaveFocus();
  });

  it('swaps ArrowRight and ArrowLeft in RTL direction', () => {
    render(
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <TestContainer />
      </DirectionProvider>
    );
    focusElement(getTarget('File'));

    fireEvent.keyDown(getTarget('File'), { key: 'ArrowLeft' });
    expect(getTarget('Edit')).toHaveFocus();

    fireEvent.keyDown(getTarget('Edit'), { key: 'ArrowRight' });
    expect(getTarget('File')).toHaveFocus();
  });

  it('switches to the adjacent menu with ArrowLeft from inside the dropdown in RTL direction', async () => {
    render(
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <TestContainer />
      </DirectionProvider>
    );
    focusElement(getTarget('File'));
    fireEvent.keyDown(getTarget('File'), { key: 'ArrowDown' });
    await waitFor(() => expect(screen.getByText('New file').closest('button')).toHaveFocus());

    fireEvent.keyDown(screen.getByText('New file').closest('button')!, { key: 'ArrowLeft' });
    await waitFor(() => expect(screen.getByText('Undo').closest('button')).toHaveFocus());
    expect(screen.queryByText('New file')).not.toBeInTheDocument();
  });

  it('moves focus to the next target that starts with the typed character', () => {
    render(<TestContainer />);
    focusElement(getTarget('File'));

    fireEvent.keyDown(getTarget('File'), { key: 'v' });
    expect(getTarget('View')).toHaveFocus();
    expect(getTarget('View')).toHaveAttribute('tabindex', '0');
    expectAllClosed();

    fireEvent.keyDown(getTarget('View'), { key: 'X' });
    expect(getTarget('View')).toHaveFocus();
  });

  it('opens the matched menu with type-ahead while another menu is open', async () => {
    render(<TestContainer />);
    await userEvent.click(getTarget('File'));
    expectMenuOpen('New file');

    fireEvent.keyDown(getTarget('File'), { key: 'e' });
    expect(getTarget('Edit')).toHaveFocus();
    expectMenuOpen('Undo');
    expect(screen.queryByText('New file')).not.toBeInTheDocument();
  });

  it('sets aria-expanded="false" on closed targets', async () => {
    render(<TestContainer />);
    expect(getTarget('File')).toHaveAttribute('aria-expanded', 'false');
    expect(getTarget('Edit')).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(getTarget('File'));
    expect(getTarget('File')).toHaveAttribute('aria-expanded', 'true');
    expect(getTarget('Edit')).toHaveAttribute('aria-expanded', 'false');
  });

  it('wraps with arrow navigation by default', () => {
    render(<TestContainer />);
    focusElement(getTarget('File'));
    fireEvent.keyDown(getTarget('File'), { key: 'ArrowLeft' });
    expect(getTarget('View')).toHaveFocus();
  });

  it('does not wrap when loop={false}', () => {
    render(<TestContainer loop={false} />);
    focusElement(getTarget('File'));
    fireEvent.keyDown(getTarget('File'), { key: 'ArrowLeft' });
    expect(getTarget('File')).toHaveFocus();
  });

  it('Home and End move to the first and last targets', () => {
    render(<TestContainer />);
    focusElement(getTarget('Edit'));

    fireEvent.keyDown(getTarget('Edit'), { key: 'End' });
    expect(getTarget('View')).toHaveFocus();

    fireEvent.keyDown(getTarget('View'), { key: 'Home' });
    expect(getTarget('File')).toHaveFocus();
  });

  it('opens the menu with ArrowDown on a target', () => {
    render(<TestContainer />);
    focusElement(getTarget('File'));
    fireEvent.keyDown(getTarget('File'), { key: 'ArrowDown' });
    expectMenuOpen('New file');
  });

  it('opens the menu with Enter on a target', () => {
    render(<TestContainer />);
    focusElement(getTarget('Edit'));
    fireEvent.keyDown(getTarget('Edit'), { key: 'Enter' });
    expectMenuOpen('Undo');
  });

  it('closes the open menu on Escape', async () => {
    render(<TestContainer />);
    await userEvent.click(getTarget('File'));
    expectMenuOpen('New file');

    focusElement(screen.getByText('New file').closest('button')!);
    await userEvent.keyboard('{Escape}');
    expectAllClosed();
  });

  it('returns focus to the target on Escape without switching menus', async () => {
    render(<TestContainer />);
    focusElement(getTarget('File'));
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(screen.getByText('New file').closest('button')).toHaveFocus());

    pressEscapeWithBrowserFlush(screen.getByText('New file').closest('button')!);
    await waitFor(() => expect(getTarget('File')).toHaveFocus());
    expectAllClosed();
  });

  it.each([
    ['ArrowRight', 'Edit', 'Undo'],
    ['ArrowLeft', 'View', 'Zoom in'],
  ])(
    'returns focus to the switched menu target on Escape after %s',
    async (key, targetName, itemText) => {
      render(<TestContainer />);
      focusElement(getTarget('File'));
      await userEvent.keyboard('{ArrowDown}');
      await waitFor(() => expect(screen.getByText('New file').closest('button')).toHaveFocus());

      await userEvent.keyboard(`{${key}}`);
      await waitFor(() => expect(screen.getByText(itemText).closest('button')).toHaveFocus());

      pressEscapeWithBrowserFlush(screen.getByText(itemText).closest('button')!);
      await waitFor(() => expect(getTarget(targetName)).toHaveFocus());
      expectAllClosed();
    }
  );

  it('returns focus to the target on Escape inside a submenu', async () => {
    render(
      <Menubar>
        <Menubar.Menu withinPortal={false} transitionProps={{ duration: 0 }}>
          <Menubar.Target>File</Menubar.Target>
          <Menubar.Dropdown>
            <Menu.Item>New file</Menu.Item>
            <Menu.Sub transitionProps={{ duration: 0 }}>
              <Menu.Sub.Target>
                <Menu.Sub.Item>Share</Menu.Sub.Item>
              </Menu.Sub.Target>
              <Menu.Sub.Dropdown>
                <Menu.Item>Email</Menu.Item>
              </Menu.Sub.Dropdown>
            </Menu.Sub>
          </Menubar.Dropdown>
        </Menubar.Menu>
      </Menubar>
    );

    focusElement(getTarget('File'));
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(screen.getByText('New file').closest('button')).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(screen.getByText('Share').closest('button')).toHaveFocus());
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(screen.getByText('Email').closest('button')).toHaveFocus());

    pressEscapeWithBrowserFlush(screen.getByText('Email').closest('button')!);
    await waitFor(() => expect(getTarget('File')).toHaveFocus());
    expectAllClosed();
  });

  it('closes the menu when Tab is pressed inside the dropdown', async () => {
    render(<TestContainer />);
    await userEvent.click(getTarget('File'));
    expectMenuOpen('New file');

    const item = screen.getByText('New file').closest('button')!;
    focusElement(item);
    fireEvent.keyDown(item, { key: 'Tab' });
    expectAllClosed();
  });

  it('closes the menu when Tab is pressed on an open target', async () => {
    render(<TestContainer />);
    await userEvent.click(getTarget('File'));
    expectMenuOpen('New file');

    focusElement(getTarget('File'));
    fireEvent.keyDown(getTarget('File'), { key: 'Tab' });
    expectAllClosed();
  });

  it('closes the menu when an item is clicked', async () => {
    render(<TestContainer />);
    await userEvent.click(getTarget('File'));
    await userEvent.click(screen.getByText('New file'));
    expectAllClosed();
  });

  it('switches to the adjacent menu with ArrowRight from inside the dropdown', async () => {
    render(<TestContainer />);
    await userEvent.click(getTarget('File'));
    const item = screen.getByText('New file').closest('button')!;
    focusElement(item);

    fireEvent.keyDown(item, { key: 'ArrowRight' });
    expectMenuOpen('Undo');
    expect(screen.queryByText('New file')).not.toBeInTheDocument();
  });

  it('keeps the tab stop on an enabled target when the first target is disabled', () => {
    render(
      <Menubar>
        <Menubar.Menu withinPortal={false}>
          <Menubar.Target disabled>File</Menubar.Target>
          <Menubar.Dropdown>
            <Menu.Item>New file</Menu.Item>
          </Menubar.Dropdown>
        </Menubar.Menu>

        <Menubar.Menu withinPortal={false}>
          <Menubar.Target>Edit</Menubar.Target>
          <Menubar.Dropdown>
            <Menu.Item>Undo</Menu.Item>
          </Menubar.Dropdown>
        </Menubar.Menu>
      </Menubar>
    );

    expect(getTarget('File')).toBeDisabled();
    expect(getTarget('File')).toHaveAttribute('tabindex', '-1');
    expect(getTarget('Edit')).toHaveAttribute('tabindex', '0');
  });

  it('does not open a data-disabled target on click', async () => {
    const onClick = jest.fn();
    render(
      <Menubar>
        <Menubar.Menu withinPortal={false}>
          <Menubar.Target data-disabled onClick={onClick}>
            File
          </Menubar.Target>
          <Menubar.Dropdown>
            <Menu.Item>New file</Menu.Item>
          </Menubar.Dropdown>
        </Menubar.Menu>
      </Menubar>
    );

    const target = getTarget('File');
    focusElement(target);
    fireEvent.click(target);
    await userEvent.keyboard('{Enter}[Space]{ArrowDown}');
    expect(onClick).not.toHaveBeenCalled();
    expectAllClosed();
    await userEvent.click(target);
    expect(onClick).not.toHaveBeenCalled();
    expectAllClosed();
  });

  it('sets aria-disabled on a data-disabled target', () => {
    render(
      <Menubar>
        <Menubar.Menu withinPortal={false}>
          <Menubar.Target data-disabled>File</Menubar.Target>
          <Menubar.Dropdown>
            <Menu.Item>New file</Menu.Item>
          </Menubar.Dropdown>
        </Menubar.Menu>
        <Menubar.Menu withinPortal={false}>
          <Menubar.Target>Edit</Menubar.Target>
          <Menubar.Dropdown>
            <Menu.Item>Undo</Menu.Item>
          </Menubar.Dropdown>
        </Menubar.Menu>
      </Menubar>
    );

    expect(getTarget('File')).toHaveAttribute('aria-disabled', 'true');
    expect(getTarget('Edit')).not.toHaveAttribute('aria-disabled');
  });

  it('keeps explicit aria-disabled prop on target', () => {
    render(
      <Menubar>
        <Menubar.Menu withinPortal={false}>
          <Menubar.Target aria-disabled>File</Menubar.Target>
          <Menubar.Dropdown>
            <Menu.Item>New file</Menu.Item>
          </Menubar.Dropdown>
        </Menubar.Menu>
      </Menubar>
    );

    expect(getTarget('File')).toHaveAttribute('aria-disabled', 'true');
  });

  it('keeps menu indexes in DOM order when menus are added dynamically', async () => {
    function Dynamic() {
      const [withExtra, setWithExtra] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setWithExtra(true)}>
            add
          </button>
          <Menubar>
            {withExtra && (
              <Menubar.Menu withinPortal={false}>
                <Menubar.Target>Extra</Menubar.Target>
                <Menubar.Dropdown>
                  <Menu.Item>Extra item</Menu.Item>
                </Menubar.Dropdown>
              </Menubar.Menu>
            )}
            <Menubar.Menu withinPortal={false}>
              <Menubar.Target>File</Menubar.Target>
              <Menubar.Dropdown>
                <Menu.Item>New file</Menu.Item>
              </Menubar.Dropdown>
            </Menubar.Menu>
          </Menubar>
        </>
      );
    }

    render(<Dynamic />);
    await userEvent.click(screen.getByText('add'));

    await userEvent.click(getTarget('File'));
    expectMenuOpen('New file');
    expect(screen.queryByText('Extra item')).not.toBeInTheDocument();
  });

  it('moves the tab stop to an enabled target when the active target becomes disabled', () => {
    function Dynamic() {
      const [disabled, setDisabled] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setDisabled(true)}>
            disable
          </button>
          <Menubar>
            <Menubar.Menu withinPortal={false}>
              <Menubar.Target disabled={disabled}>File</Menubar.Target>
              <Menubar.Dropdown>
                <Menu.Item>New file</Menu.Item>
              </Menubar.Dropdown>
            </Menubar.Menu>
            <Menubar.Menu withinPortal={false}>
              <Menubar.Target>Edit</Menubar.Target>
              <Menubar.Dropdown>
                <Menu.Item>Undo</Menu.Item>
              </Menubar.Dropdown>
            </Menubar.Menu>
          </Menubar>
        </>
      );
    }

    render(<Dynamic />);
    expect(getTarget('File')).toHaveAttribute('tabindex', '0');

    fireEvent.click(screen.getByText('disable'));

    expect(getTarget('File')).toHaveAttribute('tabindex', '-1');
    expect(getTarget('Edit')).toHaveAttribute('tabindex', '0');
  });

  it('supports controlled openIndex', () => {
    const { rerender } = render(<TestContainer openIndex={0} />);
    expectMenuOpen('New file');

    rerender(<TestContainer openIndex={1} />);
    expectMenuOpen('Undo');
    expect(screen.queryByText('New file')).not.toBeInTheDocument();

    rerender(<TestContainer openIndex={null} />);
    expectAllClosed();
  });

  it('closes an initially opened menu on the first target click', async () => {
    render(<TestContainer defaultOpenIndex={0} />);
    expectMenuOpen('New file');

    await userEvent.click(getTarget('File'));
    expectAllClosed();
  });

  it('moves the tab stop to the opened menu when openIndex changes', () => {
    const { rerender } = render(<TestContainer openIndex={null} />);
    expect(getTarget('File')).toHaveAttribute('tabindex', '0');

    rerender(<TestContainer openIndex={1} />);
    expect(getTarget('Edit')).toHaveAttribute('tabindex', '0');
    expect(getTarget('File')).toHaveAttribute('tabindex', '-1');
  });

  it('calls onOpenChange with the opened menu index', async () => {
    const onOpenChange = jest.fn();
    render(<TestContainer onOpenChange={onOpenChange} />);

    await userEvent.click(getTarget('File'));
    expect(onOpenChange).toHaveBeenLastCalledWith(0);

    await userEvent.click(getTarget('File'));
    expect(onOpenChange).toHaveBeenLastCalledWith(null);
  });

  describe('Escape inside an ancestor Modal', () => {
    function ModalContainer({ onClose }: { onClose: () => void }) {
      return (
        <Modal opened onClose={onClose} title="Modal" transitionProps={{ duration: 0 }}>
          <Menubar>
            <Menubar.Menu withinPortal={false} transitionProps={{ duration: 0 }}>
              <Menubar.Target>File</Menubar.Target>
              <Menubar.Dropdown>
                <Menu.Item>New file</Menu.Item>
                <Menu.Item>Open</Menu.Item>
              </Menubar.Dropdown>
            </Menubar.Menu>
          </Menubar>
        </Modal>
      );
    }

    it('closes only the menu, not the Modal, when Escape is pressed on an open target', async () => {
      const onClose = jest.fn();
      render(<ModalContainer onClose={onClose} />);

      await userEvent.click(getTarget('File'));
      expectMenuOpen('New file');

      focusElement(getTarget('File'));
      fireEvent.keyDown(getTarget('File'), { key: 'Escape' });

      expectAllClosed();
      expect(onClose).not.toHaveBeenCalled();
    });

    it('closes only the menu, not the Modal, when Escape is pressed on the dropdown', async () => {
      const onClose = jest.fn();
      render(<ModalContainer onClose={onClose} />);

      await userEvent.click(getTarget('File'));
      expectMenuOpen('New file');

      const dropdown = document.querySelector<HTMLElement>('[data-menu-dropdown]')!;
      focusElement(dropdown);
      fireEvent.keyDown(dropdown, { key: 'Escape' });

      expectAllClosed();
      expect(onClose).not.toHaveBeenCalled();
    });

    it('still closes the Modal on Escape when no menu is open', async () => {
      const onClose = jest.fn();
      render(<ModalContainer onClose={onClose} />);

      focusElement(getTarget('File'));
      fireEvent.keyDown(getTarget('File'), { key: 'Escape' });

      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });
  it.each([
    ['ArrowRight', 'Edit', 'Undo'],
    ['ArrowLeft', 'View', 'Zoom in'],
    ['v', 'View', 'Zoom in'],
    ['End', 'View', 'Zoom in'],
  ])(
    'switches the open menu with %s on a target when effects flush during the keydown',
    async (key, targetName, itemText) => {
      render(<TestContainer />);
      await userEvent.click(getTarget('File'));
      focusElement(getTarget('File'));

      pressKeyWithBrowserFlush(getTarget('File'), key);
      await waitFor(() => expect(getTarget(targetName)).toHaveFocus());
      expectMenuOpen(itemText);
      expect(getTarget(targetName)).toHaveAttribute('aria-expanded', 'true');
      expect(getTarget(targetName)).toHaveAttribute('tabindex', '0');
      expect(screen.queryByText('New file')).not.toBeInTheDocument();
    }
  );

  it('switches the open menu with Home on a target', async () => {
    render(<TestContainer />);
    await userEvent.click(getTarget('View'));
    focusElement(getTarget('View'));

    fireEvent.keyDown(getTarget('View'), { key: 'Home' });
    expect(getTarget('File')).toHaveFocus();
    expectMenuOpen('New file');
    expect(getTarget('File')).toHaveAttribute('tabindex', '0');
    expect(getTarget('View')).toHaveAttribute('tabindex', '-1');
    expect(screen.queryByText('Zoom in')).not.toBeInTheDocument();
  });

  it('does not close the open menu when a menu that is not open requests to close', async () => {
    render(
      <Menubar>
        <Menubar.Menu withinPortal={false} keepMounted transitionProps={{ duration: 0 }}>
          <Menubar.Target>File</Menubar.Target>
          <Menubar.Dropdown>
            <Menu.Item>New file</Menu.Item>
          </Menubar.Dropdown>
        </Menubar.Menu>
        <Menubar.Menu withinPortal={false} transitionProps={{ duration: 0 }}>
          <Menubar.Target>Edit</Menubar.Target>
          <Menubar.Dropdown>
            <Menu.Item>Undo</Menu.Item>
          </Menubar.Dropdown>
        </Menubar.Menu>
      </Menubar>
    );

    await userEvent.click(getTarget('Edit'));
    expectMenuOpen('Undo');

    fireEvent.click(getItem('New file'));
    expectMenuOpen('Undo');
    expect(getTarget('Edit')).toHaveAttribute('aria-expanded', 'true');
  });

  it.each(['{Enter}', ' '])(
    'returns focus to the target when an item is activated with %s',
    async (key) => {
      render(<TestContainer />);
      focusElement(getTarget('File'));
      await userEvent.keyboard('{ArrowDown}');
      await waitFor(() => expect(getItem('New file')).toHaveFocus());

      await userEvent.keyboard(key);
      expectAllClosed();
      expect(getTarget('File')).toHaveFocus();
    }
  );

  it('returns focus to the target when a submenu item is activated with Enter', async () => {
    render(<SubmenuContainer />);
    await openShareSubmenu();

    await userEvent.keyboard('{Enter}');
    expectAllClosed();
    expect(getTarget('File')).toHaveFocus();
  });

  it('keeps focus moved by the item onClick handler', async () => {
    render(
      <>
        <input data-testid="input" />
        <Menubar>
          <Menubar.Menu withinPortal={false} transitionProps={{ duration: 0 }}>
            <Menubar.Target>File</Menubar.Target>
            <Menubar.Dropdown>
              <Menu.Item onClick={() => screen.getByTestId('input').focus()}>New file</Menu.Item>
            </Menubar.Dropdown>
          </Menubar.Menu>
        </Menubar>
      </>
    );

    focusElement(getTarget('File'));
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(getItem('New file')).toHaveFocus());

    await userEvent.keyboard('{Enter}');
    expectAllClosed();
    expect(screen.getByTestId('input')).toHaveFocus();
  });

  it('moves focus to the hovered target when focus was on another target (trigger="click")', async () => {
    render(<TestContainer />);
    await userEvent.click(getTarget('File'));
    focusElement(getTarget('File'));

    await userEvent.hover(getTarget('View'));
    expectMenuOpen('Zoom in');
    expect(getTarget('View')).toHaveFocus();
    expect(getTarget('View')).toHaveAttribute('tabindex', '0');

    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(getItem('Zoom in')).toHaveFocus());
  });

  it('moves focus to the hovered target when focus was inside the open dropdown', async () => {
    render(<TestContainer />);
    focusElement(getTarget('File'));
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(getItem('New file')).toHaveFocus());

    await userEvent.hover(getTarget('Edit'));
    expectMenuOpen('Undo');
    expect(getTarget('Edit')).toHaveFocus();
  });

  it('does not move focus to the hovered target when focus is outside of the menubar', async () => {
    render(
      <>
        <input data-testid="input" />
        <TestContainer trigger="hover" />
      </>
    );
    focusElement(screen.getByTestId('input'));

    await userEvent.hover(getTarget('Edit'));
    expectMenuOpen('Undo');
    expect(screen.getByTestId('input')).toHaveFocus();
  });

  it('focuses the search field on entry, filters, commits and resets when reopened', async () => {
    const onSelect = jest.fn();
    const onKeyDown = jest.fn();
    const onExit = jest.fn();

    function SearchMenu() {
      const [query, setQuery] = useState('');
      const items = ['Atlas', 'Beacon'].filter((item) => item.toLowerCase().startsWith(query));
      return (
        <Menubar>
          <Menubar.Menu transitionProps={{ duration: 0 }} onExitTransitionEnd={onExit}>
            <Menubar.Target onKeyDown={onKeyDown}>Find</Menubar.Target>
            <Menubar.Dropdown>
              <Menu.Search
                aria-label="Find a project"
                value={query}
                onChange={(event) => setQuery(event.currentTarget.value)}
              />
              {items.map((item) => (
                <Menu.Item key={item} onClick={() => onSelect(item)}>
                  {item}
                </Menu.Item>
              ))}
            </Menubar.Dropdown>
          </Menubar.Menu>
        </Menubar>
      );
    }

    render(<SearchMenu />);
    const target = getTarget('Find');
    focusElement(target);
    await userEvent.keyboard('{Enter}');
    const input = screen.getByRole('textbox', { name: 'Find a project' });
    await waitFor(() => expect(input).toHaveFocus());
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    await userEvent.keyboard('b{ArrowDown}');
    expect(input).toHaveFocus();
    expect(input).toHaveValue('b');
    expect(screen.queryByText('Atlas')).not.toBeInTheDocument();
    expect(input).toHaveAttribute('aria-activedescendant', getItem('Beacon').id);
    await userEvent.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith('Beacon');
    await waitFor(() => expect(onExit).toHaveBeenCalled());
    expect(target).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    const reopenedInput = screen.getByRole('textbox', { name: 'Find a project' });
    await waitFor(() => expect(reopenedInput).toHaveFocus());
    expect(reopenedInput).toHaveValue('');
    expectMenuOpen('Atlas');
  });

  it('keeps last-item entry when the search field is disabled', async () => {
    render(
      <Menubar>
        <Menubar.Menu transitionProps={{ duration: 0 }}>
          <Menubar.Target>Find</Menubar.Target>
          <Menubar.Dropdown>
            <Menu.Search aria-label="Find a project" disabled />
            <Menu.Item>Atlas</Menu.Item>
            <Menu.Item>Beacon</Menu.Item>
          </Menubar.Dropdown>
        </Menubar.Menu>
      </Menubar>
    );

    focusElement(getTarget('Find'));
    await userEvent.keyboard('{ArrowUp}');
    await waitFor(() => expect(getItem('Beacon')).toHaveFocus());
  });

  it('does not switch menus with ArrowLeft/ArrowRight in a text input inside the dropdown', async () => {
    render(
      <Menubar>
        <Menubar.Menu withinPortal={false} transitionProps={{ duration: 0 }}>
          <Menubar.Target>File</Menubar.Target>
          <Menubar.Dropdown>
            <Menu.Search placeholder="Search" />
            <Menu.Item>New file</Menu.Item>
          </Menubar.Dropdown>
        </Menubar.Menu>
        <Menubar.Menu withinPortal={false} transitionProps={{ duration: 0 }}>
          <Menubar.Target>Edit</Menubar.Target>
          <Menubar.Dropdown>
            <Menu.Item>Undo</Menu.Item>
          </Menubar.Dropdown>
        </Menubar.Menu>
      </Menubar>
    );

    focusElement(getTarget('File'));
    await userEvent.keyboard('[Space]');
    const input = screen.getByPlaceholderText('Search');
    await waitFor(() => expect(input).toHaveFocus());

    for (const key of ['ArrowRight', 'ArrowLeft']) {
      const notPrevented = fireEvent.keyDown(input, { key });
      expect(notPrevented).toBe(true);
      expectMenuOpen('New file');
      expect(screen.queryByText('Undo')).not.toBeInTheDocument();
    }
  });

  it('opens the next menu with ArrowRight on a plain item inside a submenu', async () => {
    render(<SubmenuContainer />);
    await openShareSubmenu();

    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(getItem('Undo')).toHaveFocus());
    expect(screen.queryByText('New file')).not.toBeInTheDocument();
  });

  it.each(['{Enter}', ' '])(
    'opens the submenu with %s on a sub item and keeps the menu open',
    async (key) => {
      render(<SubmenuContainer />);
      focusElement(getTarget('File'));
      await userEvent.keyboard('{ArrowDown}');
      await waitFor(() => expect(getItem('New file')).toHaveFocus());
      await userEvent.keyboard('{ArrowDown}');
      await waitFor(() => expect(getItem('Share')).toHaveFocus());

      await userEvent.keyboard(key);
      await waitFor(() => expect(getItem('Email')).toHaveFocus());
      expectMenuOpen('New file');
    }
  );

  it('closes only the submenu with ArrowLeft inside a submenu', async () => {
    render(<SubmenuContainer />);
    await openShareSubmenu();

    await userEvent.keyboard('{ArrowLeft}');
    expectMenuOpen('New file');
    expect(screen.queryByText('Email')).not.toBeInTheDocument();
    expect(screen.queryByText('Undo')).not.toBeInTheDocument();
  });

  it('opens the previous menu with ArrowLeft on a top-level item', async () => {
    render(<SubmenuContainer />);
    await userEvent.click(getTarget('Edit'));
    focusElement(getItem('Undo'));

    await userEvent.keyboard('{ArrowLeft}');
    await waitFor(() => expect(getItem('New file')).toHaveFocus());
    expect(screen.queryByText('Undo')).not.toBeInTheDocument();
  });

  it('does not play the dropdown transition when switching between open menus', async () => {
    render(
      <Menubar>
        <Menubar.Menu withinPortal={false}>
          <Menubar.Target>File</Menubar.Target>
          <Menubar.Dropdown>
            <Menu.Item>New file</Menu.Item>
          </Menubar.Dropdown>
        </Menubar.Menu>
        <Menubar.Menu withinPortal={false}>
          <Menubar.Target>Edit</Menubar.Target>
          <Menubar.Dropdown>
            <Menu.Item>Undo</Menu.Item>
          </Menubar.Dropdown>
        </Menubar.Menu>
      </Menubar>,
      undefined,
      { env: 'default' }
    );

    const getDropdown = (text: string) =>
      Array.from(document.querySelectorAll<HTMLElement>('[data-menu-dropdown]')).find(
        (node) => node.textContent === text
      );

    await userEvent.click(getTarget('File'));
    await waitFor(() => expect(getDropdown('New file')).toBeDefined());
    expect(getDropdown('New file')!.style.transitionDuration).toBe('150ms');

    await userEvent.hover(getTarget('Edit'));
    expect(getDropdown('Undo')).toBeDefined();
    expect(getDropdown('Undo')!.style.transitionDuration).toBe('');
  });

  it('keeps every target focusable in server-rendered HTML', () => {
    const html = renderToString(
      <MantineProvider>
        <TestContainer />
      </MantineProvider>
    );
    const container = document.createElement('div');
    container.innerHTML = html;
    const targets = Array.from(container.querySelectorAll('[data-menubar-target]'));

    expect(targets).toHaveLength(3);
    targets.forEach((target) => expect(target).toHaveAttribute('tabindex', '0'));
  });
});
