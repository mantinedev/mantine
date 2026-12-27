import { Suspense, useEffect, useState } from 'react';
import { act } from '@testing-library/react';
import { flushSync } from 'react-dom';
import { render, screen, userEvent } from '@mantine-tests/core';
import { Spotlight } from './Spotlight';
import { createSpotlightStore, SpotlightStore } from './spotlight.store';

const rootProps = {
  forceOpened: true,
  withinPortal: false,
  transitionProps: { duration: 0 },
  closeOnActionTrigger: false,
};

const labels = ['Atlas', 'Beacon', 'Cobalt'];

function renderActions() {
  const store = createSpotlightStore();
  const onAction = jest.fn();
  const view = (items: string[]) => (
    <Spotlight
      {...rootProps}
      store={store}
      actions={items.map((label) => ({ id: label, label, onClick: () => onAction(label) }))}
    />
  );
  const { rerender } = render(view(labels));
  const setActions = async (items: string[]) => {
    await act(async () => rerender(view(items)));
  };

  return { store, onAction, setActions, input: screen.getByRole('combobox') };
}

function expectSelected(store: SpotlightStore, label: string) {
  const option = screen.getByRole('option', { selected: true });
  expect(option).toHaveAccessibleName(label);
  expect(option).toHaveAttribute('data-selected', 'true');
  expect(screen.getByRole('combobox')).toHaveAttribute('aria-activedescendant', option.id);
  expect(store.getState().selected).toBe(screen.getAllByRole('option').indexOf(option));
  expect(store.getState().selectedActionId).toBe(option.id);
}

function expectNoSelection(store: SpotlightStore) {
  expect(screen.getByRole('combobox')).not.toHaveAttribute('aria-activedescendant');
  expect(screen.queryByRole('option', { selected: true })).toBeNull();
  expect(store.getState()).toMatchObject({ selected: -1, selectedActionId: null });
}

describe('@mantine/spotlight/Spotlight action identity', () => {
  it.each([
    { items: ['Beacon', 'Cobalt'], key: 'ArrowDown', next: 'Cobalt' },
    { items: ['Atlas', 'Delta', 'Beacon', 'Cobalt'], key: 'ArrowDown', next: 'Cobalt' },
    { items: ['Cobalt', 'Atlas', 'Beacon'], key: 'ArrowUp', next: 'Atlas' },
  ])(
    'keeps the active action and navigates from its new position in $items',
    async ({ items, key, next }) => {
      const { store, input, onAction, setActions } = renderActions();
      await userEvent.type(input, '{ArrowDown}{ArrowDown}');
      const beacon = screen.getByRole('option', { name: 'Beacon' });

      await setActions(items);
      expect(input).toHaveAttribute('aria-activedescendant', beacon.id);
      expectSelected(store, 'Beacon');

      await userEvent.keyboard(`{Enter}{${key}}{Enter}`);
      expectSelected(store, next);
      expect(onAction.mock.calls).toEqual([['Beacon'], [next]]);
    }
  );

  it('clears a removed action instead of selecting its replacement', async () => {
    const { store, input, onAction, setActions } = renderActions();
    await userEvent.type(input, '{ArrowDown}{ArrowDown}');
    await setActions(['Atlas', 'Delta', 'Cobalt']);
    expectNoSelection(store);

    await userEvent.keyboard('{Enter}{ArrowDown}{Enter}');
    expectSelected(store, 'Atlas');
    expect(onAction.mock.calls).toEqual([['Atlas']]);
  });

  it('discards the active action when the list unmounts and stays unselected on refill', async () => {
    const { store, input, setActions } = renderActions();
    await userEvent.type(input, '{ArrowDown}');
    await setActions([]);
    expect(input).not.toHaveAttribute('aria-controls');
    expectNoSelection(store);

    await setActions(labels);
    expect(input).toHaveAttribute('aria-controls', screen.getByRole('listbox').id);
    expectNoSelection(store);
  });

  it('discards the old highlight when the mounted list changes stores', async () => {
    const firstStore = createSpotlightStore();
    const secondStore = createSpotlightStore();
    const onClick = jest.fn();
    const view = (store: SpotlightStore) => (
      <Spotlight
        {...rootProps}
        store={store}
        actions={[{ id: 'atlas', label: 'Atlas', onClick }]}
      />
    );
    const { rerender } = render(view(firstStore));
    await userEvent.type(screen.getByRole('combobox'), '{ArrowDown}');
    expectSelected(firstStore, 'Atlas');

    rerender(view(secondStore));
    await userEvent.keyboard('{Enter}');
    expect(onClick).not.toHaveBeenCalled();
    expectNoSelection(secondStore);
    expect(firstStore.getState().selected).toBe(-1);
  });

  it('does not activate a stale action after Suspense hides and reveals the list', async () => {
    const store = createSpotlightStore();
    const onClick = jest.fn();
    const pending = new Promise(() => {});
    function Action({ suspended }: { suspended: boolean }) {
      if (suspended) {
        throw pending;
      }

      return <Spotlight.Action label="Atlas" onClick={onClick} />;
    }

    const view = (suspended: boolean) => (
      <Spotlight.Root {...rootProps} store={store}>
        <Spotlight.Search />
        <Suspense fallback="Loading">
          <Spotlight.ActionsList>
            <Action suspended={suspended} />
          </Spotlight.ActionsList>
        </Suspense>
      </Spotlight.Root>
    );
    const { rerender } = render(view(false));
    await userEvent.type(screen.getByRole('combobox'), '{ArrowDown}');
    expectSelected(store, 'Atlas');
    rerender(view(true));
    expect(screen.getByRole('combobox')).not.toHaveAttribute('aria-controls');
    rerender(view(false));
    await userEvent.keyboard('{Enter}');
    expect(onClick).not.toHaveBeenCalled();
    expectNoSelection(store);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('navigates from a programmatically selected index without an action id', async () => {
    const { store, input, onAction } = renderActions();
    act(() => store.setState((state) => ({ ...state, selected: 1 })));
    await userEvent.type(input, '{ArrowDown}{Enter}');
    expectSelected(store, 'Cobalt');
    expect(onAction.mock.calls).toEqual([['Cobalt']]);
  });

  function renderGroup() {
    const store = createSpotlightStore();
    let reorder: () => void;

    function Group() {
      const [items, setItems] = useState(labels);
      useEffect(() => {
        reorder = () => setItems(['Cobalt', 'Atlas', 'Beacon']);
      }, []);

      return (
        <Spotlight.ActionsGroup label="Saved">
          {items.map((label) => (
            <Spotlight.Action
              key={label}
              label={label}
              onClick={() => setItems(items.filter((item) => item !== label))}
            />
          ))}
        </Spotlight.ActionsGroup>
      );
    }

    render(
      <Spotlight.Root {...rootProps} store={store}>
        <Spotlight.Search
          onKeyDown={(event) => {
            if (event.key === 'ArrowUp') {
              flushSync(reorder);
            }
          }}
        />
        <Spotlight.ActionsList>
          <Group />
        </Spotlight.ActionsList>
      </Spotlight.Root>
    );

    return store;
  }

  it('uses the new order when a nested group reorders during the same keydown', async () => {
    const store = renderGroup();
    await userEvent.type(screen.getByRole('combobox'), '{ArrowDown}{ArrowDown}{ArrowUp}');
    expectSelected(store, 'Atlas');
  });

  it('clears selection when an independently updated group removes its active action', async () => {
    const store = renderGroup();
    await userEvent.type(screen.getByRole('combobox'), '{ArrowDown}{Enter}');
    expect(screen.queryByRole('option', { name: 'Atlas' })).toBeNull();
    expectNoSelection(store);
    await userEvent.keyboard('{ArrowDown}');
    expectSelected(store, 'Beacon');
  });
});
