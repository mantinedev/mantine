import { createContext, useMemo, useRef } from 'react';
import { ExtendComponent, Factory, useProps } from '../../../core';

interface PopoverGroupContextValue {
  hasOpenPopover: () => boolean;
  register: (close: () => void) => () => void;
}

export const PopoverGroupContext = createContext<PopoverGroupContextValue | null>(null);

export interface PopoverGroupProps {
  /** Popovers that should close when another popover in the group opens */
  children: React.ReactNode;
}

export type PopoverGroupFactory = Factory<{ props: PopoverGroupProps }>;

export function PopoverGroup(props: PopoverGroupProps) {
  const { children } = useProps('PopoverGroup', null, props);
  const active = useRef<(() => void) | null>(null);

  const context = useMemo<PopoverGroupContextValue>(
    () => ({
      hasOpenPopover: () => active.current !== null,
      register(close) {
        active.current?.();
        active.current = close;
        return () => {
          if (active.current === close) {
            active.current = null;
          }
        };
      },
    }),
    []
  );

  return <PopoverGroupContext value={context}>{children}</PopoverGroupContext>;
}

PopoverGroup.displayName = '@mantine/core/PopoverGroup';
PopoverGroup.extend = (input: ExtendComponent<PopoverGroupFactory>) => input;
