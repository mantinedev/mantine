import { useEffectEvent, useId, useRef, useState } from 'react';
import { usePopoverContext } from '@mantine/core';
import { useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import { useTimePickerContext } from '../TimePicker.context';
import { padTime } from '../utils/pad-time/pad-time';
import type { TimeControl } from './TimeControl';

type GroupState = 'visible' | 'hidden' | null;
type Control = React.ReactElement<React.ComponentProps<typeof TimeControl>>;

export interface ControlGroup {
  fieldRef: React.RefObject<HTMLElement | null>;
  id: string;
  label: string;
  hasGroup: boolean;
  setGroup: (state: GroupState) => void;
}

export function useControlGroup(
  enabled: boolean,
  fieldRef: React.RefObject<HTMLElement | null>,
  label: string | undefined,
  fieldProps: React.AriaAttributes | undefined
) {
  const id = useId();
  const [state, setGroup] = useState<GroupState>(null);
  const group =
    enabled && label?.trim() && !('aria-controls' in (fieldProps ?? {}))
      ? { fieldRef, id, label, hasGroup: state !== null, setGroup }
      : null;

  return { group, fieldProps: group && state === 'visible' ? { 'aria-controls': id } : undefined };
}

function isExposed(element: Element) {
  return (
    !element.closest('[hidden], [inert], [aria-hidden="true"]') &&
    element.checkVisibility?.({ visibilityProperty: true }) !== false
  );
}

function isChoice(button: Element, control: Control) {
  const { active, value } = control.props;
  const label = typeof value === 'number' ? padTime(value) : value;
  return (
    button.matches('button') &&
    !button.matches('[role]:not([role="button"]), [aria-labelledby], [aria-label]') &&
    button.getAttribute('aria-pressed') === String(active) &&
    !!label.trim() &&
    button.textContent === label
  );
}

type IdListener = (records: MutationRecord[]) => void;
const idObservers = new WeakMap<Node, { observer: MutationObserver; listeners: Set<IdListener> }>();

function observeIds(root: Node, listener: IdListener) {
  let entry = idObservers.get(root);
  if (!entry) {
    const listeners = new Set<IdListener>();
    const observer = new MutationObserver((records) => listeners.forEach((sync) => sync(records)));
    observer.observe(root, {
      attributeFilter: ['id'],
      attributeOldValue: true,
      childList: true,
      subtree: true,
    });
    entry = { observer, listeners };
    idObservers.set(root, entry);
  }

  entry.listeners.add(listener);
  return () => {
    entry.listeners.delete(listener);
    if (entry.listeners.size === 0) {
      entry.observer.disconnect();
      idObservers.delete(root);
    }
  };
}

interface TimeControlGroupProps {
  group: ControlGroup | null;
  children: Control[];
}

export function TimeControlGroup({ group, children }: TimeControlGroupProps) {
  const ctx = useTimePickerContext();
  const popover = usePopoverContext();
  const listRef = useRef<HTMLDivElement>(null);
  const listProps: React.ComponentProps<'div'> = ctx.getStyles('controlsList');
  const ref = useMergedRef(listRef, listProps.ref);
  const active =
    group &&
    popover.opened &&
    !popover.disabled &&
    !popover.referenceHidden &&
    !popover.trapFocus &&
    !popover.withRoles &&
    children.some((control) => !control.props.disabled) &&
    !['id', 'role', 'aria-label', 'aria-labelledby', 'aria-controls', 'title'].some(
      (key) => key in listProps
    );

  const { fieldRef, id, label, hasGroup, setGroup } = group ?? {};
  const numeric = typeof children[0]?.props.value === 'number';
  const hasChoices = useEffectEvent(
    (buttons: Element[]) =>
      buttons.length === children.length &&
      buttons.some(
        (button, index) =>
          !children[index].props.disabled && !button.matches(':disabled, [aria-disabled="true"]')
      ) &&
      buttons.every((button, index) => isChoice(button, children[index]))
  );
  useIsomorphicEffect(() => () => setGroup?.(null), [setGroup]);

  useIsomorphicEffect(() => {
    const list = listRef.current;
    const field = fieldRef?.current;
    if (!active || !setGroup || !field || !list) {
      setGroup?.(null);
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
        (numeric
          ? field.getAttribute('role') === 'spinbutton'
          : !field.matches('[role]:not([role="textbox"])')) &&
        !field.matches('[list], [aria-labelledby], [aria-haspopup], [aria-readonly="true"]') &&
        !field.closest('[aria-disabled="true"]') &&
        field.getAttribute('aria-label') === label &&
        !list.closest('[aria-disabled="true"]') &&
        hasChoices(buttons);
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
    observer.observe(field, {
      attributeFilter: [
        ...attributeFilter,
        'aria-label',
        'aria-labelledby',
        'aria-haspopup',
        'aria-readonly',
        'list',
        'role',
        'readonly',
      ],
    });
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
    const stopObservingIds = observeIds(root, (mutations) => {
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
    const view = field.ownerDocument.defaultView;
    view?.addEventListener('resize', sync);
    return () => {
      observer.disconnect();
      stopObservingIds();
      view?.removeEventListener('resize', sync);
    };
  }, [active, fieldRef, id, label, hasGroup, setGroup, numeric]);

  return (
    <div
      {...(active && group?.hasGroup && { id: group.id, role: 'group', 'aria-label': group.label })}
      {...listProps}
      ref={ref}
    >
      {children}
    </div>
  );
}

TimeControlGroup.displayName = '@mantine/dates/TimeControlGroup';
