import { useEffect, useRef } from 'react';
import { defaultRangeExtractor, measureElement, useVirtualizer } from '@tanstack/react-virtual';
import { Combobox, ComboboxVirtualizerProps } from '@mantine/core';

export const data = Array.from({ length: 10000 }, (_, index) => `Option ${index + 1}`);

const estimatedRowHeight = 36;

export function VirtualList({ count, selectedRowIndex, renderRow }: ComboboxVirtualizerProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count,
    getScrollElement: () => viewport.current,
    estimateSize: () => estimatedRowHeight,
    measureElement: (...args) => measureElement(...args) || estimatedRowHeight,
    overscan: 5,
    rangeExtractor: (range) => {
      const indices = defaultRangeExtractor(range);
      return selectedRowIndex >= 0 && !indices.includes(selectedRowIndex)
        ? [...indices, selectedRowIndex].sort((a, b) => a - b)
        : indices;
    },
  });

  useEffect(() => {
    if (selectedRowIndex >= 0) {
      virtualizer.scrollToIndex(selectedRowIndex, { align: 'auto' });
    }
  }, [selectedRowIndex, virtualizer]);

  return (
    <Combobox.ScrollArea mah={220} viewportRef={viewport} scrollbars="y">
      <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
        {virtualizer.getVirtualItems().map((row) => (
          <div
            key={row.key}
            data-index={row.index}
            ref={virtualizer.measureElement}
            style={{ position: 'absolute', top: row.start, width: '100%' }}
          >
            {renderRow(row.index)}
          </div>
        ))}
      </div>
    </Combobox.ScrollArea>
  );
}

const listCode = `
import { useEffect, useRef } from 'react';
import { defaultRangeExtractor, measureElement, useVirtualizer } from '@tanstack/react-virtual';
import { Combobox, type ComboboxVirtualizerProps } from '@mantine/core';

const estimatedRowHeight = 36;

export function VirtualList({ count, selectedRowIndex, renderRow }: ComboboxVirtualizerProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count,
    getScrollElement: () => viewport.current,
    estimateSize: () => estimatedRowHeight,
    measureElement: (...args) => measureElement(...args) || estimatedRowHeight,
    overscan: 5,
    rangeExtractor: (range) => {
      const indices = defaultRangeExtractor(range);
      return selectedRowIndex >= 0 && !indices.includes(selectedRowIndex)
        ? [...indices, selectedRowIndex].sort((a, b) => a - b)
        : indices;
    },
  });

  useEffect(() => {
    if (selectedRowIndex >= 0) {
      virtualizer.scrollToIndex(selectedRowIndex, { align: 'auto' });
    }
  }, [selectedRowIndex, virtualizer]);

  return (
    <Combobox.ScrollArea mah={220} viewportRef={viewport} scrollbars="y">
      <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
        {virtualizer.getVirtualItems().map((row) => (
          <div
            key={row.key}
            data-index={row.index}
            ref={virtualizer.measureElement}
            style={{ position: 'absolute', top: row.start, width: '100%' }}
          >
            {renderRow(row.index)}
          </div>
        ))}
      </div>
    </Combobox.ScrollArea>
  );
}
`;

export const virtualListFile = { fileName: 'VirtualList.tsx', language: 'tsx', code: listCode };
export const dataCode = `const data = Array.from({ length: 10000 }, (_, index) => \`Option \${index + 1}\`);`;
