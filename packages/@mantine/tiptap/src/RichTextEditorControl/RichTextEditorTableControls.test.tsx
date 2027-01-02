import { act, waitFor } from '@testing-library/react';
import { TableKit } from '@tiptap/extension-table';
import { Editor, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { render, screen, userEvent } from '@mantine-tests/core';
import { RichTextEditor } from '../RichTextEditor';

interface TableTestEditorProps {
  withTable?: boolean;
  content?: string;
  insertDisabled?: boolean;
  insertProps?: React.ComponentProps<typeof RichTextEditor.TableInsert>;
  columnBeforeDisabled?: boolean;
  headerProps?: React.ComponentProps<typeof RichTextEditor.TableToggleHeaderRow>;
  attributes?: React.ComponentProps<typeof RichTextEditor>['attributes'];
  onEditor?: (editor: Editor | null) => void;
}

function TableTestEditor({
  withTable = true,
  content,
  insertDisabled,
  insertProps,
  columnBeforeDisabled,
  headerProps,
  attributes,
  onEditor,
}: TableTestEditorProps) {
  const editor = useEditor({
    extensions: withTable ? [StarterKit, TableKit] : [StarterKit],
    content: content ?? '<p></p>',
    shouldRerenderOnTransaction: !headerProps,
  });

  onEditor?.(editor);

  return (
    <RichTextEditor editor={editor} attributes={attributes}>
      <RichTextEditor.Toolbar>
        <RichTextEditor.TableInsert disabled={insertDisabled} {...insertProps} />
        <RichTextEditor.TableColumnBefore disabled={columnBeforeDisabled} />
        <RichTextEditor.TableRowAfter />
        <RichTextEditor.TableDelete />
        {headerProps && <RichTextEditor.TableToggleHeaderRow {...headerProps} />}
      </RichTextEditor.Toolbar>
      <RichTextEditor.Content />
    </RichTextEditor>
  );
}

const tableContent = `
  <table>
    <tr><th>A</th><th>B</th></tr>
    <tr><td>1</td><td>2</td></tr>
  </table>
`;

beforeAll(() => {
  Range.prototype.getClientRects = () => [] as unknown as DOMRectList;
  Range.prototype.getBoundingClientRect = () => new DOMRect(0, 0, 0, 0);
});

describe('@mantine/tiptap/RichTextEditor table controls', () => {
  it('reports the first row from a body cell and follows activation, undo and selection exit', async () => {
    let editor: Editor | null = null;
    render(
      <TableTestEditor
        headerProps={{}}
        content={`${tableContent}<p>Outside</p>`}
        onEditor={(value) => (editor = value)}
      />
    );
    const control = await screen.findByRole('button', { name: 'Toggle header row', pressed: true });
    const select = (text: string) =>
      act(() => {
        editor!.state.doc.descendants((node, pos) => {
          if (node.isText && node.text === text) {
            editor!.commands.setTextSelection(pos);
          }
        });
      });
    select('2');
    expect(control).toHaveAttribute('aria-pressed', 'true');
    expect(control).not.toHaveAttribute('data-active');
    await userEvent.click(control);
    await waitFor(() => expect(control).toHaveAttribute('aria-pressed', 'false'));
    expect(editor!.getHTML()).not.toContain('<th');
    act(() => {
      editor!.commands.undo();
    });
    await waitFor(() => expect(control).toHaveAttribute('aria-pressed', 'true'));
    expect(editor!.getHTML().match(/<th/g)).toHaveLength(2);
    select('Outside');
    await waitFor(() => expect(control).toBeDisabled());
    expect(control).not.toHaveAttribute('aria-pressed');
  });

  it('reports a mixed first row as unpressed, even when the first cell is a header', async () => {
    render(
      <TableTestEditor
        headerProps={{}}
        content={tableContent.replace('<th>B</th>', '<td>B</td>')}
      />
    );
    const control = await screen.findByRole('button', {
      name: 'Toggle header row',
      pressed: false,
    });
    await userEvent.click(control);
    await waitFor(() => expect(control).toHaveAttribute('aria-pressed', 'true'));
  });

  it('preserves a pressed state supplied by the underlying button theme', async () => {
    render(<TableTestEditor headerProps={{}} content={tableContent} />, {
      components: { UnstyledButton: { defaultProps: { 'aria-pressed': 'mixed' } } },
    });
    expect(await screen.findByLabelText('Toggle header row')).toHaveAttribute(
      'aria-pressed',
      'mixed'
    );
  });

  it('reports the header row with functional button defaults and a spanning header', async () => {
    render(
      <TableTestEditor
        headerProps={{}}
        content={tableContent.replace('<th>A</th><th>B</th>', '<th colspan="2">AB</th>')}
      />,
      { components: { UnstyledButton: { defaultProps: () => ({ className: 'custom' }) } } }
    );
    const control = await screen.findByRole('button', { name: 'Toggle header row' });
    await waitFor(() => expect(control).toBeEnabled());
    expect(control).toHaveAttribute('aria-pressed', 'true');
  });

  it('does not infer a pressed state for custom control roots', async () => {
    const { rerender } = render(
      <TableTestEditor
        headerProps={{}}
        attributes={{ control: { component: 'a', href: '#table' } }}
        content={tableContent}
      />
    );
    const link = await screen.findByRole('link', { name: 'Toggle header row' });
    expect(link).not.toHaveAttribute('aria-pressed');
    rerender(
      <TableTestEditor
        headerProps={{}}
        attributes={{
          control: {
            renderRoot: (props: React.ComponentProps<'a'>) => <a href="#custom" {...props} />,
          },
        }}
        content={tableContent}
      />
    );
    const customLink = screen.getByRole('link', { name: 'Toggle header row' });
    expect(customLink).toHaveAttribute('href', '#custom');
    expect(customLink).not.toHaveAttribute('aria-pressed');
  });

  it('respects active, explicit aria-pressed and noninteractive controls', async () => {
    const { rerender } = render(
      <TableTestEditor headerProps={{ active: false }} content={tableContent} />
    );
    const control = await screen.findByRole('button', {
      name: 'Toggle header row',
      pressed: false,
    });
    rerender(<TableTestEditor headerProps={{ 'aria-pressed': 'mixed' }} content={tableContent} />);
    expect(control).toHaveAttribute('aria-pressed', 'mixed');
    rerender(<TableTestEditor headerProps={{ interactive: false }} content={tableContent} />);
    expect(control).not.toHaveAttribute('aria-pressed');
    rerender(
      <TableTestEditor
        headerProps={{ role: 'button' }}
        attributes={{ control: { role: 'link' } }}
        content={tableContent}
      />
    );
    expect(control).toHaveAttribute('role', 'link');
    expect(control).not.toHaveAttribute('aria-pressed');
  });

  it('disables all table controls when the table extension is not installed', async () => {
    render(<TableTestEditor withTable={false} headerProps={{}} />);

    const insert = await screen.findByLabelText('Insert table');
    const columnBefore = await screen.findByLabelText('Add column before');
    const rowAfter = await screen.findByLabelText('Add row after');
    const deleteTable = await screen.findByLabelText('Delete table');

    await waitFor(() => expect(insert).toBeDisabled());
    expect(columnBefore).toBeDisabled();
    expect(rowAfter).toBeDisabled();
    expect(deleteTable).toBeDisabled();
    expect(screen.getByLabelText('Toggle header row')).not.toHaveAttribute('aria-pressed');
  });

  it('disables manipulation controls when the cursor is not inside a table', async () => {
    render(<TableTestEditor content="<p>Outside table</p>" />);

    const columnBefore = await screen.findByLabelText('Add column before');
    await waitFor(() => expect(columnBefore).toBeDisabled());
  });

  it('enables manipulation controls when the cursor is inside a table', async () => {
    let editor: Editor | null = null;
    render(<TableTestEditor content={tableContent} onEditor={(e) => (editor = e)} />);

    const columnBefore = await screen.findByLabelText('Add column before');
    await waitFor(() => expect(editor).not.toBeNull());

    act(() => {
      editor!.chain().focus('start', { scrollIntoView: false }).run();
    });

    await waitFor(() => expect(columnBefore).not.toBeDisabled());
  });

  it('honors a caller-provided disabled prop on TableInsert even when the extension is available', async () => {
    render(<TableTestEditor insertDisabled />);

    const insert = await screen.findByLabelText('Insert table');
    await waitFor(() => expect(insert).toBeDisabled());
  });

  it('renders the TableInsert picker in a portal so it is not clipped by the editor root', async () => {
    // The editor root sets `overflow: clip`, so a non-portaled dropdown taller than the
    // editor is cut off. Portals are disabled in the default test env, hence `env: 'default'`.
    const { container } = render(<TableTestEditor />, undefined, { env: 'default' });

    const insertControl = await screen.findByLabelText('Insert table');
    await userEvent.click(insertControl);

    const cell = await screen.findByLabelText('Insert 1 × 1 table');
    const editorRoot = container.querySelector('[class*="RichTextEditor-root"]');

    expect(editorRoot).not.toBeNull();
    expect(editorRoot!.contains(cell)).toBe(false);
  });

  it('does not open the table picker when the click handler cancels activation', async () => {
    const onOpen = jest.fn();
    const onClick = jest.fn((event: React.MouseEvent) => event.preventDefault());
    render(<TableTestEditor insertProps={{ onClick, popoverProps: { onOpen } }} />);
    await userEvent.click(await screen.findByLabelText('Insert table'));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onOpen).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens on mouse press and inserts a table with the size selected in the grid picker', async () => {
    const user = userEvent.setup();
    let editor: Editor | null = null;
    render(<TableTestEditor onEditor={(e) => (editor = e)} />);

    const insertControl = await screen.findByLabelText('Insert table');
    await user.pointer({ target: insertControl, keys: '[MouseLeft>]' });
    expect(screen.getByLabelText('Insert 3 × 2 table')).toBeInTheDocument();
    await user.pointer('[/MouseLeft]');

    const cell = await screen.findByLabelText('Insert 3 × 2 table');
    await userEvent.click(cell);

    await waitFor(() => expect(editor!.getHTML()).toContain('<table'));

    const html = editor!.getHTML();
    const rows = html.match(/<tr/g) ?? [];
    const headerCells = html.match(/<th/g) ?? [];
    expect(rows).toHaveLength(2);
    expect(headerCells).toHaveLength(3);
  });

  it('does not let disabled={false} enable a control whose command is unavailable', async () => {
    render(<TableTestEditor withTable={false} columnBeforeDisabled={false} />);

    await waitFor(() =>
      expect(screen.getByLabelText('Add column before')).toHaveAttribute('data-disabled')
    );

    expect(screen.getByLabelText('Add column before')).toBeDisabled();
  });
});
