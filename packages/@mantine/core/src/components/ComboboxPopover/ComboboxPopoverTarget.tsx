import { cloneElement, useState } from 'react';
import { useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import { factory, Factory, getRefProp, getSingleElementChild, useProps } from '../../core';
import { useComboboxContext } from '../Combobox/Combobox.context';
import { useComboboxTargetProps } from '../Combobox/use-combobox-target-props/use-combobox-target-props';
import { Popover, usePopoverContext } from '../Popover';
import { useComboboxPopoverContext } from './ComboboxPopover.context';

export interface ComboboxPopoverTargetProps {
  children: React.ReactNode;

  /** Key of the prop that is used to access element ref @default 'ref' */
  refProp?: string;
}

const defaultProps = {
  refProp: 'ref',
} satisfies Partial<ComboboxPopoverTargetProps>;

export type ComboboxPopoverTargetFactory = Factory<{
  props: ComboboxPopoverTargetProps;
  ref: HTMLElement;
  compound: true;
}>;

export const ComboboxPopoverTarget = factory<ComboboxPopoverTargetFactory>((props) => {
  const { children, refProp, ref, ...others } = useProps(
    'ComboboxPopoverTarget',
    defaultProps,
    props
  );

  const child = getSingleElementChild(children);
  if (!child) {
    throw new Error(
      'ComboboxPopover.Target component children should be an element or a component that accepts ref. Fragments, strings, numbers and other primitive values are not supported'
    );
  }

  const ctx = useComboboxContext();
  const popover = usePopoverContext();
  const popoverCtx = useComboboxPopoverContext();
  const childProps = child.props as React.HTMLAttributes<HTMLElement> & {
    disabled?: boolean;
    'data-disabled'?: boolean;
  };
  const targetId = childProps.id ?? popoverCtx?.generatedTargetId;
  const targetRef = useMergedRef(ref, ctx.store.targetRef, getRefProp(child));
  const [hasNativeLabel, setHasNativeLabel] = useState(true);
  const attributes = { ...childProps, ...others, ...popover.targetProps };
  const label = attributes['aria-label'];
  const labelledBy = attributes['aria-labelledby'];
  const title = attributes.title;
  const disabled =
    popover.disabled ||
    attributes.disabled ||
    attributes['data-disabled'] ||
    attributes['aria-disabled'] === true ||
    attributes['aria-disabled'] === 'true';

  useIsomorphicEffect(() => {
    const target = ctx.store.targetRef.current as HTMLButtonElement | null;
    const labels = Array.from(target?.labels ?? []);
    const nativeIds = labels.every((element) => element.id)
      ? labels.map((element) => element.id).join(' ')
      : undefined;
    const targetLabel = label || (labels.length === 0 ? title : undefined);
    setHasNativeLabel(labels.length > 0);
    const targetLabelledBy = labelledBy || (targetLabel ? undefined : nativeIds || targetId);
    popoverCtx?.setTargetLabel((current) =>
      current.label === targetLabel && current.labelledBy === targetLabelledBy
        ? current
        : { label: targetLabel, labelledBy: targetLabelledBy }
    );
  });

  const targetProps = useComboboxTargetProps({
    targetType: 'button',
    toggleOnPress: !disabled,
    withAriaAttributes: true,
    withKeyboardNavigation: !disabled,
    withExpandedAttribute: true,
    onKeyDown: (event) => {
      childProps.onKeyDown?.(event);
      if (disabled && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
      } else if (!disabled) {
        popoverCtx?.onTab(event);
      }
    },
    onPointerDown: childProps.onPointerDown,
    onPointerUp: childProps.onPointerUp,
    onPointerCancel: childProps.onPointerCancel,
    onMouseDown: childProps.onMouseDown,
    onClick: (event) => {
      if (disabled) {
        event.preventDefault();
        return;
      }
      childProps.onClick?.(event);
    },
    autoComplete: 'off',
  });

  const clonedElement = cloneElement(child, {
    ...targetProps,
    ...(!label && !labelledBy && !title && !hasNativeLabel && { 'aria-labelledby': targetId }),
    ...others,
    id: targetId,
    [refProp!]: targetRef,
  } as any);

  return (
    <Popover.Target refProp={refProp} toggleOnPress={false}>
      {clonedElement}
    </Popover.Target>
  );
});

ComboboxPopoverTarget.displayName = '@mantine/core/ComboboxPopoverTarget';
