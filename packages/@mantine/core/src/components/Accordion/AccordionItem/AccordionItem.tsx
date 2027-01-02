import { useEffect, useState } from 'react';
import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  useProps,
} from '../../../core';
import { useAccordionContext } from '../Accordion.context';
import { AccordionItemProvider, AccordionPanelProvider } from '../AccordionItem.context';
import classes from '../Accordion.module.css';

export type AccordionItemStylesNames = 'item';

export interface AccordionItemProps
  extends BoxProps, CompoundStylesApiProps<AccordionItemFactory>, ElementProps<'div'> {
  /** Value that is used to manage the accordion state */
  value: string;
}

export type AccordionItemFactory = Factory<{
  props: AccordionItemProps;
  ref: HTMLDivElement;
  stylesNames: AccordionItemStylesNames;
  compound: true;
}>;

export const AccordionItem = factory<AccordionItemFactory>((props) => {
  const { classNames, className, style, styles, vars, value, mod, ...others } = useProps(
    'AccordionItem',
    null,
    props
  );

  const ctx = useAccordionContext();
  const [panelMounted, setPanelMounted] = useState<boolean | 'pending'>(false);

  useEffect(() => ctx.registerItem(value), [value, ctx.registerItem]);

  return (
    <AccordionItemProvider value={{ value }}>
      <AccordionPanelProvider value={{ panelMounted, setPanelMounted }}>
        <Box
          mod={['accordion-item', { active: ctx.isItemActive(value) }, mod]}
          {...ctx.getStyles('item', { className, classNames, styles, style, variant: ctx.variant })}
          {...others}
        />
      </AccordionPanelProvider>
    </AccordionItemProvider>
  );
});

AccordionItem.displayName = '@mantine/core/AccordionItem';
AccordionItem.classes = classes;
