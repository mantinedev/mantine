import { RefObject } from 'react';
import { useDatesDropdownContext } from '../../components/PickerInputBase/DatesDropdown.context';
import { DateStringValue } from '../../types';
import { usePendingPageFocus } from './use-pending-page-focus';

interface PendingControlFocus {
  direction: 'up' | 'down' | 'left' | 'right';
  levelIndex: number | 'last';
  cellIndex: number | 'last';
}

interface UsePendingControlFocusInput {
  controlsRef: RefObject<HTMLButtonElement[][][]>;
  gridKey: string;

  /** Value that changes when the displayed period changes, focus is applied only after it has changed */
  period: DateStringValue;
}

function resolveIndex(index: number | 'last', length: number) {
  return index === 'last' ? length - 1 : Math.min(index, length - 1);
}

function isAvailable(node: HTMLElement) {
  return (
    node?.isConnected &&
    !node.matches(':disabled, [data-disabled], [aria-disabled="true"]') &&
    (!node.hasAttribute('data-outside') || node.tabIndex === 0) &&
    !node.closest('[hidden], [data-hidden], [inert], [aria-hidden="true"]') &&
    node.checkVisibility?.({ visibilityProperty: true }) !== false
  );
}

export function focusOrRedirect(node: HTMLElement, options?: FocusOptions) {
  if (!isAvailable(node)) {
    return false;
  }

  const root = node.getRootNode() as Document | ShadowRoot;
  const before = root.activeElement ?? node.ownerDocument.activeElement;
  let moved = false;
  const onFocus = (event: Event) => {
    moved ||= root.activeElement === event.target;
  };

  root.addEventListener('focus', onFocus, true);
  try {
    node.focus(options);
    const active = root.activeElement ?? node.ownerDocument.activeElement;
    return (
      active === node ||
      moved ||
      (active !== null && active !== before && active !== node.ownerDocument.body)
    );
  } finally {
    root.removeEventListener('focus', onFocus, true);
  }
}

export function usePendingControlFocus({ controlsRef, ...page }: UsePendingControlFocusInput) {
  const dropdown = useDatesDropdownContext();

  const onAccept = (request: PendingControlFocus, owner: HTMLElement) => {
    const controls = controlsRef.current;
    if (!controls?.length) {
      return;
    }

    const { direction, cellIndex } = request;
    const forward = direction === 'right' || direction === 'down';
    const vertical = direction === 'up' || direction === 'down';
    const levelIndex = resolveIndex(request.levelIndex, controls.length);
    const entered = forward
      ? controls.slice(levelIndex)
      : controls.slice(0, levelIndex + 1).reverse();
    const lane: HTMLElement[] = entered.flatMap((rows) => {
      const cells =
        vertical && typeof cellIndex === 'number'
          ? rows.flatMap((row) => row[cellIndex] ?? [])
          : rows.flat();
      return forward ? cells : cells.reverse();
    });

    if (
      lane.some((node) => focusOrRedirect(node)) ||
      dropdown.preventFocus ||
      (owner !== owner.ownerDocument.body && isAvailable(owner))
    ) {
      return;
    }

    const cells = controls.flat(2);
    const calendar = cells.find((node) => node.isConnected)?.closest('[data-calendar]');
    const headers = Array.from(
      calendar?.querySelectorAll<HTMLElement>(
        'button[data-direction], button[data-level-control], select[data-select="year"]'
      ) ?? []
    ).filter((node) => node.closest('[data-calendar]') === calendar && node.tabIndex === 0);
    const reverse = forward ? 'previous' : 'next';
    const fallbacks = new Set([
      ...entered.flat(2),
      headers.find((node) => node.dataset.direction === reverse),
      ...headers.filter((node) => node.dataset.direction),
      headers[levelIndex],
      ...headers,
      ...cells,
    ]);

    for (const node of fallbacks) {
      if (node?.tabIndex === 0 && !lane.includes(node) && focusOrRedirect(node)) {
        return;
      }
    }
  };

  return usePendingPageFocus({ ...page, onAccept });
}
