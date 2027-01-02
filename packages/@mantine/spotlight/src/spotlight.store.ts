import { clamp } from '@mantine/hooks';
import { createStore, MantineStore, useStore } from '@mantine/store';

export interface SpotlightState {
  opened: boolean;
  selected: number;
  listId: string;
  query: string;
  selectedActionId: string | null;
  totalActionsCount: number | null;
}

export type SpotlightStore = MantineStore<SpotlightState>;

export const createSpotlightStore = () =>
  createStore<SpotlightState>({
    opened: false,
    selected: -1,
    selectedActionId: null,
    listId: '',
    query: '',
    totalActionsCount: null,
  });

export const useSpotlight = (store: SpotlightStore) => useStore(store);

export function updateSpotlightStateAction(
  update: (state: SpotlightState) => Partial<SpotlightState>,
  store: SpotlightStore
) {
  const state = store.getState();
  store.setState({ ...state, ...update(store.getState()) });
}

export function openSpotlightAction(store: SpotlightStore) {
  updateSpotlightStateAction(() => ({ opened: true, selected: -1, selectedActionId: null }), store);
}

export function closeSpotlightAction(store: SpotlightStore) {
  updateSpotlightStateAction(() => ({ opened: false }), store);
}

export function toggleSpotlightAction(store: SpotlightStore) {
  updateSpotlightStateAction(
    (state) =>
      state.opened ? { opened: false } : { opened: true, selected: -1, selectedActionId: null },
    store
  );
}

export function setSelectedAction(
  index: number,
  store: SpotlightStore,
  selectedActionId: string | null = null
) {
  store.setState((state) => ({ ...state, selected: index, selectedActionId }));
}

export function setSelectedActionId(selectedActionId: string | null, store: SpotlightStore) {
  store.setState((state) => ({ ...state, selectedActionId }));
}

export function setListId(id: string, store: SpotlightStore) {
  const state = store.getState();
  if (!id && state.totalActionsCount === null && state.selected !== -1) {
    clearActionSelection(getDomSelection(state).selected);
  }

  store.setState((state) => ({
    ...state,
    listId: id,
    ...(!id && state.totalActionsCount === null && { selected: -1, selectedActionId: null }),
  }));
}

export function setTotalActionsCount(totalActionsCount: number | null, store: SpotlightStore) {
  store.setState((state) => ({ ...state, totalActionsCount }));
}

function findElementById<T extends HTMLElement>(
  id: string,
  root: Document | ShadowRoot = document
): T | null {
  const element = root.getElementById(id);
  if (element) {
    return element as T;
  }

  const elements = root.querySelectorAll('*');
  for (let i = 0; i < elements.length; i += 1) {
    const shadowRoot = elements[i].shadowRoot;
    if (shadowRoot) {
      const shadowElement = findElementById<T>(id, shadowRoot);
      if (shadowElement) {
        return shadowElement;
      }
    }
  }

  return null;
}

function selectActionByCount(index: number, count: number, store: SpotlightStore): number {
  if (count <= 0) {
    setSelectedAction(-1, store, null);
    return -1;
  }

  const state = store.getState();
  const nextIndex = index === -1 ? count - 1 : index === count ? 0 : index;
  const selectedIndex = clamp(nextIndex, 0, count - 1);
  const selectedActionId = selectedIndex === state.selected ? state.selectedActionId : null;
  setSelectedAction(selectedIndex, store, selectedActionId);
  return selectedIndex;
}

function clearActionSelection(action: HTMLButtonElement | undefined) {
  action?.removeAttribute('data-selected');
  action?.setAttribute('aria-selected', 'false');
}

function getDomSelection(state: SpotlightState) {
  const list = state.listId ? findElementById(state.listId) : null;
  const actions = Array.from(list?.querySelectorAll<HTMLButtonElement>('[data-action]') ?? []);
  const index = actions.findIndex((action) => action.hasAttribute('data-selected'));
  const selected = actions[index];
  const currentIndex =
    state.selectedActionId === null
      ? state.selected
      : selected?.id === state.selectedActionId
        ? index
        : -1;

  return { actions, selected, currentIndex };
}

function syncSelectedAction(store: SpotlightStore) {
  const state = store.getState();
  if (state.totalActionsCount !== null || state.selected === -1) {
    return;
  }

  const { currentIndex } = getDomSelection(state);
  if (currentIndex !== state.selected) {
    setSelectedAction(currentIndex, store, currentIndex === -1 ? null : state.selectedActionId);
  }
}

function selectActionAt(store: SpotlightStore, getIndex: (current: number) => number) {
  const state = store.getState();

  if (state.totalActionsCount !== null) {
    return selectActionByCount(getIndex(state.selected), state.totalActionsCount, store);
  }

  const { actions, selected, currentIndex } = getDomSelection(state);
  const index = getIndex(currentIndex);
  const nextIndex = index === -1 ? actions.length - 1 : index === actions.length ? 0 : index;

  const selectedIndex = clamp(nextIndex, 0, actions.length - 1);
  const nextSelected = actions[selectedIndex];
  clearActionSelection(selected);
  nextSelected?.scrollIntoView({ block: 'nearest' });
  nextSelected?.setAttribute('data-selected', 'true');
  nextSelected?.setAttribute('aria-selected', 'true');
  setSelectedAction(selectedIndex, store, nextSelected?.id || null);

  return selectedIndex;
}

export function selectAction(index: number, store: SpotlightStore): number {
  return selectActionAt(store, () => index);
}

export function selectNextAction(store: SpotlightStore) {
  return selectActionAt(store, (current) => current + 1);
}

export function selectPreviousAction(store: SpotlightStore) {
  return selectActionAt(store, (current) => current - 1);
}

export function triggerSelectedAction(store: SpotlightStore) {
  const state = store.getState();
  const actionsList = state.listId ? findElementById(state.listId) : null;
  const selected = actionsList?.querySelector<HTMLButtonElement>('[data-selected]');
  if (selected && (state.totalActionsCount !== null || selected.id === state.selectedActionId)) {
    selected.click();
  }
}

export function setQuery(query: string, store: SpotlightStore) {
  updateSpotlightStateAction(() => ({ query }), store);
  Promise.resolve().then(() => {
    selectAction(0, store);
  });
}

export function clearSpotlightState(
  { clearQuery }: { clearQuery: boolean | undefined },
  store: SpotlightStore
) {
  store.updateState((state) => ({
    ...state,
    selected: -1,
    selectedActionId: null,
    query: clearQuery ? '' : state.query,
  }));
}

export const spotlightActions = {
  open: openSpotlightAction,
  close: closeSpotlightAction,
  toggle: toggleSpotlightAction,
  updateState: updateSpotlightStateAction,
  setSelectedAction,
  setSelectedActionId,
  syncSelectedAction,
  setListId,
  setTotalActionsCount,
  selectAction,
  selectNextAction,
  selectPreviousAction,
  triggerSelectedAction,
  setQuery,
  clearSpotlightState,
};

export function createSpotlight() {
  const store = createSpotlightStore();
  const actions = {
    open: () => openSpotlightAction(store),
    close: () => closeSpotlightAction(store),
    toggle: () => toggleSpotlightAction(store),
  };

  return [store, actions] as const;
}

export const [spotlightStore, spotlight] = createSpotlight();
export const { open: openSpotlight, close: closeSpotlight, toggle: toggleSpotlight } = spotlight;
