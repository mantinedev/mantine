import { useMemo } from 'react';
import { useDataGridContext } from '../DataGrid.context';
import type { DataGridHeaderInstance } from './use-header-interactions';

export function useHeaderGroups() {
  const { table } = useDataGridContext();
  const headerGroups = table.getHeaderGroups();
  const groupEnds = useMemo(() => {
    const ends = new Set<DataGridHeaderInstance>();

    for (const { headers } of headerGroups) {
      for (const header of headers.slice(0, -1)) {
        if (!header.isPlaceholder && header.subHeaders.length > 0) {
          let end: DataGridHeaderInstance | undefined = header;
          while (end && !ends.has(end)) {
            ends.add(end);
            end = end.subHeaders.at(-1);
          }
        }
      }
    }

    return ends;
  }, [headerGroups]);

  return { headerGroups, groupEnds };
}
