import { useState } from 'react';
import { VoiceOverStart } from '../../../../../.storybook/VoiceOverStart';
import { CodeHighlightFileTree } from './CodeHighlightFileTree';

export default { title: 'VoiceOver/CodeHighlightFileTree' };

const notes = { fileName: 'Notes.md', code: 'Release notes', pinned: true };
const project = [
  notes,
  { fileName: 'Readme.md', code: 'Getting started' },
  { fileName: 'src/Main.ts', code: 'Launch service' },
  { fileName: 'src/Parse.ts', code: 'Read settings' },
];
const chapters = [
  { fileName: 'Index.md', code: 'Contents' },
  { fileName: 'book/part/Chapter.md', code: 'First chapter' },
];
const options = [notes, project[2], { fileName: 'tests/Main.ts', code: 'Check service' }];

export function Project() {
  const [active, setActive] = useState('Readme.md');

  return (
    <>
      <VoiceOverStart />
      <CodeHighlightFileTree
        code={project}
        hideTreeBelow={1}
        pinnedLabel="Shortcuts"
        treeLabel="Project files"
        activeFile={active}
        onActiveFileChange={setActive}
        defaultExpandedFolders={[]}
        withCopyButton={false}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Picker() {
  const [compact, setCompact] = useState(true);

  return (
    <>
      <VoiceOverStart />
      <CodeHighlightFileTree
        code={options}
        hideTreeBelow={compact ? 100000 : 1}
        selectLabel="Choose source"
        defaultExpandedFolders={[]}
        withCopyButton={false}
      />
      <button type="button" onClick={() => setCompact(!compact)}>
        {compact ? 'Browse folders' : 'Use picker'}
      </button>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Workspace() {
  const [stage, setStage] = useState(0);
  const [active, setActive] = useState('Index.md');
  const actions = ['Load book', 'Open chapter', 'Pin chapter', 'Unpin chapter'];
  const code = stage === 0 ? [] : [chapters[0], { ...chapters[1], pinned: stage === 3 }];

  return (
    <>
      <VoiceOverStart />
      <button
        type="button"
        onClick={() => {
          if (stage === 1) {
            setActive('book/part/Chapter.md');
          }
          setStage(stage === 3 ? 2 : stage + 1);
        }}
      >
        {actions[stage]}
      </button>
      <CodeHighlightFileTree
        code={code}
        activeFile={active}
        onActiveFileChange={setActive}
        defaultExpandedFolders={[]}
        hideTreeBelow={1}
        withCopyButton={false}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Preview() {
  return (
    <>
      <VoiceOverStart />
      <CodeHighlightFileTree
        code={[{ ...notes, code: 'Release notes\nInstall\nConfigure\nStart\nCheck\nFinish' }]}
        hideTreeBelow={1}
        defaultExpanded={false}
        maxCollapsedHeight={80}
        withExpandButton
        withCopyButton={false}
      />
      <input aria-label="After" readOnly />
    </>
  );
}
