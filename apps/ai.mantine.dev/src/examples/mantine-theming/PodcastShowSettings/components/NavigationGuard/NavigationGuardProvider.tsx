'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import { useRouter } from '../../lib/router';
import { useConfirm } from '../ConfirmModal/useConfirm';

type DirtyCheck = () => boolean;

interface NavigationGuardContextValue {
  setGuard: (check: DirtyCheck | null) => void;
  // Runs the action right away, or after the user agrees to drop unsaved changes
  guard: (action: () => void) => Promise<void>;
  navigate: (href: string) => Promise<void>;
}

const NavigationGuardContext = createContext<NavigationGuardContextValue | null>(null);

export function NavigationGuardProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const confirm = useConfirm();
  const check = useRef<DirtyCheck | null>(null);

  useEffect(() => {
    // The browser shows its own "Leave site?" dialog when preventDefault is called
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (check.current?.()) {
        event.preventDefault();
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  const guard = useCallback(
    async (action: () => void) => {
      if (check.current?.()) {
        const leave = await confirm({
          title: 'Discard unsaved changes?',
          message:
            'You have changes on this page that are not saved. They will be lost if you leave.',
          confirmLabel: 'Discard and leave',
          cancelLabel: 'Keep editing',
          danger: true,
        });
        if (!leave) {
          return;
        }
        check.current = null;
      }
      action();
    },
    [confirm]
  );

  const value = useMemo<NavigationGuardContextValue>(
    () => ({
      setGuard: (next) => {
        check.current = next;
      },
      guard,
      navigate: (href) => guard(() => router.push(href)),
    }),
    [guard, router]
  );

  return (
    <NavigationGuardContext.Provider value={value}>{children}</NavigationGuardContext.Provider>
  );
}

export function useNavigationGuard() {
  const context = useContext(NavigationGuardContext);
  if (!context) {
    throw new Error('useNavigationGuard must be used inside NavigationGuardProvider');
  }
  return context;
}
