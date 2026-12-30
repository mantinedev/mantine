import { createContext, use } from 'react';

export type DatesDropdownLayout = 'default' | 'sheet';

export interface DatesDropdownContextValue {
  preventFocus: boolean;
  stopPropagation: boolean;
  layout: DatesDropdownLayout;
}

export const DEFAULT_DATES_DROPDOWN: DatesDropdownContextValue = {
  preventFocus: false,
  stopPropagation: false,
  layout: 'default',
};

const DatesDropdownContext = createContext<DatesDropdownContextValue>(DEFAULT_DATES_DROPDOWN);

export const DatesDropdownProvider = DatesDropdownContext.Provider;

export function useDatesDropdownContext(): DatesDropdownContextValue {
  return use(DatesDropdownContext);
}
