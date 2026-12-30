import { createContext } from 'react';
import type { MantineSize, Primitive } from '../../../core';

export interface RadioGroupContextValue<Value extends Primitive = string> {
  size: MantineSize | undefined;
  value: Value | null;
  rawValue?: Primitive;
  onChange: (
    event: React.ChangeEvent<HTMLInputElement> | string,
    inputValue?: React.ComponentProps<'input'>['value']
  ) => void;
  name: string;
  disabled: boolean | undefined;
}

export const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);
