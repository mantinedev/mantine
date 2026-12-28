import { RefObject } from 'react';
import { focusOrRedirect } from '../../../hooks/use-pending-control-focus/use-pending-control-focus';
import { usePendingPageFocus } from '../../../hooks/use-pending-control-focus/use-pending-page-focus';
import { DateStringValue } from '../../../types';

interface UsePagerFocusInput {
  rootRef: RefObject<HTMLDivElement | null>;
  date: DateStringValue;
  preventFocus?: boolean;
  getTargets?: (root: HTMLElement, button: HTMLButtonElement) => Iterable<HTMLElement>;
}

const targets = [
  'button[data-level-control]',
  'button[data-direction]',
  'table[role="grid"] td > button[tabindex="0"]',
  '[data-native-level-select] > select',
];

function* getCalendarTargets(root: HTMLElement, button: HTMLButtonElement) {
  const column = button.closest(
    '[data-month-level], [data-year-level], [data-quarter-level], [data-decade-level]'
  );

  for (const scope of column ? [column, root] : [root]) {
    for (const selector of targets) {
      for (const target of scope.querySelectorAll<HTMLElement>(selector)) {
        if (target.closest('[data-calendar]') === root) {
          yield target;
        }
      }
    }
  }
}

export function usePagerFocus({
  rootRef,
  date,
  preventFocus,
  getTargets = getCalendarTargets,
}: UsePagerFocusInput) {
  const { requestFocus, cancelOnBlur } = usePendingPageFocus<HTMLButtonElement | undefined>({
    period: date,
    gridKey: preventFocus ? 'disabled' : 'pager',
    onAccept: (button) => {
      const root = rootRef.current;
      if (!button?.disabled || !root?.contains(button)) {
        return;
      }

      for (const target of getTargets(root, button)) {
        if (target.tabIndex >= 0 && focusOrRedirect(target, { preventScroll: true })) {
          return;
        }
      }
    },
  });

  const requestPagerFocus = (
    event: React.MouseEvent<HTMLButtonElement> | undefined,
    nextDate: DateStringValue
  ) => {
    const button =
      !preventFocus && event?.detail === 0 && !event.defaultPrevented
        ? event.currentTarget
        : undefined;
    requestFocus(button, nextDate, button);
  };

  return { requestPagerFocus, cancelOnBlur };
}
