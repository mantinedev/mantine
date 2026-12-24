import { createContext, use, useRef } from 'react';

type FocusHandler = (id: string) => void;

interface ScheduleFocusValue {
  /** Shows the talk in the schedule: switches room and filter, scrolls to it and highlights it */
  focusTalk: FocusHandler;
  /** The schedule registers the handler that does the work */
  handlerRef: React.RefObject<FocusHandler | null>;
}

const ScheduleFocusContext = createContext<ScheduleFocusValue | null>(null);

export function ScheduleFocusProvider({ children }: { children: React.ReactNode }) {
  const handlerRef = useRef<FocusHandler | null>(null);
  const focusTalk = (id: string) => handlerRef.current?.(id);
  return <ScheduleFocusContext value={{ focusTalk, handlerRef }}>{children}</ScheduleFocusContext>;
}

export function useScheduleFocus() {
  const context = use(ScheduleFocusContext);
  if (!context) {
    throw new Error('useScheduleFocus must be used inside ScheduleFocusProvider');
  }
  return context;
}
