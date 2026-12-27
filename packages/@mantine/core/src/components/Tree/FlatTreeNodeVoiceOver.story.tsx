import { useEffect, useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import {
  flattenTreeData,
  FlatTreeNode,
  mergeAsyncChildren,
  TreeNodeData,
  TreeStore,
  useTree,
} from './index';

export default { title: 'VoiceOver/FlatTreeNode' };

const library: TreeNodeData[] = [
  {
    label: 'Books',
    value: 'books',
    children: [
      {
        label: 'Fiction',
        value: 'fiction',
        children: [
          { label: 'Dune', value: 'dune' },
          { label: 'Orbit', value: 'orbit' },
        ],
      },
      { label: 'Poetry', value: 'poetry' },
    ],
  },
  { label: 'Maps', value: 'maps' },
];

function useRows(store: TreeStore, data: TreeNodeData[]) {
  useEffect(() => {
    store.initialize(data);
  }, [data, store.initialize]);

  return flattenTreeData(data, store.expandedState);
}

export function Hierarchy() {
  const store = useTree({ initialSelectedState: ['maps'] });
  const rows = useRows(store, library);

  return (
    <>
      <VoiceOverStart />
      <div role="tree" data-tree-root aria-label="Library">
        {rows.map((item) => (
          <FlatTreeNode key={item.node.value} {...item} store={store} selectOnClick />
        ))}
      </div>
      <p data-selection>Selected: {store.selectedState.join(', ') || 'none'}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Checking() {
  const store = useTree({
    multiple: true,
    initialExpandedState: { books: true, fiction: true },
    initialCheckedState: ['dune'],
  });
  const rows = useRows(store, library);

  return (
    <>
      <VoiceOverStart />
      <p>Enter selects for reading. Space checks for download.</p>
      <div
        role="tree"
        data-tree-root
        aria-label="Reading list"
        aria-multiselectable={store.multiple}
      >
        {rows.map((item) => (
          <FlatTreeNode
            key={item.node.value}
            {...item}
            store={store}
            flatData={rows}
            selectOnClick
            expandOnClick={false}
            checkOnSpace
            expandOnSpace={false}
          />
        ))}
      </div>
      <p data-selection>Selected: {store.selectedState.join(', ') || 'none'}</p>
      <p data-checked-files>Checked: {store.checkedState.join(', ') || 'none'}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Loading() {
  const [data, setData] = useState<TreeNodeData[]>([
    { label: 'Shelf', value: 'shelf', hasChildren: true },
    { label: 'Index', value: 'index' },
  ]);
  const attempts = useRef(0);
  const store = useTree({
    onLoadChildren: async (value) => {
      attempts.current += 1;
      if (attempts.current === 1) {
        throw new Error('Shelf unavailable');
      }

      await new Promise<void>((resolve) => setTimeout(resolve, 2800));
      setData((current) =>
        mergeAsyncChildren(current, value, [{ label: 'Atlas', value: 'atlas' }])
      );
    },
  });
  const rows = useRows(store, data);

  return (
    <>
      <VoiceOverStart />
      <div
        role="tree"
        data-tree-root
        aria-label="Remote library"
        data-load-error={store.getNodeLoadError('shelf')?.message}
      >
        {rows.map((item) => (
          <FlatTreeNode key={item.node.value} {...item} store={store} flatData={rows} />
        ))}
      </div>
      <input aria-label="After" readOnly />
    </>
  );
}

const pages: TreeNodeData[] = [
  {
    label: 'Chapter',
    value: 'chapter',
    children: Array.from({ length: 24 }, (_, index) => ({
      label: `Page ${index + 1}`,
      value: `page-${index + 1}`,
    })),
  },
  { label: 'Appendix', value: 'appendix' },
];

export function Virtual() {
  const store = useTree({ initialExpandedState: { chapter: true } });
  const rows = useRows(store, pages);
  const ref = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => ref.current,
    estimateSize: () => 30,
    overscan: 1,
  });

  return (
    <>
      <VoiceOverStart />
      <div ref={ref} style={{ height: 120, overflow: 'auto' }}>
        <div
          role="tree"
          data-tree-root
          aria-label="Book pages"
          style={{ height: virtualizer.getTotalSize(), position: 'relative' }}
        >
          {virtualizer.getVirtualItems().map((item) => (
            <FlatTreeNode
              key={rows[item.index].node.value}
              {...rows[item.index]}
              store={store}
              selectOnClick
              flatData={rows}
              onScrollToIndex={(index) => virtualizer.scrollToIndex(index)}
              style={{
                position: 'absolute',
                top: item.start,
                width: '100%',
                height: item.size,
              }}
            />
          ))}
        </div>
      </div>
      <p data-selection>Selected: {store.selectedState.join(', ') || 'none'}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Deferred() {
  const store = useTree({ initialExpandedState: { chapter: true } });
  const rows = useRows(store, pages);
  const [requested, setRequested] = useState(0);
  const [start, setStart] = useState(0);

  return (
    <>
      <VoiceOverStart />
      <div role="tree" data-tree-root aria-label="Deferred pages" data-requested={requested}>
        {rows.slice(start, start + 2).map((item) => (
          <FlatTreeNode
            key={item.node.value}
            {...item}
            store={store}
            flatData={rows}
            onScrollToIndex={setRequested}
          />
        ))}
      </div>
      <button type="button" onClick={() => setStart(Math.min(requested, rows.length - 2))}>
        Render requested rows
      </button>
      <input aria-label="After" readOnly />
    </>
  );
}
