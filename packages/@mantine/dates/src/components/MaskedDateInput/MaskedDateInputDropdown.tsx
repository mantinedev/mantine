import { useRef, useState } from 'react';
import { Popover, usePopoverContext, useProps } from '@mantine/core';
import { useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import type { MaskedDateInputController } from './use-masked-date-input';

const spinFields = ['day', 'month', 'year', 'hours', 'minutes', 'seconds'] as const;
export type PresetControls = Partial<Record<(typeof spinFields)[number], string>>;

interface MaskedDateInputDropdownProps extends React.ComponentProps<typeof Popover.Dropdown> {
  canNavigate: boolean;
  contentClassName: string | undefined;
  group: HTMLDivElement | null;
  fields: MaskedDateInputController['refs'];
  setControls: React.Dispatch<React.SetStateAction<PresetControls>>;
}

function isAvailable(element: Element) {
  return (
    !element.matches(':disabled') &&
    !element.closest('[hidden], [inert], [aria-hidden="true"], [aria-disabled="true"]') &&
    element.checkVisibility?.({ visibilityProperty: true }) !== false
  );
}

function hasOtherId(root: Document | ShadowRoot | Element, id: string, dropdown: Element) {
  const escaped = globalThis.CSS?.escape?.(id);
  return Array.from(root.querySelectorAll(escaped ? `#${escaped}` : '[id]')).some(
    (node) => node !== dropdown && node.id === id
  );
}

export function MaskedDateInputDropdown({
  canNavigate,
  contentClassName,
  group,
  fields,
  setControls,
  ref,
  children,
  id,
  ...others
}: MaskedDateInputDropdownProps) {
  const ctx = usePopoverContext();
  const { id: requested } = useProps<Popover.DropdownProps, null>('PopoverDropdown', null, { id });
  const contentRef = useRef<HTMLDivElement>(null);
  const [dropdown, setDropdown] = useState<HTMLDivElement | null>(null);
  const owned = useRef<{ node: HTMLDivElement; id: string } | null>(null);
  const active =
    canNavigate &&
    ctx.opened &&
    !ctx.disabled &&
    !ctx.trapFocus &&
    !ctx.referenceHidden &&
    !ctx.withRoles;
  const canGenerate =
    !ctx.withRoles &&
    requested === undefined &&
    (!dropdown || !('id' in ctx.getStyles('dropdown')));
  const candidate = active && canGenerate ? ctx.getDropdownId() : undefined;

  useIsomorphicEffect(() => {
    const publish = (next: PresetControls) =>
      setControls((prev) =>
        spinFields.every((field) => prev[field] === next[field]) ? prev : next
      );
    const release = () => {
      const current = owned.current;
      if (current && current.node.id === current.id && (canGenerate || current.node !== dropdown)) {
        current.node.removeAttribute('id');
      }
      owned.current = null;
    };
    if (owned.current?.node !== dropdown || owned.current?.id !== candidate) {
      release();
    }
    if (!active || !dropdown || !group) {
      publish({});
      return;
    }

    const root = group.getRootNode() as Document | ShadowRoot;
    const sync = () => {
      if (owned.current && dropdown.id !== owned.current.id) {
        owned.current = null;
      }
      if (
        !group.isConnected ||
        !dropdown.isConnected ||
        group.getRootNode() !== root ||
        dropdown.getRootNode() !== root
      ) {
        release();
        publish({});
        return;
      }

      if (
        candidate &&
        !/\s/.test(candidate) &&
        !dropdown.hasAttribute('id') &&
        !root.getElementById(candidate)
      ) {
        dropdown.id = candidate;
        owned.current = { node: dropdown, id: candidate };
      }
      const target = dropdown.id;
      if (
        !target ||
        /\s/.test(target) ||
        root.getElementById(target) !== dropdown ||
        hasOtherId(root, target, dropdown)
      ) {
        release();
        publish({});
        return;
      }

      const preset = dropdown.querySelector('[data-preset][tabindex="0"]');
      const rootElement = contentRef.current?.firstElementChild;
      const list = rootElement?.firstElementChild;
      if (
        !rootElement?.matches('[data-layout="default"]') ||
        !list?.matches('[data-layout="default"]') ||
        !preset?.matches('button') ||
        preset.parentElement !== list ||
        !isAvailable(preset)
      ) {
        publish({});
        return;
      }

      const next: PresetControls = {};
      for (const field of spinFields) {
        const input = fields[field].current;
        if (
          input &&
          group.contains(input) &&
          input.type === 'text' &&
          input.matches('[role="spinbutton"]:not([list])') &&
          !input.readOnly &&
          isAvailable(input)
        ) {
          next[field] = target;
        }
      }
      publish(next);
    };

    sync();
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
    const observe = () => {
      observer.disconnect();
      for (const element of [group, dropdown]) {
        observer.observe(element, {
          attributeFilter: [
            ...attributeFilter,
            'tabindex',
            'data-preset',
            'data-layout',
            'role',
            'type',
            'readonly',
            'list',
            'id',
          ],
          subtree: true,
          childList: true,
        });
        for (let parent = element.parentElement; parent; parent = parent.parentElement) {
          observer.observe(parent, { attributeFilter });
        }
      }
    };
    observe();
    const idObserver = new MutationObserver((mutations) => {
      const target = dropdown.id || candidate;
      const affectsTarget = (node: Node) => {
        if (node.contains(dropdown) || node.contains(group)) {
          observe();
          return true;
        }
        return (
          target &&
          node.nodeType === 1 &&
          ((node as Element).id === target || hasOtherId(node as Element, target, dropdown))
        );
      };
      if (
        mutations.some((mutation) =>
          mutation.type === 'attributes'
            ? mutation.oldValue === target || (mutation.target as Element).id === target
            : Array.from(mutation.addedNodes).some(affectsTarget) ||
              Array.from(mutation.removedNodes).some(affectsTarget)
        )
      ) {
        sync();
      }
    });
    idObserver.observe(root, {
      childList: true,
      subtree: true,
      attributeFilter: ['id'],
      attributeOldValue: true,
    });
    return () => {
      observer.disconnect();
      idObserver.disconnect();
    };
  }, [active, candidate, canGenerate, dropdown, fields, group, setControls]);

  return (
    <Popover.Dropdown {...others} id={id} ref={useMergedRef(ref, setDropdown)}>
      <div ref={contentRef} className={contentClassName}>
        {children}
      </div>
    </Popover.Dropdown>
  );
}
