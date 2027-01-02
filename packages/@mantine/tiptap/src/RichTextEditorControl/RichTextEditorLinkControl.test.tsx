import { act, waitFor } from '@testing-library/react';
import { Editor, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { render, screen, userEvent } from '@mantine-tests/core';
import { Link } from '../extensions/Link';
import { RichTextEditor } from '../RichTextEditor';

const labels = {
  linkEditorExternalLink: 'Abrir enlace en una pestaña nueva',
  linkEditorInternalLink: 'Abrir enlace en la misma pestaña',
};

function TestEditor({
  content = '<p>Mantine</p>',
  onEditor,
  attributes,
  ...props
}: {
  content?: string;
  onEditor?: (editor: Editor | null) => void;
  attributes?: RichTextEditor.Props['attributes'];
  disableTooltips?: boolean;
  initialExternal?: boolean;
}) {
  const editor = useEditor({
    extensions: [StarterKit.configure({ link: false }), Link],
    content,
    immediatelyRender: true,
  });

  onEditor?.(editor);

  return (
    <RichTextEditor editor={editor} labels={labels} attributes={attributes}>
      <RichTextEditor.Toolbar>
        <RichTextEditor.Link {...props} />
      </RichTextEditor.Toolbar>
      <RichTextEditor.Content />
    </RichTextEditor>
  );
}

async function openLinkEditor() {
  await userEvent.click(screen.getByRole('button', { name: 'Link' }));
  const input = await screen.findByLabelText('Enter URL');
  await waitFor(() => expect(input).toHaveFocus());
  return input;
}

beforeAll(() => {
  Range.prototype.getClientRects = () => [] as unknown as DOMRectList;
  Range.prototype.getBoundingClientRect = () => new DOMRect(0, 0, 0, 0);
});

describe('@mantine/tiptap/RichTextEditorLinkControl', () => {
  it('opens on mouse press without focusing the toolbar button', async () => {
    const user = userEvent.setup();
    render(<TestEditor />);
    const target = screen.getByRole('button', { name: 'Link' });
    const onFocus = jest.fn();
    target.addEventListener('focus', onFocus);
    await user.pointer({ target, keys: '[MouseLeft>]' });
    expect(screen.getByLabelText('Enter URL')).toBeInTheDocument();
    expect(onFocus).not.toHaveBeenCalled();
    await user.pointer('[/MouseLeft]');
    await waitFor(() => expect(screen.getByLabelText('Enter URL')).toHaveFocus());
  });

  it('reflects the selected link immediately when the editor changes', () => {
    const linked = new Editor({
      extensions: [StarterKit.configure({ link: false }), Link],
      content: '<p><a href="https://mantine.dev">Mantine</a></p>',
    });
    const plain = new Editor({ extensions: [StarterKit], content: '<p>Mantine</p>' });
    linked.commands.selectAll();
    plain.commands.selectAll();

    const view = (editor: Editor | null) => (
      <RichTextEditor editor={editor}>
        <RichTextEditor.Toolbar>
          <RichTextEditor.Link />
        </RichTextEditor.Toolbar>
        <RichTextEditor.Content />
      </RichTextEditor>
    );
    const { rerender, unmount } = render(view(null));
    const button = screen.getByRole('button', { name: 'Link' });
    expect(button).toHaveAttribute('aria-pressed', 'false');

    rerender(view(linked));
    expect(button).toHaveAttribute('aria-pressed', 'true');
    rerender(view(plain));
    expect(button).toHaveAttribute('aria-pressed', 'false');
    rerender(view(linked));
    expect(button).toHaveAttribute('aria-pressed', 'true');

    unmount();
    linked.destroy();
    plain.destroy();
  });

  it.each([false, true])(
    'keeps the translated toggle name through Space and blur (disableTooltips: %s)',
    async (disableTooltips) => {
      render(<TestEditor disableTooltips={disableTooltips} />);
      await openLinkEditor();
      const name = labels.linkEditorExternalLink;
      const toggle = screen.getByRole('button', { name, pressed: false });

      await userEvent.tab();
      expect(toggle).toHaveFocus();
      expect(toggle).toHaveAccessibleDescription(
        disableTooltips ? '' : labels.linkEditorInternalLink
      );

      await userEvent.keyboard('[Space]');
      expect(screen.getByRole('button', { name, pressed: true })).toHaveFocus();
      expect(toggle).toHaveAccessibleDescription(
        disableTooltips ? '' : labels.linkEditorExternalLink
      );

      await userEvent.keyboard('[Space]');
      expect(screen.getByRole('button', { name, pressed: false })).toHaveFocus();

      await userEvent.tab();
      expect(toggle).not.toHaveFocus();
      await waitFor(() => expect(toggle).not.toHaveAccessibleDescription());
      expect(toggle).toHaveAccessibleName(name);
    }
  );

  it('lets author attributes override the destination toggle defaults', async () => {
    render(
      <TestEditor
        attributes={{
          linkEditorExternalControl: { 'aria-label': 'New tab', 'aria-pressed': true },
        }}
      />
    );
    await openLinkEditor();
    expect(screen.getByRole('button', { name: 'New tab', pressed: true })).toBeInTheDocument();
  });

  it('restores initialExternal after dismissing an unsaved change', async () => {
    render(<TestEditor initialExternal disableTooltips />);
    const input = await openLinkEditor();
    const name = labels.linkEditorExternalLink;
    await userEvent.tab();
    expect(screen.getByRole('button', { name, pressed: true })).toHaveFocus();
    await userEvent.keyboard('[Space]');
    expect(screen.getByRole('button', { name, pressed: false })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(input).not.toBeInTheDocument());

    await openLinkEditor();
    expect(screen.getByRole('button', { name, pressed: true })).toBeInTheDocument();
  });

  it.each([
    { target: undefined, initialExternal: undefined, pressed: false },
    { target: undefined, initialExternal: true, pressed: true },
    { target: '_self', initialExternal: true, pressed: false },
    { target: '_blank', initialExternal: false, pressed: true },
  ])(
    'opens and saves the destination for target=$target and initialExternal=$initialExternal',
    async ({ target, initialExternal, pressed }) => {
      let editor: Editor | null = null;
      const content = target
        ? `<p><a href="https://mantine.dev" target="${target}">Mantine</a></p>`
        : undefined;
      render(
        <TestEditor
          content={content}
          initialExternal={initialExternal}
          onEditor={(e) => (editor = e)}
        />
      );
      act(() => {
        editor!.commands.selectAll();
      });

      const input = await openLinkEditor();
      expect(input).toHaveValue(target ? 'https://mantine.dev' : '');
      expect(
        screen.getByRole('button', { name: labels.linkEditorExternalLink, pressed })
      ).toBeInTheDocument();

      const href = 'https://mantine.dev/core';
      await userEvent.clear(input);
      await userEvent.type(input, href);
      await userEvent.click(screen.getByRole('button', { name: 'Save' }));
      expect(editor!.getAttributes('link')).toMatchObject({
        href,
        target: pressed ? '_blank' : null,
      });
    }
  );
});
