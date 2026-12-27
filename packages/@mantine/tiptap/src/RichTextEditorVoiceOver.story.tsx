import { useState } from 'react';
import { Details, DetailsContent, DetailsSummary } from '@tiptap/extension-details';
import InvisibleCharacters from '@tiptap/extension-invisible-characters';
import Placeholder from '@tiptap/extension-placeholder';
import { TableKit } from '@tiptap/extension-table';
import { TaskItem } from '@tiptap/extension-task-item';
import TaskList from '@tiptap/extension-task-list';
import { Color, TextStyle } from '@tiptap/extension-text-style';
import { Editor, Extensions, useEditor } from '@tiptap/react';
import { BubbleMenu, FloatingMenu } from '@tiptap/react/menus';
import StarterKit from '@tiptap/starter-kit';
import { VoiceOverStart } from '../../../../.storybook/VoiceOverStart';
import { Link } from './extensions/Link';
import { getTaskListExtension } from './extensions/TaskList';
import { RichTextEditor } from './RichTextEditor';

export default { title: 'VoiceOver/RichTextEditor' };

function useDraft(content = '', extensions: Extensions = [], editable = true) {
  return useEditor({
    extensions: [StarterKit.configure({ link: false }), Link, ...extensions],
    content,
    editable,
    editorProps: { attributes: { 'aria-label': editable ? 'Draft body' : 'Published body' } },
  });
}

function Draft({
  editor,
  toolbar,
  children,
  beforeEditor,
  onSourceCodeTextSwitch,
}: {
  editor: Editor | null;
  toolbar?: React.ReactNode;
  children?: React.ReactNode;
  beforeEditor?: React.ReactNode;
  onSourceCodeTextSwitch?: (active: boolean) => void;
}) {
  return (
    <>
      <VoiceOverStart />
      {beforeEditor}
      <RichTextEditor editor={editor} onSourceCodeTextSwitch={onSourceCodeTextSwitch}>
        {toolbar && (
          <RichTextEditor.Toolbar aria-label="Formatting">{toolbar}</RichTextEditor.Toolbar>
        )}
        {children}
        <RichTextEditor.Content />
      </RichTextEditor>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Basic() {
  const editor = useDraft('', [Placeholder.configure({ placeholder: 'Start a note' })]);
  return (
    <Draft
      editor={editor}
      toolbar={
        <>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Bold />
            <RichTextEditor.Underline disabled />
            <RichTextEditor.Italic />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Control interactive={false}>Style</RichTextEditor.Control>
            <RichTextEditor.ClearFormatting />
            <RichTextEditor.H2 />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Undo />
            <RichTextEditor.Redo />
          </RichTextEditor.ControlsGroup>
        </>
      }
    />
  );
}

export function Loading() {
  const editor = useDraft('<p>Recovered note</p>');
  const [loaded, setLoaded] = useState(false);
  return (
    <Draft
      editor={loaded ? editor : null}
      beforeEditor={
        <button type="button" onClick={() => setLoaded(true)}>
          {loaded ? 'Draft ready' : 'Load draft'}
        </button>
      }
      toolbar={
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
          <RichTextEditor.TableInsert />
          <RichTextEditor.Details />
        </RichTextEditor.ControlsGroup>
      }
    />
  );
}

export function ReadOnly() {
  const editor = useDraft('<h2>Minutes</h2><p>Approved</p>', [], false);
  return <Draft editor={editor} />;
}

export function ReadOnlyTools() {
  const editor = useDraft('<p>Approved</p>', [], false);
  return (
    <Draft
      editor={editor}
      toolbar={
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.H2 />
          <RichTextEditor.Undo />
          <RichTextEditor.Redo />
        </RichTextEditor.ControlsGroup>
      }
    />
  );
}

export function Links() {
  const editor = useDraft();
  return (
    <Draft
      editor={editor}
      toolbar={
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Link />
          <RichTextEditor.Unlink />
          <RichTextEditor.Bold />
        </RichTextEditor.ControlsGroup>
      }
    />
  );
}

function TableDraft({ content }: { content: string }) {
  const editor = useDraft(content, [TableKit]);
  return (
    <Draft
      editor={editor}
      toolbar={
        <>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.TableInsert maxRows={2} maxColumns={2} />
            <RichTextEditor.TableRowAfter />
            <RichTextEditor.TableColumnAfter />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.TableToggleHeaderRow />
            <RichTextEditor.TableMergeCells />
            <RichTextEditor.TableSplitCell />
            <RichTextEditor.TableDelete />
          </RichTextEditor.ControlsGroup>
        </>
      }
    />
  );
}

export function Tables() {
  return <TableDraft content="" />;
}

export function Ledger() {
  return (
    <TableDraft content="<table><tbody><tr><th>Key</th><th>Count</th></tr><tr><td>Ink</td><td>7</td></tr></tbody></table><p>End of ledger</p>" />
  );
}

export function Contextual() {
  const editor = useDraft();
  return (
    <Draft editor={editor}>
      {editor && (
        <>
          <FloatingMenu editor={editor} data-context="block">
            <RichTextEditor.ControlsGroup>
              <RichTextEditor.H2 />
              <RichTextEditor.BulletList />
            </RichTextEditor.ControlsGroup>
          </FloatingMenu>
          <BubbleMenu editor={editor} data-context="selection">
            <RichTextEditor.ControlsGroup>
              <RichTextEditor.Bold />
              <RichTextEditor.Italic />
            </RichTextEditor.ControlsGroup>
          </BubbleMenu>
        </>
      )}
    </Draft>
  );
}

export function Source() {
  const [source, setSource] = useState(false);
  const editor = useDraft('<p><strong>Field note</strong></p>', [
    InvisibleCharacters.configure({ visible: false }),
  ]);
  return (
    <Draft
      editor={editor}
      onSourceCodeTextSwitch={setSource}
      toolbar={
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.SourceCode />
          {!source && <RichTextEditor.InvisibleCharacters />}
          {!source && <RichTextEditor.Bold />}
        </RichTextEditor.ControlsGroup>
      }
    />
  );
}

export function Palette() {
  const editor = useDraft('', [TextStyle, Color]);
  return (
    <Draft
      editor={editor}
      toolbar={
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.ColorPicker colors={['#1c7ed6', '#c92a2a']} />
          <RichTextEditor.Color color="#1c7ed6" />
          <RichTextEditor.UnsetColor />
        </RichTextEditor.ControlsGroup>
      }
    />
  );
}

export function Sections() {
  const editor = useDraft('<p>Park map</p>', [Details, DetailsSummary, DetailsContent]);
  return (
    <Draft
      editor={editor}
      toolbar={
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Details />
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
        </RichTextEditor.ControlsGroup>
      }
    />
  );
}

export function Tasks() {
  const editor = useDraft('', [
    getTaskListExtension(TaskList),
    TaskItem.configure({ nested: true }),
  ]);
  return (
    <Draft
      editor={editor}
      toolbar={
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.TaskList />
          <RichTextEditor.TaskListSink />
          <RichTextEditor.TaskListLift />
        </RichTextEditor.ControlsGroup>
      }
    />
  );
}
