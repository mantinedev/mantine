import { useState } from 'react';
import { act, fireEvent } from '@testing-library/react';
import { flushSync } from 'react-dom';
import { render, screen, userEvent } from '@mantine-tests/core';
import { Autocomplete } from '../Autocomplete';
import { HoverCard } from '../HoverCard';
import { Popover, PopoverProps } from './Popover';

function Nested(props: Partial<PopoverProps>) {
  return (
    <Popover defaultOpened hideDetached={false} transitionProps={{ duration: 0 }} {...props}>
      <Popover.Target>
        <button type="button">Parent</button>
      </Popover.Target>
      <Popover.Dropdown data-testid="parent">
        <Autocomplete
          label="Library"
          data={['React', 'Vue']}
          comboboxProps={{ hideDetached: false }}
        />
      </Popover.Dropdown>
    </Popover>
  );
}

describe('@mantine/core/Popover nested dismissal', () => {
  it('does not dismiss twice when a child handles Escape before the document listener', async () => {
    function Child() {
      const [opened, setOpened] = useState(true);
      return (
        <Popover opened={opened} hideDetached={false} transitionProps={{ duration: 0 }}>
          <Popover.Target>
            <input
              aria-label="Child"
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  flushSync(() => setOpened(false));
                }
              }}
            />
          </Popover.Target>
          <Popover.Dropdown>Child content</Popover.Dropdown>
        </Popover>
      );
    }

    render(
      <Popover defaultOpened hideDetached={false} transitionProps={{ duration: 0 }}>
        <Popover.Target>
          <button type="button">Parent</button>
        </Popover.Target>
        <Popover.Dropdown>
          <Child />
        </Popover.Dropdown>
      </Popover>,
      undefined,
      { env: 'default' }
    );
    await userEvent.click(screen.getByRole('textbox'));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByText('Child content')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });
  it('ignores a disabled child with opened state when dismissing its parent', async () => {
    render(
      <Popover defaultOpened hideDetached={false} transitionProps={{ duration: 0 }}>
        <Popover.Target>
          <button type="button">Parent</button>
        </Popover.Target>
        <Popover.Dropdown>
          <Popover opened disabled>
            <Popover.Target>
              <button type="button">Child</button>
            </Popover.Target>
            <Popover.Dropdown>Hidden</Popover.Dropdown>
          </Popover>
        </Popover.Dropdown>
      </Popover>,
      undefined,
      { env: 'default' }
    );
    await userEvent.click(document.body);
    expect(screen.queryByText('Child')).not.toBeInTheDocument();
  });
  it.each([false, true])('selects a portaled option with capture=%s', async (capture) => {
    const dismiss = jest.fn();
    render(<Nested clickOutsideCapture={capture} onDismiss={dismiss} />, undefined, {
      env: 'default',
    });
    const input = screen.getByRole('combobox');
    await userEvent.click(input);
    const option = screen.getByRole('option', { name: 'React' });
    expect(screen.getByTestId('parent')).not.toContainElement(option);
    await userEvent.click(option);
    expect(input).toHaveValue('React');
    expect(dismiss).not.toHaveBeenCalled();
    await userEvent.click(document.body);
    expect(dismiss).toHaveBeenCalledTimes(1);
  });

  it('dismisses only the inner dropdown on the first Escape from the input', async () => {
    render(<Nested />, undefined, { env: 'default' });
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
    expect(screen.getByTestId('parent')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByTestId('parent')).not.toBeInTheDocument();
  });

  it('excludes descendant portals from custom outside events', async () => {
    render(<Nested clickOutsideEvents={['mouseup']} />, undefined, { env: 'default' });
    await userEvent.click(screen.getByRole('combobox'));
    fireEvent.mouseUp(screen.getByRole('option', { name: 'Vue' }));
    await act(async () => {
      fireEvent.mouseDown(document.body);
    });
    expect(screen.getByTestId('parent')).toBeInTheDocument();
    fireEvent.mouseUp(document.body);
    expect(screen.queryByTestId('parent')).not.toBeInTheDocument();
  });

  it('can use DOM-only outside detection', async () => {
    render(<Nested dismissMode="legacy" />, undefined, { env: 'default' });
    await userEvent.click(screen.getByRole('combobox'));
    fireEvent.mouseDown(screen.getByRole('option', { name: 'Vue' }));
    expect(screen.queryByTestId('parent')).not.toBeInTheDocument();
  });

  it('treats focus in a portaled child iframe as inside its ancestors', async () => {
    const dismiss = jest.fn();
    render(
      <Popover
        defaultOpened
        onDismiss={dismiss}
        hideDetached={false}
        transitionProps={{ duration: 0 }}
      >
        <Popover.Target>
          <button type="button">Parent</button>
        </Popover.Target>
        <Popover.Dropdown>
          <Popover defaultOpened hideDetached={false} transitionProps={{ duration: 0 }}>
            <Popover.Target>
              <button type="button">Child</button>
            </Popover.Target>
            <Popover.Dropdown>
              <iframe title="Child frame" />
            </Popover.Dropdown>
          </Popover>
        </Popover.Dropdown>
      </Popover>,
      undefined,
      { env: 'default' }
    );
    await act(async () => {
      screen.getByTitle('Child frame').focus();
      window.dispatchEvent(new FocusEvent('blur'));
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(dismiss).not.toHaveBeenCalled();
    expect(screen.getByTitle('Child frame')).toHaveFocus();
  });

  it('keeps unrelated roots open on Escape inside another popover', async () => {
    render(
      <>
        <Nested closeOnClickOutside={false} />
        <Nested closeOnClickOutside={false} />
      </>,
      undefined,
      { env: 'default' }
    );
    const [first, second] = screen.getAllByTestId('parent');
    fireEvent.keyDown(first, { key: 'Escape' });
    expect(first).not.toBeInTheDocument();
    expect(second).toBeInTheDocument();
  });

  it('lets Escape reach an ancestor from a portaled child that does not dismiss on Escape', async () => {
    render(
      <Popover defaultOpened hideDetached={false} transitionProps={{ duration: 0 }}>
        <Popover.Target>
          <button type="button">Parent</button>
        </Popover.Target>
        <Popover.Dropdown>
          <Popover
            defaultOpened
            closeOnEscape={false}
            hideDetached={false}
            transitionProps={{ duration: 0 }}
          >
            <Popover.Target>
              <button type="button">Child</button>
            </Popover.Target>
            <Popover.Dropdown>
              <button type="button">Inside</button>
            </Popover.Dropdown>
          </Popover>
        </Popover.Dropdown>
      </Popover>,
      undefined,
      { env: 'default' }
    );
    await userEvent.click(screen.getByRole('button', { name: 'Inside' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('dismisses hover content on Escape without moving focus', async () => {
    render(
      <>
        <input aria-label="Outside" />
        <HoverCard transitionProps={{ duration: 0 }}>
          <HoverCard.Target>
            <button type="button">Hover</button>
          </HoverCard.Target>
          <HoverCard.Dropdown>Hint</HoverCard.Dropdown>
        </HoverCard>
      </>
    );
    const outside = screen.getByRole('textbox');
    await userEvent.click(outside);
    await userEvent.hover(screen.getByRole('button'));
    expect(screen.getByText('Hint')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByText('Hint')).not.toBeInTheDocument();
    expect(outside).toHaveFocus();
  });

  it('dismisses a nested Popover from its focused trigger before its parent', async () => {
    render(
      <Popover defaultOpened hideDetached={false} transitionProps={{ duration: 0 }}>
        <Popover.Target>
          <button type="button">Parent</button>
        </Popover.Target>
        <Popover.Dropdown>
          <Popover hideDetached={false} transitionProps={{ duration: 0 }}>
            <Popover.Target>
              <button type="button">Child</button>
            </Popover.Target>
            <Popover.Dropdown>Child content</Popover.Dropdown>
          </Popover>
        </Popover.Dropdown>
      </Popover>,
      undefined,
      { env: 'default' }
    );
    await userEvent.click(screen.getByRole('button', { name: 'Child' }));
    expect(screen.getByText('Child content')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByText('Child content')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Child' })).toBeInTheDocument();
  });
});
