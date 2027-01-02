import { cloneElement } from 'react';
import { useMergedRef } from '@mantine/hooks';
import { factory, Factory, getSingleElementChild, useProps } from '../../../core';
import { Popover } from '../../Popover';
import { useComboboxContext } from '../Combobox.context';
import { useComboboxTargetProps } from '../use-combobox-target-props/use-combobox-target-props';

export interface ComboboxTargetProps {
  /** Target element */
  children: React.ReactNode;

  /** Key of the prop that is used to access element ref */
  refProp?: string;

  /** If set, the component responds to keyboard events @default true */
  withKeyboardNavigation?: boolean;

  /** If set, the target has `aria-` attributes @default true */
  withAriaAttributes?: boolean;

  /** If set, the target has `role="combobox"` and `aria-expanded` attributes @default true */
  withExpandedAttribute?: boolean;

  /** Determines which events is handled by the target element.
   * `button` target type handles `Space` and `Enter` keys to toggle dropdown opened state.
   * @default input
   * */
  targetType?: 'button' | 'input';

  /** If set, toggles the dropdown on primary mouse press or on click for other input methods @default false */
  toggleOnPress?: boolean;

  /** If set, opens the dropdown on press without closing it on subsequent presses. Takes precedence over `toggleOnPress`. @default false */
  openOnPress?: boolean;

  /** If set, opens the dropdown when the target receives focus @default false */
  openOnFocus?: boolean;

  /** Input autocomplete attribute */
  autoComplete?: string;
}

const defaultProps = {
  refProp: 'ref',
  targetType: 'input',
  withKeyboardNavigation: true,
  withAriaAttributes: true,
  withExpandedAttribute: true,
  autoComplete: 'off',
} satisfies Partial<ComboboxTargetProps>;

export type ComboboxTargetFactory = Factory<{
  props: ComboboxTargetProps;
  ref: HTMLElement;
  compound: true;
}>;

export const ComboboxTarget = factory<ComboboxTargetFactory>((props) => {
  const {
    children,
    refProp,
    withKeyboardNavigation,
    withAriaAttributes,
    withExpandedAttribute,
    targetType,
    toggleOnPress,
    openOnPress,
    openOnFocus,
    autoComplete,
    ref,
    ...others
  } = useProps('ComboboxTarget', defaultProps, props);

  const child = getSingleElementChild(children);
  if (!child) {
    throw new Error(
      'Combobox.Target component children should be an element or a component that accepts ref. Fragments, strings, numbers and other primitive values are not supported'
    );
  }

  const ctx = useComboboxContext();
  const childProps = child.props as React.InputHTMLAttributes<HTMLInputElement>;

  const targetProps = useComboboxTargetProps({
    targetType,
    toggleOnPress,
    openOnPress,
    openOnFocus,
    withAriaAttributes,
    withKeyboardNavigation,
    withExpandedAttribute,
    onKeyDown: childProps.onKeyDown,
    onFocus: childProps.onFocus,
    onMouseDown: childProps.onMouseDown,
    onPointerDown: childProps.onPointerDown,
    onPointerUp: childProps.onPointerUp,
    onPointerCancel: childProps.onPointerCancel,
    onClick: childProps.onClick,
    autoComplete,
    readOnly: childProps.readOnly,
  });

  const clonedElement = cloneElement(child, {
    ...targetProps,
    ...others,
  });

  return (
    <Popover.Target
      refProp={refProp}
      ref={useMergedRef(ref, ctx.store.targetRef)}
      toggleOnPress={false}
    >
      {clonedElement}
    </Popover.Target>
  );
});

ComboboxTarget.displayName = '@mantine/core/ComboboxTarget';
