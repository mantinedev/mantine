import { createRef, useImperativeHandle, useState } from 'react';
import { act } from '@testing-library/react';
import { createPortal } from 'react-dom';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { DirectionProvider } from '../../core';
import { Toolbar, ToolbarProps, ToolbarStylesNames } from './Toolbar';

const defaultProps: ToolbarProps = {
  children: (
    <>
      <Toolbar.Toggle>Bold</Toolbar.Toggle>
      <Toolbar.Toggle>Italic</Toolbar.Toggle>
      <Toolbar.Toggle>Underline</Toolbar.Toggle>
    </>
  ),
};

const getTabIndexes = () => screen.getAllByRole('button').map((button) => button.tabIndex);

interface DynamicItemsHandle {
  setShowB: (value: boolean) => void;
  setShowC: (value: boolean) => void;
}

function DynamicItems({ ref }: { ref: React.Ref<DynamicItemsHandle> }) {
  const [showB, setShowB] = useState(true);
  const [showC, setShowC] = useState(false);
  useImperativeHandle(ref, () => ({ setShowB, setShowC }));

  return (
    <>
      <Toolbar.Toggle>A</Toolbar.Toggle>
      {showB && <Toolbar.Toggle>B</Toolbar.Toggle>}
      {showC && <Toolbar.Toggle>C</Toolbar.Toggle>}
    </>
  );
}

function HistoryToolbar({
  redoDisabled,
  withUndo = true,
}: {
  redoDisabled: boolean;
  withUndo?: boolean;
}) {
  return (
    <Toolbar>
      {withUndo && <Toolbar.Toggle>Undo</Toolbar.Toggle>}
      <Toolbar.Toggle disabled={redoDisabled}>Redo</Toolbar.Toggle>
      <Toolbar.Toggle>Bold</Toolbar.Toggle>
      <Toolbar.Toggle>Italic</Toolbar.Toggle>
    </Toolbar>
  );
}

describe('@mantine/core/Toolbar', () => {
  tests.itSupportsSystemProps<ToolbarProps, ToolbarStylesNames>({
    component: Toolbar,
    props: defaultProps,
    children: true,
    displayName: '@mantine/core/Toolbar',
    stylesApiSelectors: ['root', 'toggle'],
    selector: '.mantine-Toolbar-root',
  });

  it('sets aria-orientation to horizontal by default', () => {
    render(<Toolbar {...defaultProps} />);
    expect(screen.getByRole('toolbar')).toHaveAttribute('aria-orientation', 'horizontal');
  });

  it('sets aria-orientation to vertical when specified', () => {
    render(<Toolbar {...defaultProps} orientation="vertical" />);
    expect(screen.getByRole('toolbar')).toHaveAttribute('aria-orientation', 'vertical');
  });

  it('navigates with arrow keys in horizontal mode', async () => {
    render(<Toolbar {...defaultProps} />);
    const buttons = screen.getAllByRole('button');

    await act(async () => {
      buttons[0].focus();
    });

    await userEvent.keyboard('{ArrowRight}');
    expect(buttons[1]).toHaveFocus();

    await userEvent.keyboard('{ArrowRight}');
    expect(buttons[2]).toHaveFocus();
  });

  it('navigates with arrow keys in vertical mode', async () => {
    render(<Toolbar {...defaultProps} orientation="vertical" />);
    const buttons = screen.getAllByRole('button');

    await act(async () => {
      buttons[0].focus();
    });

    await userEvent.keyboard('{ArrowDown}');
    expect(buttons[1]).toHaveFocus();
  });

  it('loops navigation when loop is true', async () => {
    render(<Toolbar {...defaultProps} loop />);
    const buttons = screen.getAllByRole('button');

    await act(async () => {
      buttons[2].focus();
    });

    await userEvent.keyboard('{ArrowRight}');
    expect(buttons[0]).toHaveFocus();
  });

  it('does not loop navigation when loop is false', async () => {
    render(<Toolbar {...defaultProps} loop={false} />);
    const buttons = screen.getAllByRole('button');

    await act(async () => {
      buttons[2].focus();
    });

    await userEvent.keyboard('{ArrowRight}');
    expect(buttons[2]).toHaveFocus();
  });

  it('navigates to first item with Home key', async () => {
    render(<Toolbar {...defaultProps} />);
    const buttons = screen.getAllByRole('button');

    await act(async () => {
      buttons[2].focus();
    });

    await userEvent.keyboard('{Home}');
    expect(buttons[0]).toHaveFocus();
  });

  it('navigates to last item with End key', async () => {
    render(<Toolbar {...defaultProps} />);
    const buttons = screen.getAllByRole('button');

    await act(async () => {
      buttons[0].focus();
    });

    await userEvent.keyboard('{End}');
    expect(buttons[2]).toHaveFocus();
  });

  it('sets roving tabindex that follows arrow key navigation', async () => {
    render(<Toolbar {...defaultProps} />);
    expect(getTabIndexes()).toStrictEqual([0, -1, -1]);

    const buttons = screen.getAllByRole('button');
    await act(async () => {
      buttons[0].focus();
    });

    await userEvent.keyboard('{ArrowRight}');
    expect(getTabIndexes()).toStrictEqual([-1, 0, -1]);
  });

  it('is a single tab stop: Tab enters on the tabbable item and the next Tab leaves', async () => {
    render(
      <>
        <button type="button">Before</button>
        <Toolbar {...defaultProps} />
        <button type="button">After</button>
      </>
    );

    await act(async () => {
      screen.getByRole('button', { name: 'Before' }).focus();
    });

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveFocus();

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it('tracks the tab stop when an item is focused with the mouse', async () => {
    render(<Toolbar {...defaultProps} />);
    await userEvent.click(screen.getByRole('button', { name: 'Underline' }));
    expect(getTabIndexes()).toStrictEqual([-1, -1, 0]);
  });

  it('skips disabled items during arrow key navigation', async () => {
    render(
      <Toolbar>
        <Toolbar.Toggle>Bold</Toolbar.Toggle>
        <Toolbar.Toggle disabled>Italic</Toolbar.Toggle>
        <Toolbar.Toggle>Underline</Toolbar.Toggle>
      </Toolbar>
    );
    const buttons = screen.getAllByRole('button');

    await act(async () => {
      buttons[0].focus();
    });

    await userEvent.keyboard('{ArrowRight}');
    expect(buttons[2]).toHaveFocus();
    expect(buttons[1].tabIndex).toBe(-1);
  });

  it('inverts horizontal arrow keys in rtl direction', async () => {
    render(
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <Toolbar {...defaultProps} />
      </DirectionProvider>
    );
    const buttons = screen.getAllByRole('button');

    await act(async () => {
      buttons[0].focus();
    });

    await userEvent.keyboard('{ArrowLeft}');
    expect(buttons[1]).toHaveFocus();

    await userEvent.keyboard('{ArrowRight}');
    expect(buttons[0]).toHaveFocus();
  });

  it('keeps keyboard navigation and roving tabindex when a consumer ref is passed', async () => {
    const ref = createRef<HTMLDivElement>();
    render(<Toolbar {...defaultProps} ref={ref} />);

    expect(ref.current).toBe(screen.getByRole('toolbar'));
    expect(getTabIndexes()).toStrictEqual([0, -1, -1]);

    const buttons = screen.getAllByRole('button');
    await act(async () => {
      buttons[0].focus();
    });

    await userEvent.keyboard('{ArrowRight}');
    expect(buttons[1]).toHaveFocus();
  });

  it('keeps a single tab stop when an item mounts without Toolbar re-render', async () => {
    const handle = createRef<DynamicItemsHandle>();
    render(
      <Toolbar>
        <DynamicItems ref={handle} />
      </Toolbar>
    );
    expect(getTabIndexes()).toStrictEqual([0, -1]);

    await act(async () => {
      handle.current!.setShowC(true);
    });

    expect(getTabIndexes()).toStrictEqual([0, -1, -1]);
  });

  it('moves focus and the tab stop when the active item unmounts without Toolbar re-render', async () => {
    const handle = createRef<DynamicItemsHandle>();
    render(
      <Toolbar>
        <DynamicItems ref={handle} />
      </Toolbar>
    );

    await act(async () => {
      screen.getByRole('button', { name: 'B' }).focus();
    });
    expect(getTabIndexes()).toStrictEqual([-1, 0]);

    await act(async () => {
      handle.current!.setShowB(false);
    });

    expect(getTabIndexes()).toStrictEqual([0]);
    expect(screen.getByRole('button', { name: 'A' })).toHaveFocus();
  });

  it('keeps the tab stop on the focused item when an earlier item becomes enabled', async () => {
    const { rerender } = render(<HistoryToolbar redoDisabled />);
    const bold = screen.getByRole('button', { name: 'Bold' });
    await userEvent.click(bold);
    expect(getTabIndexes()).toStrictEqual([-1, -1, 0, -1]);

    await act(async () => {
      rerender(<HistoryToolbar redoDisabled={false} />);
    });

    expect(bold).toHaveFocus();
    expect(getTabIndexes()).toStrictEqual([-1, -1, 0, -1]);
  });

  it('keeps the tab stop on the focused item when an earlier item becomes disabled', async () => {
    const { rerender } = render(<HistoryToolbar redoDisabled={false} />);
    const italic = screen.getByRole('button', { name: 'Italic' });
    await userEvent.click(italic);
    expect(getTabIndexes()).toStrictEqual([-1, -1, -1, 0]);

    await act(async () => {
      rerender(<HistoryToolbar redoDisabled />);
    });

    expect(italic).toHaveFocus();
    expect(getTabIndexes()).toStrictEqual([-1, -1, -1, 0]);
  });

  it('keeps the tab stop on the focused item when an item is inserted before it', async () => {
    const { rerender } = render(<HistoryToolbar redoDisabled={false} withUndo={false} />);
    const bold = screen.getByRole('button', { name: 'Bold' });
    await userEvent.click(bold);
    expect(getTabIndexes()).toStrictEqual([-1, 0, -1]);

    await act(async () => {
      rerender(<HistoryToolbar redoDisabled={false} />);
    });

    expect(bold).toHaveFocus();
    expect(getTabIndexes()).toStrictEqual([-1, -1, 0, -1]);
  });

  it('moves focus and the tab stop to the first enabled item when the active item becomes disabled', async () => {
    const { rerender } = render(<HistoryToolbar redoDisabled={false} />);
    await userEvent.click(screen.getByRole('button', { name: 'Redo' }));
    expect(getTabIndexes()).toStrictEqual([-1, 0, -1, -1]);

    await act(async () => {
      rerender(<HistoryToolbar redoDisabled />);
    });

    expect(getTabIndexes()).toStrictEqual([0, -1, -1, -1]);
    expect(screen.getByRole('button', { name: 'Undo' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveFocus();
  });

  it('moves focus to an enabled tool when a focused link is disabled', async () => {
    const tools = (disabled: boolean) => (
      <Toolbar>
        <Toolbar.Toggle>Back</Toolbar.Toggle>
        <Toolbar.Toggle component="a" href="#next" disabled={disabled}>
          Next
        </Toolbar.Toggle>
      </Toolbar>
    );
    const { rerender } = render(tools(false));
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('link', { name: 'Next' })).toHaveFocus();
    await act(async () => rerender(tools(true)));
    expect(screen.getByRole('button', { name: 'Back' })).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Next' })).toHaveAttribute('tabindex', '-1');
  });

  it('keeps focus in the same toolbar when a command removes itself', async () => {
    function Example() {
      const [visible, setVisible] = useState(true);
      return (
        <Toolbar>
          {visible && <Toolbar.Toggle onClick={() => setVisible(false)}>Dismiss</Toolbar.Toggle>}
          <Toolbar>
            <Toolbar.Toggle>Nested</Toolbar.Toggle>
          </Toolbar>
          <Toolbar.Toggle>Edit</Toolbar.Toggle>
        </Toolbar>
      );
    }

    render(<Example />);
    await userEvent.tab();
    await userEvent.keyboard(' ');
    expect(screen.getByRole('button', { name: 'Edit' })).toHaveFocus();
    expect(getTabIndexes()).toStrictEqual([0, 0]);
  });

  it('does not restore focus after an explicit blur followed by an external change', async () => {
    const { rerender } = render(<HistoryToolbar redoDisabled={false} />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    const redo = screen.getByRole('button', { name: 'Redo' });
    expect(redo).toHaveFocus();

    await act(async () => {
      redo.blur();
      rerender(<HistoryToolbar redoDisabled />);
    });

    expect(document.body).toHaveFocus();
    expect(getTabIndexes()).toStrictEqual([0, -1, -1, -1]);
  });

  it('preserves input focus set by a controlled group when it disables itself', async () => {
    const input = createRef<HTMLInputElement>();
    function Example() {
      const [disabled, setDisabled] = useState(false);
      return (
        <Toolbar>
          <Toolbar.ToggleGroup
            type="single"
            value="bold"
            disabled={disabled}
            onChange={() => {
              setDisabled(true);
              input.current?.focus();
            }}
          >
            <Toolbar.ToggleItem value="bold">Bold</Toolbar.ToggleItem>
          </Toolbar.ToggleGroup>
          <Toolbar.Toggle>Edit</Toolbar.Toggle>
          <input ref={input} />
        </Toolbar>
      );
    }

    render(<Example />);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(input.current).toHaveFocus();
    const bold = screen.getByRole('button', { name: 'Bold' });
    expect(bold).toBeDisabled();
    expect(bold).toHaveAttribute('aria-pressed', 'true');
    expect(getTabIndexes()).toStrictEqual([-1, 0]);
  });

  it('navigates and restores focus inside a shadow root', async () => {
    function Example() {
      const [disabled, setDisabled] = useState(false);
      return (
        <Toolbar>
          <Toolbar.Toggle>Edit</Toolbar.Toggle>
          <Toolbar.Toggle disabled={disabled} onClick={() => setDisabled(true)}>
            Undo
          </Toolbar.Toggle>
        </Toolbar>
      );
    }

    const host = document.body.appendChild(document.createElement('div'));
    const shadow = host.attachShadow({ mode: 'open' });
    try {
      render(createPortal(<Example />, shadow));
      const edit = shadow.querySelector('button')!;
      act(() => edit.focus());
      await userEvent.keyboard('{ArrowRight}');
      expect(shadow.activeElement).toHaveTextContent('Undo');

      await userEvent.keyboard('{Enter}');
      expect(shadow.activeElement).toBe(edit);
    } finally {
      host.remove();
    }
  });

  it('applies vars and styles for the toggle selector to Toolbar.Toggle', () => {
    render(
      <Toolbar
        vars={() => ({ root: {}, toggle: { '--toolbar-toggle-active-bg': 'rgb(1, 2, 3)' } })}
        styles={{ toggle: { fontSize: '17px' } }}
      >
        <Toolbar.Toggle>Bold</Toolbar.Toggle>
      </Toolbar>
    );
    const button = screen.getByRole('button', { name: 'Bold' });
    expect(button).toHaveStyle({ fontSize: '17px' });
    expect(button.style.getPropertyValue('--toolbar-toggle-active-bg')).toBe('rgb(1, 2, 3)');
  });

  it('renders with border by default', () => {
    render(<Toolbar {...defaultProps} />);
    expect(screen.getByRole('toolbar')).toHaveAttribute('data-with-border');
  });

  it('does not render border when withBorder is false', () => {
    render(<Toolbar {...defaultProps} withBorder={false} />);
    expect(screen.getByRole('toolbar')).not.toHaveAttribute('data-with-border');
  });

  it('renders Toolbar.Divider', () => {
    const { container } = render(
      <Toolbar>
        <Toolbar.Toggle>Bold</Toolbar.Toggle>
        <Toolbar.Divider />
        <Toolbar.Toggle>Italic</Toolbar.Toggle>
      </Toolbar>
    );
    expect(container.querySelector('.mantine-Toolbar-divider')).toBeInTheDocument();
  });
});
