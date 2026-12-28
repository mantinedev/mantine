import { useCallback, useRef } from 'react';
import { useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  createScopedKeydownHandler,
  ElementProps,
  factory,
  Factory,
  useProps,
} from '../../../core';
import { UnstyledButton } from '../../UnstyledButton';
import { useAccordionContext } from '../Accordion.context';
import { useAccordionItemContext, useAccordionPanelContext } from '../AccordionItem.context';
import classes from '../Accordion.module.css';

export type AccordionControlStylesNames = 'control' | 'chevron' | 'label' | 'itemTitle' | 'icon';

export interface AccordionControlProps
  extends BoxProps, CompoundStylesApiProps<AccordionControlFactory>, ElementProps<'button'> {
  /** Sets `disabled` attribute, prevents interactions */
  disabled?: boolean;

  /** Custom chevron icon */
  chevron?: React.ReactNode;

  /** Control label */
  children?: React.ReactNode;

  /** Icon displayed next to the label */
  icon?: React.ReactNode;
}

export type AccordionControlFactory = Factory<{
  props: AccordionControlProps;
  ref: HTMLButtonElement;
  stylesNames: AccordionControlStylesNames;
  compound: true;
}>;

export const AccordionControl = factory<AccordionControlFactory>((props) => {
  const {
    classNames,
    className,
    style,
    styles,
    vars,
    chevron,
    icon,
    onClick,
    onKeyDown,
    children,
    disabled,
    mod,
    ref,
    ...others
  } = useProps('AccordionControl', null, props);

  const { value } = useAccordionItemContext();
  const ctx = useAccordionContext();
  const isActive = ctx.isItemActive(value);
  const shouldWrapWithHeading = typeof ctx.order === 'number';
  const Heading = `h${ctx.order!}` as const;
  const resolvedChevron = chevron === undefined ? ctx.chevron : chevron;
  const cannotCollapse = ctx.disableCollapse && isActive;
  const regionId = ctx.getRegionId(value);
  const controlRef = useRef<HTMLButtonElement>(null);
  const mergedRef = useMergedRef(ref, controlRef);
  const { panelMounted, setPanelMounted } = useAccordionPanelContext();

  const syncPanel = useCallback(() => {
    const root = controlRef.current?.getRootNode() as Document | ShadowRoot | undefined;
    const mounted = !!root?.getElementById?.(regionId);
    if (mounted !== panelMounted && (mounted || panelMounted !== 'pending')) {
      setPanelMounted(mounted);
    }
  }, [regionId, panelMounted, setPanelMounted]);

  useIsomorphicEffect(syncPanel);

  useIsomorphicEffect(() => {
    const control = controlRef.current;
    const target =
      panelMounted === 'pending'
        ? control?.getRootNode()
        : control?.closest('[data-accordion-item]');
    if (!target) {
      return;
    }

    const observer = new MutationObserver(syncPanel);
    observer.observe(target, { childList: true, subtree: true, attributeFilter: ['id'] });
    return () => observer.disconnect();
  }, [syncPanel, panelMounted]);

  const content = (
    <UnstyledButton
      {...ctx.getStyles('control', { className, classNames, style, styles, variant: ctx.variant })}
      ref={mergedRef}
      unstyled={ctx.unstyled}
      mod={[
        'accordion-control',
        { active: isActive, 'chevron-position': ctx.chevronPosition, disabled },
        mod,
      ]}
      onClick={(event) => {
        onClick?.(event);
        ctx.onChange(value);
      }}
      type="button"
      disabled={disabled}
      aria-expanded={isActive}
      aria-disabled={cannotCollapse || undefined}
      aria-controls={panelMounted === true ? regionId : undefined}
      onKeyDown={createScopedKeydownHandler({
        siblingSelector: '[data-accordion-control]',
        parentSelector: '[data-accordion]',
        activateOnFocus: false,
        loop: ctx.loop,
        orientation: 'vertical',
        onKeyDown,
      })}
      {...others}
      id={ctx.getControlId(value)}
    >
      {resolvedChevron != null && resolvedChevron !== false && (
        <Box
          component="span"
          mod={{
            rotate: !ctx.disableChevronRotation && isActive,
            position: ctx.chevronPosition,
            'reduce-motion': true,
          }}
          {...ctx.getStyles('chevron', { classNames, styles })}
        >
          {resolvedChevron}
        </Box>
      )}
      <span {...ctx.getStyles('label', { classNames, styles })}>{children}</span>
      {icon && (
        <Box
          component="span"
          mod={{ 'chevron-position': ctx.chevronPosition }}
          {...ctx.getStyles('icon', { classNames, styles })}
        >
          {icon}
        </Box>
      )}
    </UnstyledButton>
  );

  return shouldWrapWithHeading ? (
    <Heading {...ctx.getStyles('itemTitle', { classNames, styles })}>{content}</Heading>
  ) : (
    content
  );
});

AccordionControl.displayName = '@mantine/core/AccordionControl';
AccordionControl.classes = classes;
