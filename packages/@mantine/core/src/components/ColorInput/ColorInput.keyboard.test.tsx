import { createRef, useState } from 'react';
import { act, fireEvent } from '@testing-library/react';
import { createPortal } from 'react-dom';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { useForm } from '@mantine/form';
import { render, screen, userEvent } from '@mantine-tests/core';
import { MantineProvider } from '../../core';
import { ColorPicker } from '../ColorPicker';
import { ColorInput } from './ColorInput';

const palette = {
  label: 'Color',
  disallowInput: true,
  withEyeDropper: false,
  withPicker: false,
  defaultValue: '#ff0000',
  swatches: ['#00ff00', '#ff0000'],
};

describe('@mantine/core/ColorInput picker keyboard access', () => {
  it.each([false, true])(
    'enters at either end and leaves ordinary field Tab native (withinPortal=%s)',
    async (withinPortal) => {
      const ref = createRef<HTMLInputElement>();
      const onChange = jest.fn();
      const onBlur = jest.fn();
      const onFocus = jest.fn();
      const { container } = render(
        <>
          <input aria-label="Before" />
          <ColorInput
            {...palette}
            ref={ref}
            onChange={onChange}
            onBlur={onBlur}
            onFocus={onFocus}
            popoverProps={{ withinPortal, hideDetached: false, transitionProps: { duration: 0 } }}
          />
          <input aria-label="After" />
        </>,
        undefined,
        { env: 'default' }
      );
      await userEvent.tab();
      await userEvent.tab();
      const input = screen.getByLabelText('Color');
      expect(ref.current).toBe(input);
      const green = screen.getByRole('button', { name: '#00ff00' });
      const red = screen.getByRole('button', { current: true });
      const dropdown = green.closest('.mantine-ColorInput-dropdown')!;
      expect(document.getElementById(input.getAttribute('aria-controls')!)).toBe(dropdown);
      expect(input).not.toHaveAttribute('aria-expanded');
      expect(container.contains(green)).toBe(!withinPortal);
      expect(green).toHaveAttribute('tabindex', '-1');
      expect(fireEvent.keyDown(input, { key: 'ArrowDown' })).toBe(false);
      expect(green).toHaveFocus();
      expect(input).toHaveAttribute('aria-controls', dropdown.id);
      expect(red).toHaveAttribute('aria-current', 'true');
      expect(onBlur).toHaveBeenCalledTimes(1);
      await userEvent.tab();
      expect(red).toHaveFocus();
      await userEvent.tab();
      expect(input).toHaveFocus();
      expect(onFocus).toHaveBeenCalledTimes(2);
      await userEvent.keyboard('{ArrowUp}');
      expect(red).toHaveFocus();
      await userEvent.tab({ shift: true });
      expect(green).toHaveFocus();
      await userEvent.tab({ shift: true });
      expect(input).toHaveFocus();
      expect(onChange).not.toHaveBeenCalled();
      await userEvent.tab({ shift: true });
      expect(screen.getByLabelText('Before')).toHaveFocus();
      expect(green).not.toBeInTheDocument();
      expect(input).not.toHaveAttribute('aria-controls');
      expect(onChange.mock.calls).toEqual([['#ff0000']]);
      await userEvent.tab();
      await userEvent.tab();
      expect(screen.getByLabelText('After')).toHaveFocus();
      expect(screen.queryByRole('button')).toBeNull();
    }
  );

  it('links each field to its own picker only while controls are available', () => {
    const fields = (disabled: boolean) => (
      <>
        <ColorInput
          {...palette}
          attributes={{ swatch: { disabled } }}
          popoverProps={{ opened: true }}
        />
        <ColorInput
          label="Tint"
          disallowInput
          withEyeDropper={false}
          popoverProps={{ opened: true }}
        />
      </>
    );
    const { rerender } = render(fields(false));
    const color = screen.getByLabelText('Color');
    const tint = screen.getByLabelText('Tint');
    const picker = (input: HTMLElement) =>
      document.getElementById(input.getAttribute('aria-controls')!);
    const swatches = screen
      .getByRole('button', { name: '#00ff00' })
      .closest('.mantine-ColorInput-dropdown');
    const channels = screen
      .getByRole('slider', { name: 'Hue' })
      .closest('.mantine-ColorInput-dropdown');
    expect(picker(color)).toBe(swatches);
    expect(picker(tint)).toBe(channels);
    rerender(fields(true));
    expect(color).not.toHaveAttribute('aria-controls');
    expect(picker(tint)).toBe(channels);
    rerender(fields(false));
    expect(picker(color)).toBe(swatches);
  });

  it('uses only unique, valid dropdown IDs and preserves caller relationships', () => {
    const field = (id: string, controls?: string) => (
      <>
        <div id="other" />
        <ColorInput
          {...palette}
          aria-controls={controls}
          popoverProps={{ opened: true, attributes: { dropdown: { id } } }}
        />
      </>
    );
    const { rerender } = render(field('picker'));
    const input = screen.getByLabelText('Color');
    expect(input).toHaveAttribute('aria-controls', 'picker');
    rerender(field('other'));
    expect(input).not.toHaveAttribute('aria-controls');
    rerender(field('two ids'));
    expect(input).not.toHaveAttribute('aria-controls');
    rerender(field('next', 'other'));
    expect(input).toHaveAttribute('aria-controls', 'other');
    rerender(field('next', ''));
    expect(input).toHaveAttribute('aria-controls', '');
    rerender(field('next'));
    expect(input).toHaveAttribute('aria-controls', 'next');
  });

  it('does not reuse an existing ID when the popover base conflicts', () => {
    const field = (id: string, conflict = false) => (
      <>
        <div id="taken-dropdown" />
        <ColorInput {...palette} popoverProps={{ opened: true, id }} />
        {conflict && <div id="unique-dropdown">Other content</div>}
      </>
    );
    const { rerender } = render(field('taken'));
    const input = screen.getByLabelText('Color');
    expect(document.querySelectorAll('#taken-dropdown')).toHaveLength(1);
    expect(input).not.toHaveAttribute('aria-controls');
    rerender(field('unique'));
    expect(input).toHaveAttribute('aria-controls', 'unique-dropdown');
    rerender(field('unique', true));
    expect(input).not.toHaveAttribute('aria-controls');
    expect(document.getElementById('unique-dropdown')).toBe(screen.getByText('Other content'));
    rerender(field('unique'));
    expect(input).toHaveAttribute('aria-controls', 'unique-dropdown');
  });

  it('tracks picker availability when a portal target or its controls become inert', async () => {
    const target = document.body.appendChild(document.createElement('div'));
    try {
      const { unmount } = render(
        <ColorInput
          {...palette}
          swatches={['#ff0000']}
          popoverProps={{
            opened: true,
            withinPortal: true,
            portalProps: { target },
            hideDetached: false,
            transitionProps: { duration: 0 },
          }}
        />,
        undefined,
        { env: 'default' }
      );
      const input = screen.getByLabelText('Color');
      const swatch = screen.getByRole('button', { name: '#ff0000' });
      const dropdown = swatch.closest<HTMLDivElement>('.mantine-ColorInput-dropdown')!;
      expect(target).toContainElement(dropdown);
      expect(input).toHaveAttribute('aria-controls', dropdown.id);
      for (const element of [target, swatch]) {
        await act(async () => element.setAttribute('inert', ''));
        expect(input).not.toHaveAttribute('aria-controls');
        await act(async () => element.removeAttribute('inert'));
        expect(input).toHaveAttribute('aria-controls', dropdown.id);
      }
      unmount();
    } finally {
      target.remove();
    }
  });

  it('avoids conflicting picker IDs when two fields open with the same popover base', () => {
    const { rerender } = render(
      <>
        <ColorInput {...palette} popoverProps={{ opened: true, id: 'shared' }} />
        <ColorInput {...palette} label="Other" popoverProps={{ opened: true, id: 'shared' }} />
      </>
    );
    expect(document.querySelectorAll('#shared-dropdown').length).toBeLessThan(2);
    for (const input of document.querySelectorAll('input[aria-controls]')) {
      expect(document.getElementById(input.getAttribute('aria-controls')!)).toBe(
        input.closest('.mantine-ColorInput-wrapper')!.querySelector('.mantine-ColorInput-dropdown')
      );
    }
    rerender(<ColorInput {...palette} popoverProps={{ opened: true, id: 'shared' }} />);
    expect(screen.getByLabelText('Color')).toHaveAttribute('aria-controls', 'shared-dropdown');
  });

  it('waits for the portaled picker to mount after hydration', async () => {
    const ui = (
      <MantineProvider>
        <ColorInput
          {...palette}
          popoverProps={{
            opened: true,
            withinPortal: true,
            hideDetached: false,
            transitionProps: { duration: 0 },
          }}
        />
      </MantineProvider>
    );
    const container = document.body.appendChild(document.createElement('div'));
    let root: ReturnType<typeof hydrateRoot> | undefined;
    try {
      container.innerHTML = renderToString(ui);
      const input = container.querySelector('input')!;
      expect(input).not.toHaveAttribute('aria-controls');
      await act(async () => {
        root = hydrateRoot(container, ui);
      });
      expect(container.querySelector('input')).toBe(input);
      const dropdown = screen
        .getByRole('button', { name: '#00ff00' })
        .closest('.mantine-ColorInput-dropdown');
      expect(document.getElementById(input.getAttribute('aria-controls')!)).toBe(dropdown);
    } finally {
      act(() => root?.unmount());
      container.remove();
    }
  });

  it('keeps slider keyboard handling and traverses localized channels and swatches', async () => {
    const onChangeEnd = jest.fn();
    render(<ColorInput {...palette} withPicker format="rgba" onChangeEnd={onChangeEnd} />, {
      components: { ColorPicker: ColorPicker.extend({ defaultProps: { hueLabel: 'Farbton' } }) },
    });
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('slider', { name: 'Saturation and brightness' })).toHaveFocus();
    await userEvent.tab();
    const hue = screen.getByRole('slider', { name: 'Farbton' });
    expect(hue).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    expect(hue).toHaveAttribute('aria-valuenow', '18.118');
    expect(onChangeEnd.mock.calls).toEqual([['rgba(255, 77, 0, 1)']]);
    await userEvent.tab();
    expect(screen.getByRole('slider', { name: 'Opacity' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: '#00ff00' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(screen.getByRole('slider', { name: 'Opacity' })).toHaveFocus();
  });

  it.each(['remove', 'disable'])(
    'recovers a focused swatch on %s without a change',
    async (action) => {
      const onChange = jest.fn();
      const onChangeEnd = jest.fn();
      const field = (updated: boolean) => (
        <ColorInput
          {...palette}
          withPicker
          onChange={onChange}
          onChangeEnd={onChangeEnd}
          swatches={updated && action === 'remove' ? [] : palette.swatches}
          attributes={{ swatch: { disabled: updated && action === 'disable' } }}
        />
      );
      const { rerender } = render(field(false));
      await userEvent.tab();
      await userEvent.keyboard('{ArrowUp}');
      expect(screen.getByRole('button', { current: true })).toHaveFocus();
      rerender(field(true));
      const input = screen.getByLabelText('Color');
      expect(input).toHaveFocus();
      expect(input).toHaveValue('#ff0000');
      await userEvent.keyboard('{ArrowUp}');
      expect(screen.getByRole('slider', { name: 'Hue' })).toHaveFocus();
      expect(onChange).not.toHaveBeenCalled();
      expect(onChangeEnd).not.toHaveBeenCalled();
    }
  );

  it.each(['empty', 'readOnly', 'closed'])(
    'returns from a picker that becomes %s',
    async (mode) => {
      const onChange = jest.fn();
      const field = (updated: boolean) => (
        <ColorInput
          {...palette}
          onChange={onChange}
          swatches={updated && mode === 'empty' ? [] : palette.swatches}
          readOnly={updated && mode === 'readOnly'}
          popoverProps={mode === 'closed' ? { opened: !updated } : undefined}
        />
      );
      const { rerender } = render(field(false));
      await userEvent.tab();
      await userEvent.keyboard('{ArrowUp}');
      expect(screen.getByRole('button', { current: true })).toHaveFocus();
      rerender(field(true));
      expect(screen.getByLabelText('Color')).toHaveFocus();
      expect(screen.queryByRole('button')).toBeNull();
      expect(onChange).not.toHaveBeenCalled();
    }
  );

  it('does not take focus back from a caller when the swatches disappear', async () => {
    const field = (updated: boolean) => (
      <>
        <ColorInput
          {...palette}
          withPicker
          popoverProps={{ opened: true }}
          swatches={updated ? [] : palette.swatches}
        />
        <input aria-label="After" />
      </>
    );
    const { rerender } = render(field(false));
    await userEvent.tab();
    await userEvent.keyboard('{ArrowUp}');
    expect(screen.getByRole('button', { current: true })).toHaveFocus();
    const after = screen.getByLabelText('After');
    act(() => after.focus());
    rerender(field(true));
    expect(after).toHaveFocus();
  });

  it('keeps a controlled picker closed when an outside press moves focus', async () => {
    const onFocus = jest.fn();
    const onBlur = jest.fn();
    const onChange = jest.fn();
    function Example() {
      const [opened, setOpened] = useState(false);
      return (
        <>
          <ColorInput
            {...palette}
            onFocus={() => {
              setOpened(true);
              onFocus();
            }}
            onBlur={onBlur}
            onChange={onChange}
            popoverProps={{ opened, onChange: setOpened, transitionProps: { duration: 0 } }}
          />
          <input aria-label="After" />
        </>
      );
    }
    render(<Example />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: '#00ff00' })).toHaveFocus();
    const after = screen.getByLabelText('After');
    await userEvent.click(after);
    expect(after).toHaveFocus();
    expect(screen.queryByRole('button')).toBeNull();
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(onBlur).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each(['controlled', 'uncontrolled'] as const)(
    'retains blur validation when leaving the picker without choosing a color (%s)',
    async (mode) => {
      function Example() {
        const form = useForm({
          mode,
          initialValues: { color: '' },
          validateInputOnBlur: true,
          validate: { color: (color) => (color ? null : 'Choose a color') },
        });
        return (
          <>
            <ColorInput {...palette} {...form.getInputProps('color')} />
            <input aria-label="After" />
          </>
        );
      }
      render(<Example />);
      const input = screen.getByLabelText('Color');
      await userEvent.tab();
      await userEvent.keyboard('{ArrowDown}');
      expect(screen.getByRole('button', { name: '#00ff00' })).toHaveFocus();
      expect(input).toHaveAccessibleDescription('Choose a color');
      await userEvent.click(screen.getByLabelText('After'));
      expect(screen.getByLabelText('After')).toHaveFocus();
      expect(input).toHaveValue('');
      expect(input).toHaveAccessibleDescription('Choose a color');
      expect(input).toHaveAttribute('aria-invalid', 'true');
    }
  );

  it.each([true, false])(
    'handles an invalid value before picker entry (fixOnBlur=%s)',
    async (fixOnBlur) => {
      const events: string[] = [];
      render(
        <ColorInput
          {...palette}
          defaultValue="invalid"
          fixOnBlur={fixOnBlur}
          onChange={(color) => events.push(`change:${color}`)}
          onBlur={(event) => events.push(`blur:${event.currentTarget.tagName}`)}
        />
      );
      await userEvent.tab();
      await userEvent.keyboard('{ArrowDown}');
      const swatch = screen.getByRole('button', { name: '#00ff00' });
      expect(swatch).toHaveFocus();
      expect(screen.getByLabelText('Color')).toHaveValue(fixOnBlur ? '' : 'invalid');
      act(() => swatch.blur());
      expect(events).toEqual(fixOnBlur ? ['change:', 'blur:INPUT'] : ['blur:INPUT']);
    }
  );

  it('does not reopen after temporarily disabling the field during a selection', async () => {
    const onChange = jest.fn();
    const field = (disabled: boolean) => (
      <>
        <ColorInput {...palette} disabled={disabled} onChange={onChange} />
        <input aria-label="After" />
      </>
    );
    const { rerender } = render(field(false));
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(screen.getByRole('button', { current: true })).toHaveFocus();
    rerender(field(true));
    const after = screen.getByLabelText('After');
    act(() => after.focus());
    rerender(field(false));
    expect(after).toHaveFocus();
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByLabelText('Color')).toHaveValue('#00ff00');
    expect(onChange.mock.calls).toEqual([['#00ff00']]);
  });

  it('returns focus after rendering the selected value', async () => {
    const focusedValues: string[] = [];
    render(
      <ColorInput
        {...palette}
        closeOnColorSwatchClick
        onFocus={(event) => focusedValues.push(event.currentTarget.value)}
      />
    );
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(screen.getByLabelText('Color')).toHaveFocus();
    expect(focusedValues).toEqual(['#ff0000', '#00ff00']);
  });

  it.each(['onChange', 'onChangeEnd'])(
    'keeps a selection when %s moves focus to another field',
    async (callback) => {
      const changes: string[] = [];
      const after = createRef<HTMLInputElement>();
      render(
        <>
          <ColorInput
            {...palette}
            closeOnColorSwatchClick
            onChange={(value) => {
              changes.push(value);
              if (callback === 'onChange') {
                after.current?.focus();
              }
            }}
            onChangeEnd={() => {
              if (callback === 'onChangeEnd') {
                after.current?.focus();
              }
            }}
          />
          <input ref={after} />
        </>
      );
      await userEvent.tab();
      await userEvent.keyboard('{ArrowDown}{Enter}');
      expect(after.current).toHaveFocus();
      expect(changes).toEqual(['#00ff00']);
      expect(screen.getByLabelText('Color')).toHaveValue('#00ff00');
    }
  );

  it('keeps a portaled picker usable when the input is in a shadow root', async () => {
    const host = document.body.appendChild(document.createElement('div'));
    const shadow = host.attachShadow({ mode: 'open' });
    const onChange = jest.fn();
    try {
      render(
        createPortal(
          <ColorInput
            {...palette}
            withPicker
            onChange={onChange}
            popoverProps={{
              withinPortal: true,
              hideDetached: false,
              transitionProps: { duration: 0 },
            }}
          />,
          shadow
        ),
        undefined,
        { env: 'default' }
      );
      const input = shadow.querySelector('input')!;
      act(() => input.focus());
      expect(input).not.toHaveAttribute('aria-controls');
      fireEvent.keyDown(input, { key: 'ArrowDown' });
      const slider = screen.getByRole('slider', { name: 'Saturation and brightness' });
      expect(slider).toHaveFocus();
      await userEvent.keyboard('{ArrowLeft}');
      expect(slider).toHaveFocus();
      await userEvent.tab({ shift: true });
      expect(shadow.activeElement).toBe(input);
      expect(input).not.toHaveValue('#ff0000');
      expect(onChange).toHaveBeenCalledTimes(1);
    } finally {
      host.remove();
    }
  });

  it('leaves a slider that becomes aria-disabled and skips it on re-entry', async () => {
    const field = (disabled: boolean) => (
      <ColorInput
        {...palette}
        withPicker
        attributes={{ saturation: { 'aria-disabled': disabled } }}
      />
    );
    const { rerender } = render(field(false));
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('slider', { name: 'Saturation and brightness' })).toHaveFocus();
    rerender(field(true));
    expect(screen.getByLabelText('Color')).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('slider', { name: 'Hue' })).toHaveFocus();
  });

  it.each([
    [false, '[Space]'],
    [true, '{Enter}'],
  ] as const)('uses native activation with closeOnColorSwatchClick=%s', async (close, key) => {
    const calls: string[] = [];
    const onDismiss = jest.fn();
    const onChange = jest.fn();
    render(
      <ColorInput
        {...palette}
        format="rgba"
        swatches={['#0000ff80']}
        closeOnColorSwatchClick={close}
        onChange={(value) => calls.push(value)}
        onChangeEnd={(value) => calls.push(value)}
        popoverProps={{ onDismiss, onChange }}
      />
    );
    await userEvent.tab();
    const button = screen.getByRole('button');
    await userEvent.keyboard(`{ArrowDown}${key}`);
    const input = screen.getByLabelText('Color');
    expect(input).toHaveValue('#0000ff80');
    expect(calls).toEqual(['#0000ff80', 'rgba(0, 0, 255, 0.5)']);
    expect(close ? input : button).toHaveFocus();
    expect(button.isConnected).toBe(!close);
    expect(onDismiss).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each(['tree', 'legacy'] as const)('leaves Escape to Popover (%s)', async (dismissMode) => {
    const onDismiss = jest.fn();
    const onChange = jest.fn();
    const onValueChange = jest.fn();
    render(
      <ColorInput
        {...palette}
        onChange={onValueChange}
        popoverProps={{ dismissMode, onDismiss, onChange }}
      />
    );
    await userEvent.tab();
    await userEvent.keyboard('{ArrowUp}{Escape}');
    const input = screen.getByLabelText('Color');
    expect(input).toHaveFocus();
    expect(screen.queryByRole('button')).toBeNull();
    expect(onChange.mock.calls).toEqual([[false]]);
    expect(onDismiss.mock.calls).toEqual([['escape-key']]);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(fireEvent.keyDown(input, { key: 'ArrowDown' })).toBe(true);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('respects controlled visibility, disabled Escape and a rejected choice', async () => {
    const onDismiss = jest.fn();
    const field = (opened: boolean) => (
      <ColorInput
        {...palette}
        value="#ff0000"
        closeOnColorSwatchClick
        popoverProps={{ opened, keepMounted: true, closeOnEscape: false, onDismiss }}
      />
    );
    const { rerender } = render(field(false));
    await userEvent.tab();
    const input = screen.getByLabelText('Color');
    expect(fireEvent.keyDown(input, { key: 'ArrowUp' })).toBe(true);
    expect(input).toHaveFocus();
    expect(input).not.toHaveAttribute('aria-controls');
    rerender(field(true));
    await userEvent.keyboard('{ArrowDown}{Escape}');
    expect(screen.getByRole('button', { name: '#00ff00' })).toHaveFocus();
    expect(onDismiss).not.toHaveBeenCalled();
    await userEvent.keyboard('{Enter}');
    expect(input).toHaveValue('#ff0000');
    expect(screen.getByRole('button', { current: true })).toHaveAccessibleName('#ff0000');
    expect(input).toHaveAttribute('aria-controls');
    rerender(field(false));
    expect(input).not.toHaveAttribute('aria-controls');
  });

  it('returns from an initially controlled-open picker without forcing it closed', async () => {
    const onChange = jest.fn();
    const onDismiss = jest.fn();
    const onValueChange = jest.fn();
    render(
      <>
        <ColorInput
          {...palette}
          fixOnBlur={false}
          onChange={onValueChange}
          popoverProps={{ opened: true, onChange, onDismiss }}
        />
        <input aria-label="After" />
      </>
    );
    await userEvent.tab();
    await userEvent.keyboard('{ArrowUp}{Escape}');
    expect(screen.getByLabelText('Color')).toHaveFocus();
    expect(screen.getByLabelText('Color')).toHaveAttribute('aria-controls');
    expect(screen.getByRole('button', { current: true })).toBeVisible();
    expect(onChange.mock.calls).toEqual([[false]]);
    expect(onDismiss.mock.calls).toEqual([['escape-key']]);
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: '#00ff00' })).toHaveFocus();
    act(() => screen.getByLabelText('After').focus());
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('does not take over navigation from an explicit Popover focus trap', () => {
    render(<ColorInput {...palette} popoverProps={{ opened: true, trapFocus: true }} />);
    const input = screen.getByLabelText('Color');
    act(() => input.focus());
    expect(input).not.toHaveAttribute('aria-controls');
    expect(fireEvent.keyDown(input, { key: 'ArrowDown' })).toBe(true);
    expect(input).toHaveFocus();
  });

  it.each([false, true])(
    'keeps direct focus on a swatch from an editable field (withinPortal=%s)',
    async (withinPortal) => {
      const onChange = jest.fn();
      const onChangeEnd = jest.fn();
      const onBlur = jest.fn();
      render(
        <>
          <ColorInput
            {...palette}
            disallowInput={false}
            onChange={onChange}
            onChangeEnd={onChangeEnd}
            onBlur={onBlur}
            popoverProps={{ withinPortal, hideDetached: false, transitionProps: { duration: 0 } }}
          />
          <input aria-label="After" />
        </>,
        undefined,
        { env: 'default' }
      );
      await userEvent.tab();
      const input = screen.getByLabelText('Color');
      const green = screen.getByRole('button', { name: '#00ff00' });
      act(() => green.focus());
      expect(green).toHaveFocus();
      expect(onBlur).toHaveBeenCalledTimes(1);
      expect(onChange).not.toHaveBeenCalled();
      await userEvent.keyboard('{Enter}');
      expect(green).toHaveFocus();
      expect(input).toHaveValue('#00ff00');
      expect(onChange.mock.calls).toEqual([['#00ff00']]);
      expect(onChangeEnd.mock.calls).toEqual([['#00ff00']]);
      await userEvent.tab();
      expect(screen.getByRole('button', { name: '#ff0000' })).toHaveFocus();
      await userEvent.tab();
      expect(input).toHaveFocus();
      expect(input).not.toHaveAttribute('aria-controls');
      await userEvent.tab();
      expect(screen.getByLabelText('After')).toHaveFocus();
      expect(green).not.toBeInTheDocument();
    }
  );

  it.each([false, true])(
    'keeps the editable picker open when focus passes through the dropdown (withinPortal=%s)',
    async (withinPortal) => {
      const onChange = jest.fn();
      const onBlur = jest.fn();
      render(
        <ColorInput
          {...palette}
          disallowInput={false}
          onChange={onChange}
          onBlur={onBlur}
          popoverProps={{ withinPortal, hideDetached: false, transitionProps: { duration: 0 } }}
        />,
        undefined,
        { env: 'default' }
      );
      await userEvent.tab();
      const green = screen.getByRole('button', { name: '#00ff00' });
      const dropdown = green.closest<HTMLDivElement>('.mantine-ColorInput-dropdown')!;
      act(() => dropdown.focus());
      expect(dropdown).toHaveFocus();
      act(() => green.focus());
      expect(green).toHaveFocus();
      expect(onBlur).toHaveBeenCalledTimes(1);
      await userEvent.keyboard('{Escape}');
      expect(screen.getByLabelText('Color')).toHaveFocus();
      expect(dropdown).not.toBeInTheDocument();
      expect(onChange).not.toHaveBeenCalled();
    }
  );

  it('corrects an invalid edit on direct picker entry and returns after selection', async () => {
    const onChange = jest.fn();
    render(
      <ColorInput {...palette} disallowInput={false} closeOnColorSwatchClick onChange={onChange} />
    );
    await userEvent.tab();
    const input = screen.getByLabelText('Color');
    fireEvent.change(input, { target: { value: '#ff0000z' } });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    const green = screen.getByRole('button', { name: '#00ff00' });
    act(() => green.focus());
    expect(input).toHaveValue('#ff0000');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(green).toHaveFocus();
    await userEvent.keyboard('[Space]');
    expect(onChange.mock.calls).toEqual([['#ff0000z'], ['#ff0000'], ['#00ff00']]);
    expect(input).toHaveFocus();
    expect(green).not.toBeInTheDocument();
  });

  it('returns to the editable field on Escape even if the picker stays open', async () => {
    const onDismiss = jest.fn();
    render(
      <ColorInput label="Color" withEyeDropper={false} popoverProps={{ opened: true, onDismiss }} />
    );
    await userEvent.tab();
    const hue = screen.getByRole('slider', { name: 'Hue' });
    act(() => hue.focus());
    expect(hue).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(onDismiss.mock.calls).toEqual([['escape-key']]);
    expect(screen.getByLabelText('Color')).toHaveFocus();
    expect(hue).toBeVisible();
  });

  it.each(['swatch', 'dropdown'])(
    'closes an unavailable editable picker on %s focus',
    async (target) => {
      render(
        <ColorInput
          {...palette}
          disallowInput={false}
          attributes={{ swatch: { 'aria-disabled': true } }}
        />
      );
      await userEvent.tab();
      const green = screen.getByRole('button', { name: '#00ff00' });
      const dropdown = green.closest<HTMLDivElement>('.mantine-ColorInput-dropdown')!;
      act(() => (target === 'swatch' ? green : dropdown).focus());
      expect(green).not.toBeInTheDocument();
    }
  );

  it.each(['click', 'focus', 'blur'] as const)(
    'does not write an unchanged value on external %s after an internal focus transfer',
    async (exit) => {
      const onChange = jest.fn();
      const onBlur = jest.fn();
      render(
        <>
          <ColorInput {...palette} onChange={onChange} onBlur={onBlur} />
          <input aria-label="After" />
        </>
      );
      await userEvent.tab();
      const green = screen.getByRole('button', { name: '#00ff00' });
      const after = screen.getByLabelText('After');
      act(() => green.focus());
      expect(green).toHaveFocus();
      expect(onChange).not.toHaveBeenCalled();
      if (exit === 'click') {
        await userEvent.click(after);
      } else {
        act(() => (exit === 'focus' ? after.focus() : green.blur()));
      }
      expect(exit === 'blur' ? document.body : after).toHaveFocus();
      expect(onBlur).toHaveBeenCalledTimes(1);
      expect(onChange).not.toHaveBeenCalled();
      expect(green).not.toBeInTheDocument();
    }
  );

  it('honors cancellation, modifiers, composition, repeat and pointer selection', async () => {
    const onKeyDown = jest.fn((event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
      }
    });
    const onChange = jest.fn();
    render(<ColorInput {...palette} onKeyDown={onKeyDown} onChange={onChange} />);
    await userEvent.tab();
    const input = screen.getByLabelText('Color');
    await userEvent.keyboard('{ArrowDown}');
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    for (const prop of ['altKey', 'metaKey', 'ctrlKey', 'shiftKey', 'isComposing', 'repeat']) {
      expect(fireEvent.keyDown(input, { key: 'ArrowUp', [prop]: true })).toBe(true);
    }
    expect(input).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: '#00ff00' }));
    expect(input).toHaveFocus();
    expect(onChange.mock.calls).toEqual([['#00ff00']]);
  });

  it.each([{ disallowInput: false }, { readOnly: true }, { swatches: [] }])(
    'does not take navigation keys for %j',
    async (props) => {
      render(<ColorInput {...palette} {...props} />);
      await userEvent.tab();
      const input = screen.getByLabelText('Color');
      expect(input).not.toHaveAttribute('aria-controls');
      for (const key of ['ArrowDown', 'ArrowUp']) {
        expect(fireEvent.keyDown(input, { key })).toBe(true);
        expect(input).toHaveFocus();
      }
    }
  );
});
