import { createContext, useContext } from 'react';

export interface ComboboxPopoverTargetLabel {
  label?: string;
  labelledBy?: string;
}

interface ComboboxPopoverContextValue {
  generatedTargetId: string;
  setTargetLabel: React.Dispatch<React.SetStateAction<ComboboxPopoverTargetLabel>>;
  onTab: (event: React.KeyboardEvent<HTMLElement>) => void;
}

export const ComboboxPopoverContext = createContext<ComboboxPopoverContextValue | null>(null);

export const useComboboxPopoverContext = () => useContext(ComboboxPopoverContext);
