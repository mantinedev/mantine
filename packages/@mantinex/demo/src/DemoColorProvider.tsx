import { createContext, useContext, useState } from 'react';
import { useMantineTheme } from '@mantine/core';

interface DemoColorSelection {
  primaryColor: string;
  color: string;
}

interface DemoColorContextValue {
  selection: DemoColorSelection;
  setColor: (color: string) => void;
}

const DemoColorContext = createContext<DemoColorContextValue | null>(null);

export const useDemoColor = () => useContext(DemoColorContext);

export function DemoColorProvider({ children }: { children: React.ReactNode }) {
  const theme = useMantineTheme();
  const [selection, setSelection] = useState<DemoColorSelection>({
    primaryColor: theme.primaryColor,
    color: theme.primaryColor,
  });

  if (selection.primaryColor !== theme.primaryColor) {
    setSelection({ primaryColor: theme.primaryColor, color: theme.primaryColor });
  }

  const setColor = (color: string) => {
    if (Object.hasOwn(theme.colors, color)) {
      setSelection({ primaryColor: theme.primaryColor, color });
    }
  };

  return (
    <DemoColorContext.Provider value={{ selection, setColor }}>
      {children}
    </DemoColorContext.Provider>
  );
}
