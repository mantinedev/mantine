import { factory, Factory, isElement, useProps } from '../../../core';
import { Popover } from '../../Popover';
import { usePopoverContext } from '../../Popover/Popover.context';
import { useComboboxContext } from '../Combobox.context';
import { useComboboxPress } from '../use-combobox-target-props/use-combobox-press';

export interface ComboboxDropdownTargetProps {
  ref?: React.RefObject<HTMLElement>;

  /** Target element */
  children: React.ReactNode;

  /** Key of the prop that should be used to access element ref */
  refProp?: string;

  /** If set, toggles the dropdown when the wrapper is pressed and focuses the nested events target @default false */
  toggleOnPress?: boolean;

  /** If set, opens the dropdown when the wrapper is pressed. Takes precedence over `toggleOnPress`. @default false */
  openOnPress?: boolean;

  /** If set, opens the dropdown when the nested events target receives focus @default false */
  openOnFocus?: boolean;
}

const defaultProps = {
  refProp: 'ref',
} satisfies Partial<ComboboxDropdownTargetProps>;

export type ComboboxDropdownTargetFactory = Factory<{
  props: ComboboxDropdownTargetProps;
  ref: HTMLElement;
  compound: true;
}>;

export const ComboboxDropdownTarget = factory<ComboboxDropdownTargetFactory>((props) => {
  const { children, refProp, ref, toggleOnPress, openOnPress, openOnFocus } = useProps(
    'ComboboxDropdownTarget',
    defaultProps,
    props
  );
  const ctx = useComboboxContext();
  const popover = usePopoverContext();

  if (!isElement(children)) {
    throw new Error(
      'Combobox.DropdownTarget component children should be an element or a component that accepts ref. Fragments, strings, numbers and other primitive values are not supported'
    );
  }

  const pressProps = useComboboxPress({
    store: ctx.store,
    fieldRef: ctx.store.targetRef,
    disabled: ctx.readOnly || popover.disabled,
    toggleOnPress,
    openOnPress,
    openOnFocus,
    handlers: children.props as React.HTMLAttributes<HTMLElement>,
  });

  return (
    <Popover.Target
      ref={ref}
      refProp={refProp}
      toggleOnPress={false}
      {...(toggleOnPress || openOnPress || openOnFocus ? pressProps : {})}
    >
      {children}
    </Popover.Target>
  );
});

ComboboxDropdownTarget.displayName = '@mantine/core/ComboboxDropdownTarget';
