import { useRef, useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { mergeAsyncChildren, moveTreeNode, Tree, TreeNodeData, useTree } from './index';

export default { title: 'VoiceOver/Tree' };

const files: TreeNodeData[] = [
  {
    label: 'Projects',
    value: 'projects',
    children: [
      {
        label: 'Design',
        value: 'design',
        children: [
          { label: 'Sketch', value: 'sketch' },
          { label: 'Pattern', value: 'pattern' },
        ],
      },
      { label: 'Plan', value: 'plan' },
    ],
  },
  { label: 'Archive', value: 'archive', children: [{ label: 'Budget', value: 'budget' }] },
  { label: 'Notes', value: 'notes', children: [] },
];

export function Hierarchy() {
  return (
    <>
      <VoiceOverStart />
      <Tree aria-label="Project files" data={files} keepMounted />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Selection() {
  const [selected, setSelected] = useState(['plan']);
  const store = useTree({
    initialExpandedState: { projects: true },
    selectedState: selected,
    onSelectedStateChange: setSelected,
  });

  return (
    <>
      <VoiceOverStart />
      <Tree
        aria-label="Current file"
        data={files}
        store={store}
        selectOnClick
        clearSelectionOnOutsideClick
      />
      <p data-selection>Selected: {selected.join(', ') || 'none'}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Range() {
  const store = useTree({ multiple: true, initialExpandedState: { projects: true } });

  return (
    <>
      <VoiceOverStart />
      <Tree
        aria-label="Files to share"
        data={files}
        store={store}
        selectOnClick
        expandOnClick={false}
        expandOnSpace={false}
      />
      <p data-selection>Selected: {store.selectedState.join(', ') || 'none'}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Checking() {
  const store = useTree({
    initialCheckedState: ['sketch'],
    initialExpandedState: { projects: true, design: true },
  });

  return (
    <>
      <VoiceOverStart />
      <Tree
        aria-label="Backup files"
        data={files}
        store={store}
        checkOnSpace
        expandOnSpace={false}
      />
      <p data-checked-files>Checked: {store.checkedState.join(', ') || 'none'}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Strict() {
  const store = useTree({ checkStrictly: true, initialCheckedState: ['plan'] });

  return (
    <>
      <VoiceOverStart />
      <Tree aria-label="Independent marks" dir="rtl" data={files} store={store} checkOnSpace />
      <p data-checked-files>Checked: {store.checkedState.join(', ') || 'none'}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Loading() {
  const [data, setData] = useState<TreeNodeData[]>([
    { label: 'Reports', value: 'reports', hasChildren: true },
    { label: 'Blank', value: 'blank', hasChildren: true },
  ]);
  const attempts = useRef(0);
  const store = useTree({
    onLoadChildren: async (value) => {
      if (value === 'blank') {
        setData((current) => mergeAsyncChildren(current, value, []));
        return;
      }

      attempts.current += 1;
      await new Promise<void>((resolve) => setTimeout(resolve, 2800));
      if (attempts.current === 1) {
        throw new Error('Load failed. Collapse and reopen to retry.');
      }

      setData((current) =>
        mergeAsyncChildren(current, value, [{ label: 'April', value: 'april' }])
      );
    },
  });

  return (
    <>
      <VoiceOverStart />
      <Tree
        aria-label="Monthly reports"
        data={data}
        store={store}
        renderNode={({ node, elementProps, loadError }) => (
          <div {...elementProps}>
            {node.label}
            {loadError && <span> {loadError.message}</span>}
          </div>
        )}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

function simulatePickup(event: React.KeyboardEvent<HTMLUListElement>) {
  if (
    event.target instanceof HTMLElement &&
    event.target.getAttribute('role') === 'treeitem' &&
    event.altKey &&
    event.shiftKey &&
    event.key.startsWith('Arrow')
  ) {
    event.preventDefault();
    event.stopPropagation();
    event.target.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: event.key,
        code: event.code,
        ctrlKey: true,
        bubbles: true,
        cancelable: true,
      })
    );
  }
}

export function Move() {
  const [data, setData] = useState(files);
  const store = useTree({ initialExpandedState: { projects: true } });

  return (
    <>
      <VoiceOverStart />
      <Tree
        aria-label="Move files"
        onKeyDownCapture={simulatePickup}
        data={data}
        store={store}
        onDragDrop={(payload) => setData((current) => moveTreeNode(current, payload))}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Handle() {
  const [data, setData] = useState(files);
  const store = useTree({ initialExpandedState: { projects: true } });

  return (
    <>
      <VoiceOverStart />
      <Tree
        aria-label="Restricted moves"
        onKeyDownCapture={simulatePickup}
        data={data}
        store={store}
        withDragHandle
        allowDrop={({ position }) => position !== 'before'}
        labels={{
          dragDropInstructions: 'Control and arrow to move. Enter drops. Escape cancels.',
          dragDropMove: ({ node, position, target }) => `Moving ${node} ${position} ${target}`,
        }}
        onDragDrop={(payload) => setData((current) => moveTreeNode(current, payload))}
        renderNode={({ node, elementProps, dragHandleProps }) => (
          <div {...elementProps}>
            <span {...dragHandleProps}>Grip </span>
            {node.label}
          </div>
        )}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Action() {
  const [pinned, setPinned] = useState(false);

  return (
    <>
      <VoiceOverStart />
      <Tree
        aria-label="Saved files"
        data={files}
        renderNode={({ node, elementProps }) => (
          <div {...elementProps}>
            {node.label}
            {node.value === 'projects' && (
              <button
                type="button"
                aria-pressed={pinned}
                onClick={(event) => {
                  event.stopPropagation();
                  setPinned((current) => !current);
                }}
              >
                Pin
              </button>
            )}
          </div>
        )}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Empty() {
  return (
    <>
      <VoiceOverStart />
      <Tree aria-label="Empty directory" data={[]} />
      <input aria-label="After" readOnly />
    </>
  );
}
