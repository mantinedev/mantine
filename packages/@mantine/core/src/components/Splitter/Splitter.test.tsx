import { createRef } from 'react';
import { act, fireEvent } from '@testing-library/react';
import { UseSplitterReturnValue } from '@mantine/hooks';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { Splitter, SplitterProps, SplitterStylesNames } from './Splitter';

const defaultProps: SplitterProps = {
  children: [
    <Splitter.Pane defaultSize={50} min={10} key="1">
      Left pane
    </Splitter.Pane>,
    <Splitter.Pane defaultSize={50} min={10} key="2">
      Right pane
    </Splitter.Pane>,
  ],
};

describe('@mantine/core/Splitter', () => {
  tests.axe([<Splitter {...defaultProps} key="1" />]);
  tests.itSupportsSystemProps<SplitterProps, SplitterStylesNames>({
    component: Splitter,
    props: defaultProps,
    varsResolver: true,
    displayName: '@mantine/core/Splitter',
    stylesApiSelectors: ['root', 'pane', 'handle', 'thumb'],
  });

  it('renders panes with correct content', () => {
    render(<Splitter {...defaultProps} />);
    expect(screen.getByText('Left pane')).toBeInTheDocument();
    expect(screen.getByText('Right pane')).toBeInTheDocument();
  });

  it('renders separator handles between panes', () => {
    render(<Splitter {...defaultProps} />);
    const handles = screen.getAllByRole('separator');
    expect(handles).toHaveLength(1);
  });

  it('renders correct number of handles for 3 panes', () => {
    render(
      <Splitter>
        <Splitter.Pane defaultSize={33} min={10}>
          First
        </Splitter.Pane>
        <Splitter.Pane defaultSize={34} min={10}>
          Second
        </Splitter.Pane>
        <Splitter.Pane defaultSize={33} min={10}>
          Third
        </Splitter.Pane>
      </Splitter>
    );
    expect(screen.getAllByRole('separator')).toHaveLength(2);
  });

  it('sets data-orientation on handles', () => {
    render(<Splitter {...defaultProps} />);
    expect(screen.getByRole('separator')).toHaveAttribute('data-orientation', 'horizontal');
  });

  it('merges per-handle styles and props and overrides thumb visibility independently', () => {
    const onKeyDown = jest.fn();
    const onDoubleClick = jest.fn();
    render(
      <Splitter
        withHandle={false}
        classNames={{ handle: 'shared-handle' }}
        styles={{ handle: { color: 'red' } }}
        getHandleProps={(index) => ({
          className: `handle-${index}`,
          style: { backgroundColor: 'blue' },
          mod: { locked: index === 0 },
          withHandle: index === 1,
          disabled: index === 0,
          tabIndex: 2,
          'aria-label': `Resize pane ${index + 1}`,
          onKeyDown,
          onDoubleClick,
        })}
      >
        <Splitter.Pane defaultSize={20}>A</Splitter.Pane>
        <Splitter.Pane defaultSize={30}>B</Splitter.Pane>
        <Splitter.Pane defaultSize={50}>C</Splitter.Pane>
      </Splitter>
    );

    const [first, second] = screen.getAllByRole('separator');
    expect(first).toHaveClass('shared-handle', 'handle-0');
    expect(first).toHaveStyle({ color: 'rgb(255, 0, 0)', backgroundColor: 'rgb(0, 0, 255)' });
    expect(first).toHaveAttribute('data-locked');
    expect(first).toHaveAttribute('data-disabled');
    expect(first).toHaveAttribute('aria-disabled', 'true');
    expect(first).toHaveAttribute('aria-label', 'Resize pane 1');
    expect(first).toHaveAttribute('tabindex', '-1');
    expect(first).toHaveAttribute('data-index', '0');
    expect(first.children).toHaveLength(0);
    expect(second).toHaveAttribute('data-index', '1');
    expect(second).toHaveAttribute('tabindex', '2');
    expect(second.children).toHaveLength(1);

    fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(first).toHaveAttribute('aria-valuenow', '20');
    fireEvent.keyDown(second, { key: 'ArrowRight' });
    expect(second).toHaveAttribute('aria-valuenow', '31');
    expect(onKeyDown).toHaveBeenCalledTimes(2);
    fireEvent.doubleClick(second);
    expect(second).toHaveAttribute('aria-valuenow', '30');
    expect(onDoubleClick).toHaveBeenCalledTimes(1);
  });

  it('uses the root thumb visibility unless a handle overrides it', () => {
    const { rerender } = render(<Splitter {...defaultProps} getHandleProps={() => ({})} />);
    expect(screen.getByRole('separator').children).toHaveLength(1);
    rerender(<Splitter {...defaultProps} getHandleProps={() => ({ withHandle: false })} />);
    expect(screen.getByRole('separator').children).toHaveLength(0);
  });

  it('preserves keyed pane content when an earlier pane is removed', () => {
    const panes = [
      <Splitter.Pane key="first" defaultSize={20}>
        First
      </Splitter.Pane>,
      <Splitter.Pane key="second" defaultSize={30}>
        Second
      </Splitter.Pane>,
      <Splitter.Pane key="transcript" defaultSize={50}>
        <input aria-label="Transcript" defaultValue="Initial transcript" />
      </Splitter.Pane>,
    ];
    const { rerender } = render(<Splitter sizes={[20, 30, 50]}>{panes}</Splitter>);
    const transcript = screen.getByRole('textbox');
    fireEvent.change(transcript, { target: { value: 'Updated transcript' } });

    rerender(<Splitter sizes={[40, 60]}>{panes.slice(1)}</Splitter>);
    expect(screen.getByRole('textbox')).toBe(transcript);
    expect(transcript).toHaveValue('Updated transcript');
  });

  it('sets vertical orientation on handles', () => {
    render(<Splitter {...defaultProps} orientation="vertical" />);
    expect(screen.getByRole('separator')).toHaveAttribute('data-orientation', 'vertical');
  });

  it('sets aria-orientation of the separator itself on handles', () => {
    const { rerender } = render(<Splitter {...defaultProps} />);
    expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical');

    rerender(<Splitter {...defaultProps} orientation="vertical" />);
    expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'horizontal');
  });

  it('reports the resolved pane size in pixels only in pixel mode', () => {
    const { rerender } = render(<Splitter {...defaultProps} />);
    const handle = screen.getByRole('separator');
    const root = handle.parentElement!;
    jest.spyOn(root, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 602, 200));
    jest.spyOn(handle, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 2, 200));
    expect(handle).toHaveAttribute('aria-valuetext', '50%');

    rerender(<Splitter {...defaultProps} step="10px" />);
    expect(handle).toHaveAttribute('aria-valuetext', '300 px');
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(handle).toHaveAttribute('aria-valuenow', '310');
    expect(handle).toHaveAttribute('aria-valuetext', '310 px');
    fireEvent.keyDown(handle, { key: 'End' });
    expect(handle).toHaveAttribute('aria-valuetext', '540 px');

    rerender(<Splitter {...defaultProps} sizes={[100, '420px']} />);
    expect(handle).toHaveAttribute('aria-valuetext', '180 px');
  });

  it('allows handle attributes and per-handle props to override pixel value text', () => {
    render(
      <Splitter
        attributes={{ handle: { 'aria-valuetext': 'Shared width' } }}
        getHandleProps={(index) => (index === 0 ? { 'aria-valuetext': 'Sidebar width' } : {})}
      >
        <Splitter.Pane defaultSize="180px">Sidebar</Splitter.Pane>
        <Splitter.Pane defaultSize={50}>Content</Splitter.Pane>
        <Splitter.Pane defaultSize={50}>Details</Splitter.Pane>
      </Splitter>
    );

    const [first, second] = screen.getAllByRole('separator');
    expect(first).toHaveAttribute('aria-valuetext', 'Sidebar width');
    expect(second).toHaveAttribute('aria-valuetext', 'Shared width');
  });

  it('distinguishes the minimum percentage from a collapsed pane', async () => {
    render(
      <Splitter getHandleProps={() => ({ 'aria-label': 'Outline' })}>
        <Splitter.Pane defaultSize={35} min={20} max={70} collapsible>
          Outline
        </Splitter.Pane>
        <Splitter.Pane defaultSize={65} min={30}>
          Draft
        </Splitter.Pane>
      </Splitter>
    );
    const handle = screen.getByRole('separator', { name: 'Outline' });
    const outline = screen.getByText('Outline');
    await userEvent.tab();
    expect(handle).toHaveAttribute('aria-valuetext', '35%');
    await userEvent.keyboard('{Home}');
    expect(handle).toHaveAttribute('aria-valuemin', '20');
    expect(handle).toHaveAttribute('aria-valuetext', '20%');
    expect(outline).not.toHaveAttribute('inert');
    await userEvent.keyboard('{ArrowLeft}');
    expect(handle).toHaveAttribute('aria-valuemin', '0');
    expect(handle).toHaveAttribute('aria-valuetext', '0%');
    expect(outline).toHaveAttribute('inert');
    await userEvent.keyboard('{ArrowRight}');
    expect(handle).toHaveAttribute('aria-valuetext', '20%');
    expect(outline).not.toHaveAttribute('inert');
    await userEvent.keyboard('{End}');
    expect(handle).toHaveAttribute('aria-valuemax', '70');
    expect(handle).toHaveAttribute('aria-valuetext', '70%');
    await userEvent.keyboard('{Enter}');
    expect(handle).toHaveAttribute('aria-valuetext', '0%');
    await userEvent.keyboard('{Enter}');
    expect(handle).toHaveAttribute('aria-valuetext', '70%');
    expect(handle).toHaveFocus();
  });

  it('describes committed percentages even when a controlled pane rejects collapse', () => {
    const onSizeChange = jest.fn();
    const panes = (
      <Splitter sizes={[40, 60]} onSizeChange={onSizeChange}>
        <Splitter.Pane defaultSize={40} min="20%" collapsible>
          Outline
        </Splitter.Pane>
        <Splitter.Pane defaultSize={60}>Draft</Splitter.Pane>
      </Splitter>
    );
    render(panes);
    const handle = screen.getByRole('separator');
    fireEvent.keyDown(handle, { key: 'Enter' });
    expect(onSizeChange).toHaveBeenCalledWith([0, 100]);
    expect(handle).toHaveAttribute('aria-valuenow', '40');
    expect(handle).toHaveAttribute('aria-valuetext', '40%');
  });

  it('describes the preceding pane percentage when collapsing its neighbor changes the range', async () => {
    render(
      <Splitter orientation="vertical" getHandleProps={(index) => ({ disabled: index === 0 })}>
        <Splitter.Pane defaultSize={20} min={10}>
          Summary
        </Splitter.Pane>
        <Splitter.Pane defaultSize={50} min={20}>
          Editor
        </Splitter.Pane>
        <Splitter.Pane defaultSize={30} min={10} collapsible>
          Log
        </Splitter.Pane>
      </Splitter>
    );
    const [summary, editor] = screen.getAllByRole('separator');
    await userEvent.tab();
    expect(editor).toHaveFocus();
    expect(editor).toHaveAttribute('aria-valuemin', '20');
    expect(editor).toHaveAttribute('aria-valuemax', '70');
    expect(editor).toHaveAttribute('aria-valuetext', '50%');
    await userEvent.keyboard('{ArrowDown}');
    expect(editor).toHaveAttribute('aria-valuetext', '51%');
    await userEvent.keyboard('{Shift>}{ArrowUp}{/Shift}');
    expect(editor).toHaveAttribute('aria-valuetext', '41%');
    await userEvent.keyboard('{Enter}');
    expect(editor).toHaveAttribute('aria-valuemax', '80');
    expect(editor).toHaveAttribute('aria-valuetext', '80%');
    expect(screen.getByText('Log')).toHaveAttribute('inert');
    await userEvent.keyboard('{Enter}');
    expect(editor).toHaveAttribute('aria-valuemax', '70');
    expect(editor).toHaveAttribute('aria-valuetext', '41%');
    expect(summary).toHaveAttribute('aria-valuetext', '20%');
    expect(editor).toHaveFocus();
  });

  it('uses the effective range when only the following pane has a minimum', () => {
    const panes = (min: number) => (
      <Splitter>
        <Splitter.Pane defaultSize={0}>Bookmarks</Splitter.Pane>
        <Splitter.Pane defaultSize={100} min={min}>
          Comments
        </Splitter.Pane>
      </Splitter>
    );
    const { rerender } = render(panes(20));
    const handle = screen.getByRole('separator');
    expect(handle).toHaveAttribute('aria-valuemax', '80');
    fireEvent.keyDown(handle, { key: 'ArrowRight', shiftKey: true });
    expect(handle).toHaveAttribute('aria-valuenow', '10');
    expect(handle).toHaveAttribute('aria-valuetext', '10%');
    rerender(panes(0));
    expect(handle).toHaveAttribute('aria-valuemax', '100');
    expect(handle).not.toHaveAttribute('aria-valuetext');
  });

  it('does not describe a rounded open pane as zero or infer collapse from another pane', () => {
    render(
      <Splitter>
        <Splitter.Pane defaultSize={30} min={10}>
          Intro
        </Splitter.Pane>
        <Splitter.Pane defaultSize={0.25} min={0.25} collapsible>
          Outline
        </Splitter.Pane>
        <Splitter.Pane defaultSize={20} min={0} collapsible>
          Notes
        </Splitter.Pane>
        <Splitter.Pane defaultSize={49.75}>Draft</Splitter.Pane>
      </Splitter>
    );
    const handles = screen.getAllByRole('separator');
    expect(handles[1]).toHaveAttribute('aria-valuenow', '0');
    expect(screen.getByText('Outline')).not.toHaveAttribute('inert');
    expect(handles[0]).toHaveAttribute('aria-valuetext', '30%');
    expect(handles[1]).not.toHaveAttribute('aria-valuetext');
    expect(handles[2]).toHaveAttribute('aria-valuetext', '20%');
    fireEvent.keyDown(handles[1], { key: 'Enter' });
    expect(handles[1]).toHaveAttribute('aria-valuetext', '0%');
  });

  it('respects shared, overridden and suppressed percentage descriptions', () => {
    render(
      <Splitter
        attributes={{ handle: { 'aria-valuetext': 'Shared width' } }}
        getHandleProps={(index) =>
          index === 0 ? {} : { 'aria-valuetext': index === 1 ? 'Custom width' : undefined }
        }
      >
        <Splitter.Pane defaultSize={25} min={10} collapsible>
          Intro
        </Splitter.Pane>
        <Splitter.Pane defaultSize={25} min={10} collapsible>
          Outline
        </Splitter.Pane>
        <Splitter.Pane defaultSize={25} min={10} collapsible>
          Notes
        </Splitter.Pane>
        <Splitter.Pane defaultSize={25}>Draft</Splitter.Pane>
      </Splitter>
    );
    const [first, second, third] = screen.getAllByRole('separator');
    expect(first).toHaveAttribute('aria-valuetext', 'Shared width');
    expect(second).toHaveAttribute('aria-valuetext', 'Custom width');
    expect(third).not.toHaveAttribute('aria-valuetext');
  });

  it('renders percentage panes with percent flex-basis', () => {
    render(
      <Splitter>
        <Splitter.Pane defaultSize={30}>Left</Splitter.Pane>
        <Splitter.Pane defaultSize={70}>Right</Splitter.Pane>
      </Splitter>
    );
    expect(screen.getByText('Left')).toHaveStyle({ flexBasis: '30%' });
    expect(screen.getByText('Right')).toHaveStyle({ flexBasis: '70%' });
  });

  it('renders fixed pixel pane with pixel flex-basis and flexible neighbor with flex-grow', () => {
    render(
      <Splitter>
        <Splitter.Pane defaultSize="240px">Sidebar</Splitter.Pane>
        <Splitter.Pane defaultSize={60}>Content</Splitter.Pane>
      </Splitter>
    );
    expect(screen.getByText('Sidebar')).toHaveStyle({ flexGrow: '0', flexBasis: '240px' });
    expect(screen.getByText('Content')).toHaveStyle({ flexGrow: '60' });
  });

  it('renders fixed rem pane with rem flex-basis', () => {
    render(
      <Splitter>
        <Splitter.Pane defaultSize="15rem">Sidebar</Splitter.Pane>
        <Splitter.Pane defaultSize={60}>Content</Splitter.Pane>
      </Splitter>
    );
    expect(screen.getByText('Sidebar')).toHaveStyle({ flexGrow: '0', flexBasis: '15rem' });
  });

  it('uses pixel-mode flex styles when only the step uses a fixed unit (matches the hook)', () => {
    render(
      <Splitter step="10px">
        <Splitter.Pane defaultSize={1}>Left</Splitter.Pane>
        <Splitter.Pane defaultSize={1}>Right</Splitter.Pane>
      </Splitter>
    );
    expect(screen.getByText('Left')).toHaveStyle({ flexGrow: '1' });
    expect(screen.getByText('Right')).toHaveStyle({ flexGrow: '1' });
  });

  it('uses pixel-mode flex styles when only a min uses a fixed unit (matches the hook)', () => {
    render(
      <Splitter>
        <Splitter.Pane defaultSize={1} min="100px">
          Left
        </Splitter.Pane>
        <Splitter.Pane defaultSize={1}>Right</Splitter.Pane>
      </Splitter>
    );
    expect(screen.getByText('Left')).toHaveStyle({ flexGrow: '1' });
    expect(screen.getByText('Right')).toHaveStyle({ flexGrow: '1' });
  });

  it('resets adjacent panes to their default ratio when their handle is double-clicked', () => {
    const ref = createRef<UseSplitterReturnValue>();
    render(
      <Splitter splitterRef={ref}>
        <Splitter.Pane defaultSize={20} key="1">
          A
        </Splitter.Pane>
        <Splitter.Pane defaultSize={30} key="2">
          B
        </Splitter.Pane>
        <Splitter.Pane defaultSize={50} key="3">
          C
        </Splitter.Pane>
      </Splitter>
    );

    act(() => ref.current!.setSizes([10, 20, 70]));

    fireEvent.doubleClick(screen.getAllByRole('separator')[0]);

    expect(ref.current!.sizes).toEqual([12, 18, 70]);
  });

  it('does not reset on double click when resetOnDoubleClick is false', () => {
    const ref = createRef<UseSplitterReturnValue>();
    render(
      <Splitter splitterRef={ref} resetOnDoubleClick={false}>
        <Splitter.Pane defaultSize={20} key="1">
          A
        </Splitter.Pane>
        <Splitter.Pane defaultSize={30} key="2">
          B
        </Splitter.Pane>
        <Splitter.Pane defaultSize={50} key="3">
          C
        </Splitter.Pane>
      </Splitter>
    );

    act(() => ref.current!.setSizes([10, 20, 70]));

    fireEvent.doubleClick(screen.getAllByRole('separator')[0]);

    expect(ref.current!.sizes).toEqual([10, 20, 70]);
  });

  it('points handle aria-controls at the preceding pane', () => {
    render(
      <Splitter>
        <Splitter.Pane defaultSize={33}>First</Splitter.Pane>
        <Splitter.Pane defaultSize={34} id="custom-pane-id">
          Second
        </Splitter.Pane>
        <Splitter.Pane defaultSize={33}>Third</Splitter.Pane>
      </Splitter>
    );

    const handles = screen.getAllByRole('separator');
    const first = screen.getByText('First');
    expect(first.id).not.toBe('');
    expect(handles[0]).toHaveAttribute('aria-controls', first.id);
    expect(handles[1]).toHaveAttribute('aria-controls', 'custom-pane-id');
    expect(screen.getByText('Second')).toHaveAttribute('id', 'custom-pane-id');
  });

  it('passes props returned from getHandleProps to handles', () => {
    render(
      <Splitter
        {...defaultProps}
        getHandleProps={(index) => ({
          'aria-label': `Resize pane ${index + 1}`,
          className: 'custom-handle',
          role: 'button',
        })}
      />
    );
    const handle = screen.getByRole('separator', { name: 'Resize pane 1' });
    expect(handle).toHaveClass('custom-handle');
    expect(handle).toHaveClass('mantine-Splitter-handle');
  });

  it('resizes panes with keyboard on a handle', () => {
    const ref = createRef<UseSplitterReturnValue>();
    render(
      <Splitter splitterRef={ref}>
        <Splitter.Pane defaultSize={50} min={20} max={70}>
          Left
        </Splitter.Pane>
        <Splitter.Pane defaultSize={50}>Right</Splitter.Pane>
      </Splitter>
    );

    const handle = screen.getByRole('separator');

    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(ref.current!.sizes).toEqual([51, 49]);

    fireEvent.keyDown(handle, { key: 'ArrowLeft', shiftKey: true });
    expect(ref.current!.sizes).toEqual([41, 59]);

    fireEvent.keyDown(handle, { key: 'ArrowDown' });
    expect(ref.current!.sizes).toEqual([41, 59]);

    fireEvent.keyDown(handle, { key: 'Home' });
    expect(ref.current!.sizes).toEqual([20, 80]);

    fireEvent.keyDown(handle, { key: 'End' });
    expect(ref.current!.sizes).toEqual([70, 30]);
    expect(handle).toHaveAttribute('aria-valuenow', '70');
  });

  it('collapses collapsible pane with Enter and hides its content', () => {
    const onCollapseChange = jest.fn();
    render(
      <Splitter onCollapseChange={onCollapseChange}>
        <Splitter.Pane defaultSize={30} min={10} collapsible>
          Sidebar
        </Splitter.Pane>
        <Splitter.Pane defaultSize={70}>Content</Splitter.Pane>
      </Splitter>
    );

    const handle = screen.getByRole('separator');
    fireEvent.keyDown(handle, { key: 'Enter' });

    expect(onCollapseChange).toHaveBeenLastCalledWith(0, true);
    expect(screen.getByText('Sidebar')).toHaveAttribute('data-collapsed');
    expect(screen.getByText('Sidebar')).toHaveAttribute('inert');
    expect(screen.getByText('Content')).not.toHaveAttribute('inert');

    fireEvent.keyDown(handle, { key: 'Enter' });
    expect(onCollapseChange).toHaveBeenLastCalledWith(0, false);
    expect(screen.getByText('Sidebar')).not.toHaveAttribute('data-collapsed');
    expect(screen.getByText('Sidebar')).not.toHaveAttribute('inert');
  });

  it('moves focus from a collapsing pane to the handle that can reopen it', async () => {
    const ref = createRef<UseSplitterReturnValue>();
    render(
      <Splitter splitterRef={ref} getHandleProps={() => ({ 'aria-label': 'Outline' })}>
        <Splitter.Pane defaultSize={35} collapsible>
          <button type="button" onClick={() => ref.current!.collapse(0)}>
            Hide outline
          </button>
        </Splitter.Pane>
        <Splitter.Pane defaultSize={65}>Draft</Splitter.Pane>
      </Splitter>
    );

    const handle = screen.getByRole('separator', { name: 'Outline' });
    screen.getByRole('button').focus();
    await userEvent.keyboard('{Enter}');
    expect(handle).toHaveFocus();
    expect(handle).toHaveAttribute('aria-valuenow', '0');

    await userEvent.keyboard('{Enter}');
    expect(handle).toHaveFocus();
    expect(handle).toHaveAttribute('aria-valuenow', '35');
    await userEvent.tab({ shift: true });
    expect(screen.getByRole('button')).toHaveFocus();
  });

  it('recovers focus when a controlled trailing pane becomes zero without collapsing', () => {
    const layout = (sizes: number[]) => (
      <Splitter sizes={sizes}>
        <Splitter.Pane defaultSize={35}>Outline</Splitter.Pane>
        <Splitter.Pane defaultSize={65}>
          <button type="button">Hide draft</button>
        </Splitter.Pane>
      </Splitter>
    );
    const { rerender } = render(layout([35, 65]));
    screen.getByRole('button').focus();
    rerender(layout([100, 0]));
    expect(screen.getByRole('separator')).toHaveFocus();
  });

  it('preserves focus on rejection and respects app focus when the size is committed later', () => {
    const ref = createRef<UseSplitterReturnValue>();
    const onSizeChange = jest.fn();
    const layout = (sizes: number[]) => (
      <Splitter sizes={sizes} splitterRef={ref} onSizeChange={onSizeChange}>
        <Splitter.Pane defaultSize={35} collapsible>
          <button type="button">Hide outline</button>
        </Splitter.Pane>
        <Splitter.Pane defaultSize={65}>
          <input aria-label="Draft" />
        </Splitter.Pane>
      </Splitter>
    );
    const { rerender } = render(layout([35, 65]));
    const button = screen.getByRole('button');
    button.focus();
    act(() => ref.current!.collapse(0));
    expect(onSizeChange).toHaveBeenCalledWith([0, 100]);
    expect(button).toHaveFocus();

    const draft = screen.getByRole('textbox');
    draft.focus();
    rerender(layout([0, 100]));
    expect(draft).toHaveFocus();
  });

  it('tries the other handle when the nearest one cannot take focus', () => {
    const ref = createRef<UseSplitterReturnValue>();
    render(
      <Splitter splitterRef={ref}>
        <Splitter.Pane defaultSize={20}>Outline</Splitter.Pane>
        <Splitter.Pane defaultSize={50} collapsible>
          <input aria-label="Draft" />
        </Splitter.Pane>
        <Splitter.Pane defaultSize={30}>Log</Splitter.Pane>
      </Splitter>
    );
    const [previous, next] = screen.getAllByRole('separator');
    jest.spyOn(next, 'focus').mockImplementation(() => {});
    screen.getByRole('textbox').focus();
    act(() => ref.current!.collapse(1));
    expect(previous).toHaveFocus();
  });

  it('skips a disabled handle next to the pane losing focus', () => {
    const ref = createRef<UseSplitterReturnValue>();
    render(
      <Splitter splitterRef={ref} getHandleProps={(index) => ({ disabled: index === 1 })}>
        <Splitter.Pane defaultSize={20}>Outline</Splitter.Pane>
        <Splitter.Pane defaultSize={50} collapsible>
          <input aria-label="Draft" />
        </Splitter.Pane>
        <Splitter.Pane defaultSize={30}>Log</Splitter.Pane>
      </Splitter>
    );

    screen.getByRole('textbox').focus();
    act(() => ref.current!.collapse(1));
    expect(screen.getAllByRole('separator')[0]).toHaveFocus();
  });

  it('collapses and expands panes with splitterRef', () => {
    const ref = createRef<UseSplitterReturnValue>();
    const onCollapseChange = jest.fn();
    render(
      <Splitter splitterRef={ref} onCollapseChange={onCollapseChange}>
        <Splitter.Pane defaultSize={50}>Left</Splitter.Pane>
        <Splitter.Pane defaultSize={50} collapsible>
          Right
        </Splitter.Pane>
      </Splitter>
    );

    act(() => ref.current!.collapse(1));
    expect(ref.current!.collapsed).toEqual([false, true]);
    expect(onCollapseChange).toHaveBeenLastCalledWith(1, true);
    expect(screen.getByText('Right')).toHaveAttribute('inert');

    act(() => ref.current!.expand(1));
    expect(ref.current!.collapsed).toEqual([false, false]);
    expect(onCollapseChange).toHaveBeenLastCalledWith(1, false);
    expect(screen.getByText('Right')).not.toHaveAttribute('inert');
  });

  it('makes a non-collapsible pane at size 0 inert without marking it collapsed', () => {
    const ref = createRef<UseSplitterReturnValue>();
    render(
      <Splitter splitterRef={ref}>
        <Splitter.Pane defaultSize={50}>Left</Splitter.Pane>
        <Splitter.Pane defaultSize={50}>Right</Splitter.Pane>
      </Splitter>
    );

    act(() => ref.current!.setSizes([100, 0]));
    expect(ref.current!.collapsed).toEqual([false, false]);
    expect(screen.getByText('Right')).toHaveAttribute('inert');
    expect(screen.getByText('Right')).not.toHaveAttribute('data-collapsed');
  });

  it('renders a pane added at runtime with its default size', () => {
    function Harness({ withThird }: { withThird: boolean }) {
      return (
        <Splitter>
          <Splitter.Pane defaultSize={30}>First</Splitter.Pane>
          <Splitter.Pane defaultSize={30}>Second</Splitter.Pane>
          {withThird && <Splitter.Pane defaultSize={40}>Third</Splitter.Pane>}
        </Splitter>
      );
    }

    const { rerender } = render(<Harness withThird={false} />);
    rerender(<Harness withThird />);
    expect(screen.getByText('Third')).toHaveStyle({ flexBasis: '40%' });
    expect(screen.getAllByRole('separator')).toHaveLength(2);
    rerender(<Harness withThird={false} />);
    expect(screen.getByText('First')).toHaveStyle({ flexBasis: '30%' });
    expect(screen.getByText('Second')).toHaveStyle({ flexBasis: '30%' });
  });
});
