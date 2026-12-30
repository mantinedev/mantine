import { act, createEvent, fireEvent } from '@testing-library/react';
import { createPortal } from 'react-dom';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { RadioGroup } from '../RadioGroup/RadioGroup';
import { RadioCard, RadioCardProps, RadioCardStylesNames } from './RadioCard';

const defaultProps: RadioCardProps = {};

describe('@mantine/core/RadioCard', () => {
  it.each(['disabled', 'hidden'])(
    'keeps a tab stop when a %s fieldset becomes available',
    async (state) => {
      const cards = (
        <RadioGroup name="delivery">
          <RadioCard value="one" />
          <RadioCard value="two" />
        </RadioGroup>
      );
      const { container } = render(
        <fieldset
          disabled={state === 'disabled'}
          style={{ visibility: state === 'hidden' ? 'hidden' : 'visible' }}
        >
          {cards}
        </fieldset>
      );
      const wrapper = container.querySelector('fieldset')!;
      await act(async () => {
        wrapper.disabled = false;
        wrapper.style.visibility = 'visible';
      });
      await userEvent.tab();
      expect(screen.getAllByRole('radio')[0]).toHaveFocus();
    }
  );

  it.each(['shipping', 'shipping"method'])('keeps a tab stop in each form for %s', (name) => {
    const group = (
      <RadioGroup name={name}>
        <RadioCard value="one" />
        <RadioCard value="two" />
      </RadioGroup>
    );
    render(
      <>
        <form>{group}</form>
        <form>{group}</form>
      </>
    );
    expect(screen.getAllByRole('radio').map((card) => card.tabIndex)).toEqual([0, -1, 0, -1]);
  });

  it('excludes hidden cards from the tab order and arrow navigation', async () => {
    render(
      <RadioGroup name="shipping">
        <RadioCard value="one" style={{ display: 'none' }} />
        <div style={{ display: 'none' }}>
          <RadioCard value="wrapped" />
        </div>
        <RadioCard value="two" />
        <RadioCard value="three" />
      </RadioGroup>
    );
    const [first, last] = screen.getAllByRole('radio');
    await userEvent.tab();
    expect(first).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    expect(last).toHaveFocus();
  });

  it.each(['hidden', 'inert', 'display'])(
    'skips a matching group in a branch suppressed by %s',
    async (state) => {
      const onChange = jest.fn();
      render(
        <form>
          <div
            hidden={state === 'hidden'}
            inert={state === 'inert'}
            style={{ display: state === 'display' ? 'none' : undefined }}
          >
            <RadioGroup name="delivery" onChange={onChange}>
              <RadioCard value="retired">Retired</RadioCard>
            </RadioGroup>
          </div>
          <RadioGroup name="delivery" onChange={onChange}>
            <RadioCard value="local">Local</RadioCard>
            <RadioCard value="express">Express</RadioCard>
          </RadioGroup>
        </form>
      );

      await userEvent.tab();
      expect(screen.getByText('Local')).toHaveFocus();
      await userEvent.keyboard(' {ArrowLeft}');
      expect(screen.getByText('Express')).toHaveFocus();
      expect(onChange.mock.calls).toEqual([['local'], ['express']]);
    }
  );

  it('moves the only tab stop when a separate group with the checked card is hidden and shown', async () => {
    const { container } = render(
      <form>
        <fieldset>
          <RadioGroup name="delivery" value="pickup">
            <RadioCard value="pickup">Pickup</RadioCard>
          </RadioGroup>
        </fieldset>
        <RadioGroup name="delivery">
          <RadioCard value="local">Local</RadioCard>
          <RadioCard value="express">Express</RadioCard>
        </RadioGroup>
      </form>
    );
    const wrapper = container.querySelector('fieldset')!;
    const local = screen.getByText('Local');
    expect(local.tabIndex).toBe(-1);
    await act(async () => {
      wrapper.hidden = true;
    });
    expect(local.tabIndex).toBe(0);
    await act(async () => {
      wrapper.hidden = false;
    });
    expect(local.tabIndex).toBe(-1);
    await userEvent.tab();
    expect(screen.getByText('Pickup')).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(local).toHaveFocus();
  });

  it('keeps tab entry and arrow selection inside the same shadow root', async () => {
    const host = document.body.appendChild(document.createElement('div'));
    const shadow = host.attachShadow({ mode: 'open' });
    const onChange = jest.fn();
    try {
      render(
        <>
          <RadioCard name="delivery" value="outside" onClick={onChange} />
          {createPortal(
            <RadioGroup name="delivery" onChange={onChange}>
              <RadioCard value="local">Local</RadioCard>
              <RadioCard value="express">Express</RadioCard>
            </RadioGroup>,
            shadow
          )}
        </>
      );
      const [local, express] = shadow.querySelectorAll('button');
      expect(local.tabIndex).toBe(0);
      expect(express.tabIndex).toBe(-1);
      local.focus();
      await act(async () => {
        fireEvent.keyDown(local, { code: 'ArrowLeft' });
      });
      expect(shadow.activeElement).toBe(express);
      expect(onChange.mock.calls).toEqual([['express']]);
    } finally {
      host.remove();
    }
  });

  it('updates both tab stops when an external form gains or loses its matching id', async () => {
    const { container } = render(
      <>
        <form />
        <RadioCard name="delivery" value="one" />
        <RadioCard name="delivery" value="two" form="order" />
      </>
    );
    const form = container.querySelector('form')!;
    const cards = screen.getAllByRole('radio');
    expect(cards.map((card) => card.tabIndex)).toEqual([0, -1]);
    await act(async () => {
      form.id = 'order';
    });
    expect(cards.map((card) => card.tabIndex)).toEqual([0, 0]);
    await act(async () => {
      form.removeAttribute('id');
    });
    expect(cards.map((card) => card.tabIndex)).toEqual([0, -1]);
  });

  it('hands off the tab stop when a CSS modifier hides the first card without resizing it', async () => {
    const group = (hidden: boolean) => (
      <RadioGroup name="delivery">
        <style>{'[data-retired] { visibility: hidden; }'}</style>
        <div data-retired={hidden || undefined}>
          <RadioCard value="one" />
        </div>
        <RadioCard value="two" />
      </RadioGroup>
    );
    const { rerender } = render(group(false));
    const cards = screen.getAllByRole('radio');
    expect(cards.map((card) => card.tabIndex)).toEqual([0, -1]);
    await act(async () => rerender(group(true)));
    expect(cards.map((card) => card.tabIndex)).toEqual([-1, 0]);
  });

  tests.axe([
    <RadioCard key="1">Label</RadioCard>,
    <RadioCard checked key="2">
      Label
    </RadioCard>,
  ]);

  tests.itSupportsSystemProps<RadioCardProps, RadioCardStylesNames>({
    component: RadioCard,
    props: defaultProps,
    varsResolver: true,
    children: true,
    displayName: '@mantine/core/RadioCard',
    stylesApiSelectors: ['card'],
  });

  it('sets aria-checked attribute based on checked prop', () => {
    const { rerender } = render(<RadioCard checked />);
    expect(screen.getByRole('radio')).toHaveAttribute('aria-checked', 'true');

    rerender(<RadioCard checked={false} />);
    expect(screen.getByRole('radio')).toHaveAttribute('aria-checked', 'false');
  });

  it('sets data-checked attribute based on checked prop', () => {
    const { rerender } = render(<RadioCard checked />);
    expect(screen.getByRole('radio')).toHaveAttribute('data-checked', 'true');

    rerender(<RadioCard checked={false} />);
    expect(screen.getByRole('radio')).not.toHaveAttribute('data-checked');
  });

  it('sets data-with-border attribute based on withBorder prop', () => {
    const { rerender } = render(<RadioCard withBorder />);
    expect(screen.getByRole('radio')).toHaveAttribute('data-with-border', 'true');

    rerender(<RadioCard withBorder={false} />);
    expect(screen.getByRole('radio')).not.toHaveAttribute('data-with-border');
  });

  it('handles arrow down keyboard navigation', () => {
    render(
      <div>
        <RadioCard name="test" value="1">
          Option 1
        </RadioCard>
        <RadioCard name="test" value="2">
          Option 2
        </RadioCard>
        <RadioCard name="test" value="3">
          Option 3
        </RadioCard>
      </div>
    );

    const radios = screen.getAllByRole('radio');
    radios[0].focus();

    const arrowDownEvent = createEvent.keyDown(radios[0], { code: 'ArrowDown' });
    fireEvent(radios[0], arrowDownEvent);

    expect(radios[1]).toHaveFocus();
  });

  it('handles arrow up keyboard navigation', () => {
    render(
      <div>
        <RadioCard name="test" value="1">
          Option 1
        </RadioCard>
        <RadioCard name="test" value="2">
          Option 2
        </RadioCard>
        <RadioCard name="test" value="3">
          Option 3
        </RadioCard>
      </div>
    );

    const radios = screen.getAllByRole('radio');
    radios[1].focus();

    const arrowUpEvent = createEvent.keyDown(radios[1], { code: 'ArrowUp' });
    fireEvent(radios[1], arrowUpEvent);

    expect(radios[0]).toHaveFocus();
  });

  it('wraps around when navigating with arrow down from last item', () => {
    render(
      <div>
        <RadioCard name="test" value="1">
          Option 1
        </RadioCard>
        <RadioCard name="test" value="2">
          Option 2
        </RadioCard>
      </div>
    );

    const radios = screen.getAllByRole('radio');
    radios[1].focus();

    const arrowDownEvent = createEvent.keyDown(radios[1], { code: 'ArrowDown' });
    fireEvent(radios[1], arrowDownEvent);

    expect(radios[0]).toHaveFocus();
  });

  it('wraps around when navigating with arrow up from first item', () => {
    render(
      <div>
        <RadioCard name="test" value="1">
          Option 1
        </RadioCard>
        <RadioCard name="test" value="2">
          Option 2
        </RadioCard>
      </div>
    );

    const radios = screen.getAllByRole('radio');
    radios[0].focus();

    const arrowUpEvent = createEvent.keyDown(radios[0], { code: 'ArrowUp' });
    fireEvent(radios[0], arrowUpEvent);

    expect(radios[1]).toHaveFocus();
  });

  it('integrates with RadioGroup context for value', () => {
    render(
      <RadioGroup value="2">
        <RadioCard value="1">Option 1</RadioCard>
        <RadioCard value="2">Option 2</RadioCard>
        <RadioCard value="3">Option 3</RadioCard>
      </RadioGroup>
    );

    const radios = screen.getAllByRole('radio');
    expect(radios[1]).toHaveAttribute('aria-checked', 'true');
    expect(radios[0]).toHaveAttribute('aria-checked', 'false');
    expect(radios[2]).toHaveAttribute('aria-checked', 'false');
  });

  it('integrates with RadioGroup context for name', () => {
    render(
      <RadioGroup name="group-name">
        <RadioCard value="1">Option 1</RadioCard>
        <RadioCard value="2">Option 2</RadioCard>
      </RadioGroup>
    );

    screen.getAllByRole('radio').forEach((radio) => {
      expect(radio).toHaveAttribute('name', 'group-name');
    });
  });

  it('calls RadioGroup onChange when clicked', () => {
    const spy = jest.fn();
    render(
      <RadioGroup value="1" onChange={spy}>
        <RadioCard value="1">Option 1</RadioCard>
        <RadioCard value="2">Option 2</RadioCard>
      </RadioGroup>
    );

    fireEvent.click(screen.getAllByRole('radio')[1]);
    expect(spy).toHaveBeenCalledWith('2');
  });

  it('skips disabled cards in arrow navigation', () => {
    const spy = jest.fn();
    render(
      <RadioGroup value="1" onChange={spy}>
        <RadioCard value="1">Option 1</RadioCard>
        <RadioCard value="2" disabled>
          Option 2
        </RadioCard>
        <RadioCard value="3">Option 3</RadioCard>
      </RadioGroup>
    );

    const radios = screen.getAllByRole('radio');
    radios[0].focus();
    fireEvent(radios[0], createEvent.keyDown(radios[0], { code: 'ArrowDown' }));

    expect(radios[2]).toHaveFocus();
    expect(spy).toHaveBeenCalledWith('3');
    expect(spy).not.toHaveBeenCalledWith('2');
  });

  it('disables all cards and blocks selection when Radio.Group is disabled', async () => {
    const spy = jest.fn();
    render(
      <RadioGroup disabled onChange={spy}>
        <RadioCard value="1">Option 1</RadioCard>
        <RadioCard value="2">Option 2</RadioCard>
      </RadioGroup>
    );

    const radios = screen.getAllByRole('radio');
    radios.forEach((radio) => {
      expect(radio).toBeDisabled();
      expect(radio).toHaveAttribute('data-disabled', 'true');
    });

    await userEvent.click(radios[1]);
    expect(spy).not.toHaveBeenCalled();
  });

  it('makes only the checked card a tab stop', () => {
    render(
      <RadioGroup value="2">
        <RadioCard value="1">Option 1</RadioCard>
        <RadioCard value="2">Option 2</RadioCard>
        <RadioCard value="3">Option 3</RadioCard>
      </RadioGroup>
    );

    const radios = screen.getAllByRole('radio');
    expect(radios.map((radio) => radio.tabIndex)).toEqual([-1, 0, -1]);
  });

  it('makes the first enabled card a tab stop when no card is checked', () => {
    render(
      <RadioGroup>
        <RadioCard value="1" disabled>
          Option 1
        </RadioCard>
        <RadioCard value="2">Option 2</RadioCard>
        <RadioCard value="3">Option 3</RadioCard>
      </RadioGroup>
    );

    const radios = screen.getAllByRole('radio');
    expect(radios.map((radio) => radio.tabIndex)).toEqual([-1, 0, -1]);
  });

  it('moves the tab stop to the newly selected card', async () => {
    render(
      <RadioGroup defaultValue="1">
        <RadioCard value="1">Option 1</RadioCard>
        <RadioCard value="2">Option 2</RadioCard>
      </RadioGroup>
    );

    const radios = screen.getAllByRole('radio');
    await userEvent.click(radios[1]);
    expect(radios.map((radio) => radio.tabIndex)).toEqual([-1, 0]);
  });

  it('selects first and last enabled cards with Home and End keys', () => {
    const spy = jest.fn();
    render(
      <RadioGroup value="2" onChange={spy}>
        <RadioCard value="1">Option 1</RadioCard>
        <RadioCard value="2">Option 2</RadioCard>
        <RadioCard value="3">Option 3</RadioCard>
        <RadioCard value="4" disabled>
          Option 4
        </RadioCard>
      </RadioGroup>
    );

    const radios = screen.getAllByRole('radio');
    radios[1].focus();
    fireEvent(radios[1], createEvent.keyDown(radios[1], { code: 'End' }));
    expect(radios[2]).toHaveFocus();
    expect(spy).toHaveBeenLastCalledWith('3');

    fireEvent(radios[2], createEvent.keyDown(radios[2], { code: 'Home' }));
    expect(radios[0]).toHaveFocus();
    expect(spy).toHaveBeenLastCalledWith('1');
  });
});
