import { useRef } from 'react';
import { useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import {
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  useMantineEnv,
  useProps,
} from '../../../core';
import { Collapse } from '../../Collapse';
import { useAccordionContext } from '../Accordion.context';
import { useAccordionItemContext, useAccordionPanelContext } from '../AccordionItem.context';
import classes from '../Accordion.module.css';

export type AccordionPanelStylesNames = 'panel' | 'content';

export interface AccordionPanelProps
  extends BoxProps, CompoundStylesApiProps<AccordionPanelFactory>, ElementProps<'div'> {
  /** Called when the panel animation completes */
  onTransitionEnd?: () => void;

  /** Called when the panel animation starts */
  onTransitionStart?: () => void;

  /** If set, overrides the Accordion-level `keepMounted` value. When undefined (default), uses Accordion's `keepMounted` setting. */
  keepMounted?: boolean;

  /** If set, overrides the Accordion-level `keepMountedMode` value. When undefined (default), uses Accordion's `keepMountedMode` setting. */
  keepMountedMode?: 'activity' | 'display-none';
}

export type AccordionPanelFactory = Factory<{
  props: AccordionPanelProps;
  ref: HTMLDivElement;
  stylesNames: AccordionPanelStylesNames;
  compound: true;
}>;

export const AccordionPanel = factory<AccordionPanelFactory>((props) => {
  const {
    classNames,
    className,
    style,
    styles,
    vars,
    children,
    keepMounted,
    keepMountedMode,
    ref,
    ...others
  } = useProps('AccordionPanel', null, props);

  const { value } = useAccordionItemContext();
  const ctx = useAccordionContext();
  const { setPanelMounted } = useAccordionPanelContext();
  const env = useMantineEnv();
  const retainPanel = keepMounted ?? ctx.keepMounted;
  const retainMode = keepMountedMode ?? ctx.keepMountedMode;
  const panelRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRef(ref, panelRef);

  useIsomorphicEffect(() => {
    if (panelRef.current) {
      setPanelMounted(true);
    } else if (retainPanel !== false && retainMode !== 'display-none' && env !== 'test') {
      setPanelMounted('pending');
    }
    return () => setPanelMounted(false);
  }, [setPanelMounted, retainPanel, retainMode, env]);

  return (
    <Collapse
      ref={mergedRef}
      {...ctx.getStyles('panel', { className, classNames, style, styles })}
      expanded={ctx.isItemActive(value)}
      transitionDuration={ctx.transitionDuration}
      role="region"
      aria-labelledby={ctx.getControlId(value)}
      keepMounted={retainPanel}
      keepMountedMode={retainMode}
      {...others}
      id={ctx.getRegionId(value)}
    >
      <div {...ctx.getStyles('content', { classNames, styles })}>{children}</div>
    </Collapse>
  );
});

AccordionPanel.displayName = '@mantine/core/AccordionPanel';
AccordionPanel.classes = classes;
