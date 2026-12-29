import { useRef } from 'react';
import { usePopoverContext } from '@mantine/core';
import { useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import { useTimePickerContext } from '../TimePicker.context';
import { AmPm, AmPmLabels } from '../utils/convert-hours/convert-hours';
import { TimeControl } from './TimeControl';

interface AmPmControlsListProps {
  field: HTMLElement | null;
  id: string;
  label: string | undefined;
  hasGroup: boolean;
  setGroup: (group: 'visible' | 'hidden' | null) => void;
  value: AmPm | null;
  onSelect: (value: AmPm) => void;
  isDisabled?: (value: AmPm) => boolean;
  labels: AmPmLabels;
}

function isExposed(element: Element) {
  return (
    !element.closest('[hidden], [inert], [aria-hidden="true"]') &&
    element.checkVisibility?.({ visibilityProperty: true }) !== false
  );
}

function isPeriodButton(button: Element, label: string, pressed: boolean) {
  return (
    button.matches('button') &&
    !button.matches('[role]:not([role="button"]), [aria-labelledby], [aria-label]') &&
    button.getAttribute('aria-pressed') === String(pressed) &&
    !!label.trim() &&
    button.textContent === label
  );
}

export function AmPmControlsList({
  field,
  id,
  label,
  hasGroup,
  setGroup,
  labels,
  value,
  onSelect,
  isDisabled,
}: AmPmControlsListProps) {
  const ctx = useTimePickerContext();
  const popover = usePopoverContext();
  const listRef = useRef<HTMLDivElement>(null);
  const listProps: React.ComponentProps<'div'> = ctx.getStyles('controlsList');
  const ref = useMergedRef(listRef, listProps.ref);
  const active =
    field &&
    popover.opened &&
    !popover.disabled &&
    !popover.referenceHidden &&
    !popover.trapFocus &&
    !popover.withRoles &&
    !['id', 'role', 'aria-label', 'aria-labelledby', 'aria-controls', 'title'].some(
      (key) => key in listProps
    );

  useIsomorphicEffect(() => () => setGroup(null), [setGroup]);

  useIsomorphicEffect(() => {
    const list = listRef.current;
    if (!active || !field || !list) {
      setGroup(null);
      return undefined;
    }

    const root = list.getRootNode() as Document | ShadowRoot;
    const selector = `[id=${JSON.stringify(id)}]`;
    const sync = () => {
      const buttons = Array.from(list.children);
      const eligible =
        field.isConnected &&
        list.isConnected &&
        field.getRootNode() === root &&
        list.getRootNode() === root &&
        (hasGroup ? list.id === id : !list.id) &&
        !Array.from(root.querySelectorAll(selector)).some((node) => node !== list) &&
        field.matches('input:not(:disabled):not([readonly])') &&
        !field.matches(
          '[role]:not([role="textbox"]), [list], [aria-labelledby], [aria-haspopup], [aria-readonly="true"]'
        ) &&
        !field.closest('[aria-disabled="true"]') &&
        field.getAttribute('aria-label') === label &&
        !list.closest('[aria-disabled="true"]') &&
        buttons.length === 2 &&
        buttons.some((button) => !button.matches(':disabled, [aria-disabled="true"]')) &&
        isPeriodButton(buttons[0], labels.am, value === 'am') &&
        isPeriodButton(buttons[1], labels.pm, value === 'pm');
      if (!eligible) {
        setGroup(null);
        return;
      }

      const visible = isExposed(field) && isExposed(list) && buttons.every(isExposed);
      setGroup(visible ? 'visible' : 'hidden');
    };

    sync();
    if (typeof MutationObserver === 'undefined') {
      return undefined;
    }
    const observer = new MutationObserver(sync);
    const attributeFilter = [
      'hidden',
      'inert',
      'aria-hidden',
      'aria-disabled',
      'disabled',
      'class',
      'style',
    ];
    for (const node of [field, list]) {
      for (let parent = node.parentElement; parent; parent = parent.parentElement) {
        observer.observe(parent, { attributeFilter });
      }
    }
    observer.observe(field, { attributes: true });
    observer.observe(list, {
      attributes: true,
      childList: true,
      subtree: true,
      characterData: true,
    });
    const affectsGroup = (node: Node) =>
      node.contains(list) ||
      node.contains(field) ||
      (node.nodeType === 1 &&
        ((node as Element).id === id || (node as Element).querySelector(selector)));
    const idObserver = new MutationObserver((mutations) => {
      if (
        mutations.some((mutation) =>
          mutation.type === 'attributes'
            ? mutation.oldValue === id || (mutation.target as Element).id === id
            : Array.from(mutation.addedNodes).some(affectsGroup) ||
              Array.from(mutation.removedNodes).some(affectsGroup)
        )
      ) {
        sync();
      }
    });
    idObserver.observe(root, {
      attributeFilter: ['id'],
      attributeOldValue: true,
      childList: true,
      subtree: true,
    });
    const view = field.ownerDocument.defaultView;
    view?.addEventListener('resize', sync);
    return () => {
      observer.disconnect();
      idObserver.disconnect();
      view?.removeEventListener('resize', sync);
    };
  });

  const controls = (['am', 'pm'] as const).map((amPm) => (
    <TimeControl
      key={amPm}
      value={labels[amPm]}
      active={value === amPm}
      disabled={isDisabled?.(amPm)}
      onSelect={() => onSelect(amPm)}
    />
  ));

  return (
    <div
      {...(active && hasGroup && { id, role: 'group', 'aria-label': label })}
      {...listProps}
      ref={ref}
    >
      {controls}
    </div>
  );
}

AmPmControlsList.displayName = '@mantine/dates/AmPmControlsList';
