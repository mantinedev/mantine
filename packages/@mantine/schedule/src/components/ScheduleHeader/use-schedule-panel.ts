import { createContext, useId, useMemo } from 'react';
import { useProps } from '@mantine/core';
import type { ScheduleViewLevel } from '../../types';

interface PanelOptions {
  withHeader?: boolean;
  attributes?: Record<string, object | undefined>;
}

export type SchedulePanelTab = React.RefCallback<HTMLButtonElement>;

export const SchedulePanelTabContext = createContext<{
  ref: SchedulePanelTab;
  view: ScheduleViewLevel;
} | null>(null);

const reserved = [
  'id',
  'ref',
  'role',
  'aria-label',
  'aria-labelledby',
  'aria-controls',
  'aria-owns',
  'aria-selected',
  'component',
  'renderRoot',
];

function hasOverrides(props?: object) {
  return props && reserved.some((key) => key in props);
}

function useSlotOverrides(
  component: string | undefined,
  slot: string,
  attributes?: PanelOptions['attributes']
) {
  const defaults = useProps([component], null, { attributes });
  return hasOverrides(defaults) || hasOverrides(defaults.attributes?.[slot]);
}

function isVisible(element: HTMLElement) {
  return (
    element.getClientRects().length > 0 &&
    !element.closest('[hidden], [inert], [aria-hidden="true"]') &&
    element.ownerDocument.defaultView?.getComputedStyle(element).visibility === 'visible'
  );
}

function observePanel(tab: HTMLButtonElement, panel: HTMLDivElement, id: string) {
  const attributes: [HTMLElement, string, string][] = [
    [tab, 'id', `${id}-tab`],
    [tab, 'aria-controls', `${id}-panel`],
    [panel, 'id', `${id}-panel`],
    [panel, 'role', 'tabpanel'],
    [panel, 'aria-labelledby', `${id}-tab`],
  ];
  let linked = false;

  const unlink = () => {
    if (linked) {
      for (const [node, name, value] of attributes) {
        if (node.getAttribute(name) === value) {
          node.removeAttribute(name);
        }
      }
      linked = false;
    }
  };

  const update = () => {
    if (
      !(tab.getAttribute('aria-label')?.trim() || tab.textContent?.trim()) ||
      !isVisible(tab) ||
      !isVisible(panel)
    ) {
      unlink();
    } else if (!linked && attributes.every(([node, name]) => !node.hasAttribute(name))) {
      for (const [node, name, value] of attributes) {
        node.setAttribute(name, value);
      }
      linked = true;
    }
  };

  const resize = new ResizeObserver(update);
  const mutations = new MutationObserver(update);
  for (const element of [tab, panel]) {
    resize.observe(element);
    for (let node: HTMLElement | null = element; node; node = node.parentElement) {
      mutations.observe(node, {
        attributeFilter: ['hidden', 'inert', 'aria-hidden', 'style', 'class', 'aria-label'],
        childList: node === tab,
        characterData: node === tab,
        subtree: node === tab,
      });
    }
  }
  update();

  return () => {
    resize.disconnect();
    mutations.disconnect();
    unlink();
  };
}

function createPanelRefs(id: string) {
  let tab: HTMLButtonElement | null = null;
  let panel: HTMLDivElement | null = null;
  let disconnect: (() => void) | undefined;

  function connect() {
    disconnect?.();
    disconnect =
      tab && panel && typeof ResizeObserver !== 'undefined'
        ? observePanel(tab, panel, id)
        : undefined;
  }

  return {
    tab: (node: HTMLButtonElement | null) => {
      tab = node;
      connect();
    },
    props: {
      ref: (node: HTMLDivElement | null) => {
        panel = node;
        connect();
      },
    },
  };
}

export function useSchedulePanel(
  { withHeader, attributes }: PanelOptions,
  panelAttributes?: object,
  agendaOpen = false
) {
  const id = useId();
  const refs = useMemo(() => createPanelRefs(id), [id]);
  const controlOverrides = useSlotOverrides(
    withHeader ? 'HeaderControl' : undefined,
    'headerControl'
  );
  const buttonOverrides = useSlotOverrides(withHeader ? 'UnstyledButton' : undefined, 'root');
  const agendaOverrides = useSlotOverrides(
    agendaOpen ? 'AgendaView' : undefined,
    'agendaView',
    attributes
  );

  const compatible =
    withHeader &&
    !hasOverrides(attributes?.headerControl) &&
    !controlOverrides &&
    !buttonOverrides &&
    !(agendaOpen ? agendaOverrides : hasOverrides(panelAttributes));

  return compatible ? refs : { tab: undefined, props: undefined };
}
