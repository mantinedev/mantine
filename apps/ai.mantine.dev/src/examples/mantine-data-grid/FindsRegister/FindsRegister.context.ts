import { createContext, useContext } from 'react';
import { DataGridControlSize } from '@mantine/data-grid';
import { Find } from './types';

interface FindsRegisterContextValue {
  controlSize: DataGridControlSize;
  listView: boolean;
  onEdit: (find: Find) => void;
  onMove: (find: Find) => void;
  onDelete: (find: Find) => void;
}

export const FindsRegisterContext = createContext<FindsRegisterContextValue | null>(null);

export function useFindsRegister() {
  const ctx = useContext(FindsRegisterContext);
  if (!ctx) {
    throw new Error('useFindsRegister must be used inside FindsRegister');
  }
  return ctx;
}
