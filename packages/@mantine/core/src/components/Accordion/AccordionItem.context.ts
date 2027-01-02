import { createSafeContext } from '../../core';

export interface AccordionItemContextValue {
  value: string;
}

export const [AccordionItemProvider, useAccordionItemContext] =
  createSafeContext<AccordionItemContextValue>(
    'Accordion.Item component was not found in the tree'
  );

export const [AccordionPanelProvider, useAccordionPanelContext] = createSafeContext<{
  panelMounted: boolean | 'pending';
  setPanelMounted: (mounted: boolean | 'pending') => void;
}>('Accordion.Item component was not found in the tree');
