import { createRef } from 'react';
import { act, fireEvent, waitFor } from '@testing-library/react';
import { Color, TextStyle } from '@tiptap/extension-text-style';
import { Editor, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import type { ColorPickerProps, PopoverProps } from '@mantine/core';
import { createContextContainer, render, screen, tests, userEvent } from '@mantine-tests/core';
import { Link } from './extensions/Link';
import { RichTextEditor, RichTextEditorProps, RichTextEditorStylesNames } from './RichTextEditor';
import {
  RichTextEditorContent,
  RichTextEditorContentProps,
} from './RichTextEditorContent/RichTextEditorContent';
import {
  RichTextEditorToolbar,
  RichTextEditorToolbarProps,
} from './RichTextEditorToolbar/RichTextEditorToolbar';

const defaultProps: RichTextEditorProps = {
  editor: null,
  children: null,
};

function TestEditor({
  content = '<p>Hello world</p>',
  onEditor,
  children,
}: {
  content?: string;
  onEditor?: (editor: Editor | null) => void;
  children?: React.ReactNode;
}) {
  const editor = useEditor({
    extensions: [StarterKit.configure({ link: false }), Link, TextStyle, Color],
    content,
    immediatelyRender: true,
    editorProps: { attributes: { 'aria-label': 'Editor content' } },
  });

  onEditor?.(editor);

  return (
    <RichTextEditor editor={editor}>
      <RichTextEditor.Toolbar>{children}</RichTextEditor.Toolbar>
      <RichTextEditor.Content />
    </RichTextEditor>
  );
}

beforeAll(() => {
  const emptyRect = () => new DOMRect(0, 0, 0, 0);
  Range.prototype.getClientRects = () => [] as unknown as DOMRectList;
  Range.prototype.getBoundingClientRect = emptyRect;
});

describe('@mantine/tiptap/RichTextEditor', () => {
  tests.itSupportsSystemProps<RichTextEditorProps, RichTextEditorStylesNames>({
    component: RichTextEditor,
    props: defaultProps,
    children: true,
    displayName: '@mantine/tiptap/RichTextEditor',
    stylesApiSelectors: ['root'],
    variant: false,
  });

  tests.axe([
    <TestEditor key="1">
      <RichTextEditor.ControlsGroup>
        <RichTextEditor.Bold />
        <RichTextEditor.Italic />
        <RichTextEditor.Link />
      </RichTextEditor.ControlsGroup>
    </TestEditor>,
  ]);

  it('exposes static components', () => {
    expect(RichTextEditor.Toolbar).toBe(RichTextEditorToolbar);
    expect(RichTextEditor.Content).toBe(RichTextEditorContent);
  });
});

describe('@mantine/tiptap/RichTextEditorToolbar', () => {
  tests.itSupportsSystemProps<RichTextEditorToolbarProps>({
    component: createContextContainer(RichTextEditorToolbar, RichTextEditor, defaultProps),
    props: {},
    children: true,
    displayName: '@mantine/tiptap/RichTextEditorToolbar',
    stylesApiName: 'RichTextEditor',
    stylesApiSelectors: ['toolbar'],
    selector: '[role="toolbar"]',
    providerStylesApi: false,
    compound: true,
    variant: false,
  });

  tests.itThrowsContextError({
    component: RichTextEditorToolbar,
    props: {},
    error: 'RichTextEditor component was not found in tree',
  });

  it('retains a tab stop when an initially hidden ancestor is revealed', async () => {
    const editor = (
      <TestEditor>
        <RichTextEditor.Bold />
        <RichTextEditor.Italic />
      </TestEditor>
    );
    const { rerender } = render(<div style={{ visibility: 'hidden' }}>{editor}</div>);
    const bold = await screen.findByLabelText('Bold');
    await waitFor(() => expect(bold).not.toBeDisabled());
    rerender(<div>{editor}</div>);
    await waitFor(() => expect(bold).toHaveAttribute('tabindex', '0'));
  });

  it('keeps the first visible control tabbable and skips hidden controls on wrap', async () => {
    render(
      <TestEditor>
        <RichTextEditor.Bold style={{ display: 'none' }} />
        <RichTextEditor.ControlsGroup style={{ display: 'none' }}>
          <RichTextEditor.Strikethrough />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.Italic />
        <RichTextEditor.Underline />
      </TestEditor>
    );

    const italic = await screen.findByLabelText('Italic');
    await waitFor(() => expect(italic).toHaveAttribute('tabindex', '0'));
    act(() => italic.focus());
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByLabelText('Underline')).toHaveFocus();
  });

  it('has toolbar role with a single tab stop', async () => {
    render(
      <TestEditor>
        <RichTextEditor.Bold />
        <RichTextEditor.Italic />
        <RichTextEditor.Underline />
      </TestEditor>
    );

    const toolbar = screen.getByRole('toolbar');
    expect(toolbar).toHaveAttribute('aria-orientation', 'horizontal');

    const bold = await screen.findByLabelText('Bold');
    await waitFor(() => expect(bold).not.toBeDisabled());
    await waitFor(() => expect(bold).toHaveAttribute('tabindex', '0'));
    expect(screen.getByLabelText('Italic')).toHaveAttribute('tabindex', '-1');
    expect(screen.getByLabelText('Underline')).toHaveAttribute('tabindex', '-1');
  });

  it('moves focus between controls with arrow keys, Home and End', async () => {
    render(
      <TestEditor>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Underline />
        </RichTextEditor.ControlsGroup>
      </TestEditor>
    );

    const bold = await screen.findByLabelText('Bold');
    const italic = screen.getByLabelText('Italic');
    const underline = screen.getByLabelText('Underline');
    await waitFor(() => expect(underline).not.toBeDisabled());

    act(() => bold.focus());

    await userEvent.keyboard('{ArrowRight}');
    expect(italic).toHaveFocus();
    expect(italic).toHaveAttribute('tabindex', '0');
    expect(bold).toHaveAttribute('tabindex', '-1');

    await userEvent.keyboard('{ArrowRight}');
    expect(underline).toHaveFocus();

    await userEvent.keyboard('{ArrowRight}');
    expect(bold).toHaveFocus();

    await userEvent.keyboard('{ArrowLeft}');
    expect(underline).toHaveFocus();

    await userEvent.keyboard('{Home}');
    expect(bold).toHaveFocus();

    await userEvent.keyboard('{End}');
    expect(underline).toHaveFocus();
  });
});

describe('@mantine/tiptap/RichTextEditorContent', () => {
  tests.itSupportsSystemProps<RichTextEditorContentProps>({
    component: createContextContainer(RichTextEditorContent, RichTextEditor, {
      ...defaultProps,
      withTypographyStyles: false,
    }),
    props: {},
    displayName: '@mantine/tiptap/RichTextEditorContent',
    stylesApiName: 'RichTextEditor',
    stylesApiSelectors: ['content'],
    selector: '.mantine-RichTextEditor-content',
    providerStylesApi: false,
    compound: true,
    variant: false,
    size: false,
    polymorphic: false,
  });

  it('renders editor content', () => {
    render(<TestEditor content="<p>Editor text</p>" />);
    expect(screen.getByText('Editor text')).toBeInTheDocument();
  });

  it.each([false, true])(
    'exposes silent editability changes on the actual textbox with typography %s',
    async (withTypographyStyles) => {
      const onUpdate = jest.fn();
      const editor = new Editor({
        extensions: [StarterKit],
        content: '<p>Approved</p>',
        editable: false,
        editorProps: { attributes: { 'aria-label': 'Published body' } },
        onUpdate,
      });
      const ref = createRef<HTMLDivElement>();
      const { unmount } = render(
        <RichTextEditor editor={editor} withTypographyStyles={withTypographyStyles}>
          <RichTextEditor.Content ref={ref} />
        </RichTextEditor>
      );
      const host = screen.getByRole('textbox', { name: 'Published body' });
      expect(host).toBe(editor.view.dom);
      expect(host.parentElement).toBe(ref.current);
      expect(ref.current).not.toHaveAttribute('aria-readonly');
      expect(host).toHaveAttribute('aria-readonly', 'true');

      await act(async () => editor.setEditable(true, false));
      expect(host).not.toHaveAttribute('aria-readonly');
      await act(async () => editor.setEditable(false, false));
      expect(host).toHaveAttribute('aria-readonly', 'true');
      expect(onUpdate).not.toHaveBeenCalled();
      expect(editor.getHTML()).toBe('<p>Approved</p>');

      unmount();
      expect(host).not.toHaveAttribute('aria-readonly');
      expect(editor.isDestroyed).toBe(false);
      editor.destroy();
    }
  );

  it('preserves caller semantics when the host changes role or takes over the read-only state', async () => {
    const editor = new Editor({
      extensions: [StarterKit],
      editable: false,
      editorProps: { attributes: { role: 'document' } },
    });
    const { unmount } = render(
      <RichTextEditor editor={editor}>
        <RichTextEditor.Content />
      </RichTextEditor>
    );
    const host = editor.view.dom;
    expect(host).not.toHaveAttribute('aria-readonly');
    const setAttributes = (attributes: Record<string, string>) =>
      editor.setOptions({ editorProps: { attributes } });
    await act(async () => setAttributes({ role: 'textbox' }));
    expect(host).toHaveAttribute('aria-readonly', 'true');
    await act(async () => setAttributes({ role: 'document' }));
    expect(host).not.toHaveAttribute('aria-readonly');
    await act(async () => setAttributes({ role: 'textbox', 'aria-readonly': 'false' }));
    expect(host).toHaveAttribute('aria-readonly', 'false');
    await act(async () => setAttributes({ role: 'textbox' }));
    expect(host).toHaveAttribute('aria-readonly', 'true');
    act(() => setAttributes({ role: 'textbox', 'aria-readonly': 'true' }));
    unmount();
    expect(host).toHaveAttribute('aria-readonly', 'true');
    editor.destroy();
  });

  it('restores the read-only fallback when a caller adds and withdraws an override in one update', async () => {
    const editor = new Editor({ extensions: [StarterKit], editable: false });
    const { unmount } = render(
      <RichTextEditor editor={editor}>
        <RichTextEditor.Content />
      </RichTextEditor>
    );
    const host = editor.view.dom;
    const override = { editorProps: { attributes: { 'aria-readonly': 'false' } } };
    expect(host).toHaveAttribute('aria-readonly', 'true');

    await act(async () => {
      editor.setOptions(override);
      editor.setOptions({ editorProps: { attributes: {} } });
    });
    expect(host).toHaveAttribute('aria-readonly', 'true');

    await act(async () => {
      editor.setEditable(true, false);
      editor.setOptions(override);
    });
    expect(host).toHaveAttribute('aria-readonly', 'false');
    unmount();
    expect(host).toHaveAttribute('aria-readonly', 'false');
    editor.destroy();
  });

  it('releases the previous textbox on editor replacement and leaves an external removal intact', async () => {
    const first = new Editor({ extensions: [StarterKit], editable: false });
    const second = new Editor({ extensions: [StarterKit], editable: false });
    const view = (editor: Editor | null) => (
      <RichTextEditor editor={editor}>
        <RichTextEditor.Content />
      </RichTextEditor>
    );
    const { rerender, unmount } = render(view(null));
    rerender(view(first));
    const firstHost = first.view.dom;
    expect(firstHost).toHaveAttribute('aria-readonly', 'true');
    rerender(view(second));
    const secondHost = second.view.dom;
    expect(firstHost).not.toHaveAttribute('aria-readonly');
    expect(secondHost).toHaveAttribute('aria-readonly', 'true');

    await act(async () => secondHost.removeAttribute('aria-readonly'));
    expect(secondHost).not.toHaveAttribute('aria-readonly');
    await act(async () => second.setEditable(true));
    await act(async () => second.setEditable(false));
    expect(secondHost).toHaveAttribute('aria-readonly', 'true');
    rerender(view(null));
    expect(secondHost).not.toHaveAttribute('aria-readonly');
    unmount();
    first.destroy();
    second.destroy();
  });
});

describe('@mantine/tiptap/RichTextEditorControl', () => {
  it('does not hide non-interactive control from assistive technologies', () => {
    render(
      <RichTextEditor editor={null}>
        <RichTextEditor.Control interactive={false} aria-label="label-control" />
      </RichTextEditor>
    );

    const control = screen.getByLabelText('label-control');
    expect(control).not.toHaveAttribute('aria-hidden');
    expect(control).toHaveAttribute('tabindex', '-1');
  });

  it('does not throw when controls are used after the editor is destroyed', async () => {
    let editor: Editor | null = null;
    render(
      <TestEditor onEditor={(e) => (editor = e)}>
        <RichTextEditor.Bold />
        <RichTextEditor.Link />
        <RichTextEditor.ColorPicker colors={['#ff0000']} />
        <RichTextEditor.Color color="#ff0000" />
      </TestEditor>
    );

    const bold = await screen.findByLabelText('Bold');
    await waitFor(() => expect(bold).not.toBeDisabled());

    act(() => {
      editor!.destroy();
    });

    await userEvent.click(bold);
    await userEvent.click(screen.getByLabelText('Set text color #ff0000'));
    expect(screen.getByRole('toolbar')).toBeInTheDocument();
  });
});

describe('@mantine/tiptap/RichTextEditorColorPickerControl', () => {
  it('opens the palette on mouse press', async () => {
    const user = userEvent.setup();
    render(
      <TestEditor>
        <RichTextEditor.ColorPicker colors={['#ff0000']} />
      </TestEditor>
    );
    const target = screen.getByRole('button', { name: 'Text color' });
    await user.pointer({ target, keys: '[MouseLeft>]' });
    expect(screen.getByLabelText('Set text color #ff0000')).toBeInTheDocument();
    await user.pointer('[/MouseLeft]');
    expect(target).toHaveAttribute('aria-expanded', 'true');
  });

  async function openCustomPicker({
    colorPickerProps,
    popoverProps,
    content = '<p>a<span style="color: #1c7ed6">b</span></p>',
  }: {
    colorPickerProps?: ColorPickerProps;
    popoverProps?: PopoverProps;
    content?: string;
  } = {}) {
    let editor: Editor | null = null;
    render(
      <TestEditor content={content} onEditor={(e) => (editor = e)}>
        <RichTextEditor.ColorPicker
          colors={['#1c7ed6']}
          popoverProps={popoverProps}
          colorPickerProps={{
            hueLabel: 'Hue',
            saturationLabel: 'Saturation',
            alphaLabel: 'Alpha',
            ...colorPickerProps,
          }}
        />
      </TestEditor>
    );

    const target = screen.getByRole('button', { name: 'Text color' });
    await waitFor(() => expect(editor).not.toBeNull());
    act(() => {
      editor!.commands.setTextSelection({ from: 2, to: 3 });
    });
    const { doc, selection } = editor!.state;
    if (!popoverProps?.opened) {
      act(() => target.focus());
      await userEvent.keyboard('{Enter}');
    }

    await waitFor(() => expect(screen.getByLabelText('Set text color #1c7ed6')).toHaveFocus());
    await userEvent.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Color picker' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    const save = screen.getByRole('button', { name: 'Save' });
    const hue = screen.getByRole('slider', { name: 'Hue' });
    return { editor: editor!, target, doc, selection, save, hue };
  }

  async function waitForEditorFocusFrame() {
    await act(async () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
  }

  it.each(['Enter', 'Space'])('returns focus to Text color on Cancel with %s', async (key) => {
    let editor: Editor | null = null;
    render(
      <TestEditor onEditor={(e) => (editor = e)}>
        <RichTextEditor.ColorPicker colors={['#ff0000']} />
      </TestEditor>
    );

    const target = screen.getByRole('button', { name: 'Text color' });
    await waitFor(() => expect(editor).not.toBeNull());
    act(() => {
      editor!.commands.setTextSelection({ from: 1, to: 6 });
      target.focus();
    });
    const { doc, selection } = editor!.state;

    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByLabelText('Set text color #ff0000')).toHaveFocus());
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await userEvent.keyboard(`[${key}]`);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(target).toHaveFocus();
    expect(target).toHaveAttribute('aria-expanded', 'false');
    expect(editor!.state.doc.eq(doc)).toBe(true);
    expect(editor!.state.selection.eq(selection)).toBe(true);
  });

  it('does not focus Text color on pointer cancellation', async () => {
    render(
      <TestEditor>
        <RichTextEditor.ColorPicker colors={['#ff0000']} />
      </TestEditor>
    );

    const target = screen.getByRole('button', { name: 'Text color' });
    await userEvent.click(target);
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(target).not.toHaveFocus();
  });

  it('keeps Hue focused across live color changes and returns to Text color on Save', async () => {
    const { editor, target, selection, hue, save } = await openCustomPicker();
    const onBlur = jest.fn();
    hue.addEventListener('blur', onBlur);
    await userEvent.tab({ shift: true });
    await userEvent.tab({ shift: true });
    expect(hue).toHaveFocus();
    expect(hue).toHaveAttribute('aria-valuetext', '208°');

    await userEvent.keyboard('{ArrowRight}');
    expect(editor.getAttributes('textStyle').color).toBe('#1c47d6');
    await waitForEditorFocusFrame();
    expect(hue).toHaveFocus();
    expect(hue).toHaveAttribute('aria-valuenow', '226');
    expect(target).toHaveAttribute('aria-expanded', 'true');

    await userEvent.keyboard('{ArrowRight}');
    await waitForEditorFocusFrame();
    expect(hue).toHaveFocus();
    expect(onBlur).not.toHaveBeenCalled();
    expect(hue).toHaveAttribute('aria-valuenow', '244');
    expect(editor.getAttributes('textStyle').color).toBe('#281cd6');
    expect(editor.getText()).toBe('ab');
    expect(editor.state.doc.rangeHasMark(1, 2, editor.schema.marks.textStyle)).toBe(false);
    expect(editor.state.selection.eq(selection)).toBe(true);
    const { doc } = editor.state;

    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    expect(save).toHaveFocus();
    await userEvent.keyboard('[Space]');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(target).toHaveFocus();
    expect(editor.state.doc.eq(doc)).toBe(true);
    expect(editor.state.selection.eq(selection)).toBe(true);
  });

  it.each([
    ['Saturation', 'Home', 'rgba(214, 214, 214, 1)'],
    ['Alpha', 'ArrowLeft', 'rgba(28, 126, 214, 0.95)'],
  ])('keeps %s focused on %s while updating the selection', async (name, key, color) => {
    const onChangeEnd = jest.fn();
    const { editor, selection } = await openCustomPicker({
      colorPickerProps: { format: 'rgba', onChangeEnd },
    });
    const slider = screen.getByRole('slider', { name });
    act(() => slider.focus());
    await userEvent.keyboard(`{${key}}`);
    await waitForEditorFocusFrame();
    expect(slider).toHaveFocus();
    expect(onChangeEnd).toHaveBeenCalledWith(color);
    expect(editor.getAttributes('textStyle').color).toBe(color);
    expect(editor.state.selection.eq(selection)).toBe(true);
  });

  it('respects a focus move made by the picker key handler before the color changes', async () => {
    const { editor, hue, save } = await openCustomPicker({
      colorPickerProps: {
        onKeyDownCapture: () => screen.getByRole('button', { name: 'Save' }).focus(),
      },
    });
    act(() => hue.focus());
    await userEvent.keyboard('{ArrowRight}');
    await waitForEditorFocusFrame();
    expect(editor.getAttributes('textStyle').color).toBe('#1c47d6');
    expect(save).toHaveFocus();
  });

  it('preserves the custom picker wrapper ref when observing keyboard changes', async () => {
    const ref = jest.fn();
    const { hue } = await openCustomPicker({
      colorPickerProps: { attributes: { wrapper: { ref } } },
    });
    expect(ref).toHaveBeenCalledTimes(1);
    expect(ref.mock.calls[0][0]).toContainElement(hue);
    act(() => hue.focus());
    await userEvent.keyboard('{ArrowRight}');
    expect(hue).toHaveFocus();
    expect(ref).toHaveBeenCalledTimes(1);
  });

  it('leaves controlled picker changes and keyboard handlers to the caller', async () => {
    const ref = createRef<HTMLDivElement>();
    const onChange = jest.fn();
    const onKeyDown = jest.fn();
    const onKeyDownCapture = jest.fn();
    const { editor, doc, hue } = await openCustomPicker({
      colorPickerProps: { ref, value: '#1c7ed6', onChange, onKeyDown, onKeyDownCapture },
    });
    expect(ref.current).toContainElement(hue);
    act(() => hue.focus());
    await userEvent.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('#1c47d6');
    expect(onKeyDownCapture).toHaveBeenCalledTimes(1);
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(editor.state.doc.eq(doc)).toBe(true);
    expect(hue).toHaveFocus();
  });

  it('still focuses the editor for a drag on a focused slider after a stopped key', async () => {
    const { editor, hue, selection } = await openCustomPicker({
      colorPickerProps: { onKeyDown: (event) => event.stopPropagation() },
    });
    act(() => hue.focus());
    await userEvent.keyboard('{Shift}');
    const rect = jest
      .spyOn(hue, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 100, 20));
    fireEvent.mouseDown(hue, { clientX: 10, clientY: 5 });
    fireEvent.mouseMove(document, { clientX: 50, clientY: 5 });
    fireEvent.mouseUp(document);
    rect.mockRestore();
    await waitFor(() => expect(editor.view.dom).toHaveFocus());
    expect(editor.getAttributes('textStyle').color).toBe('#1cd6d6');
    expect(editor.state.selection.eq(selection)).toBe(true);
  });

  it('returns to Text color on Enter on Save without applying a color', async () => {
    const { editor, doc, selection, target, save } = await openCustomPicker({
      content: '<p>ab</p>',
    });
    await userEvent.tab();
    expect(save).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('slider', { name: 'Saturation' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(save).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(target).toHaveFocus();
    expect(target).toHaveAttribute('aria-expanded', 'false');
    expect(editor.state.doc.eq(doc)).toBe(true);
    expect(editor.state.selection.eq(selection)).toBe(true);
  });

  it('keeps focus on Save when the caller keeps the popover open', async () => {
    const { target, save } = await openCustomPicker({ popoverProps: { opened: true } });
    act(() => save.focus());
    await userEvent.keyboard('{Enter}');
    expect(target).toHaveAttribute('aria-expanded', 'true');
    expect(save).toHaveFocus();
  });

  it('respects an explicit returnFocus opt-out on Save', async () => {
    const { target, save } = await openCustomPicker({ popoverProps: { returnFocus: false } });
    act(() => save.focus());
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(target).not.toHaveFocus();
  });

  it('does not override a focus move made during Save activation', async () => {
    const { editor, save } = await openCustomPicker();
    act(() => save.focus());
    save.addEventListener('click', () => editor.view.dom.focus(), { once: true });
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(editor.view.dom).toHaveFocus();
  });

  it('does not focus Text color on pointer Save', async () => {
    const { target, save } = await openCustomPicker();
    await userEvent.click(save);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(target).not.toHaveFocus();
  });
});

describe('@mantine/tiptap/RichTextEditorColorControl', () => {
  it('reflects current text color of the selection', async () => {
    let editor: Editor | null = null;
    render(
      <TestEditor onEditor={(e) => (editor = e)}>
        <RichTextEditor.Color color="#ff0000" />
      </TestEditor>
    );

    const control = await screen.findByLabelText('Set text color #ff0000');
    await waitFor(() => expect(editor).not.toBeNull());
    expect(control).not.toHaveAttribute('data-active');

    act(() => {
      (editor!.chain().selectAll() as any).setColor('#ff0000').run();
    });

    await waitFor(() => expect(control).toHaveAttribute('data-active', 'true'));

    act(() => {
      (editor!.chain().selectAll() as any).unsetColor().run();
    });

    await waitFor(() => expect(control).not.toHaveAttribute('data-active'));
  });
});

describe('@mantine/tiptap/RichTextEditorLinkControl', () => {
  it('sets link from the link editor', async () => {
    let editor: Editor | null = null;
    render(
      <TestEditor onEditor={(e) => (editor = e)}>
        <RichTextEditor.Link />
      </TestEditor>
    );

    await waitFor(() => expect(editor).not.toBeNull());
    act(() => {
      editor!.commands.selectAll();
    });

    await userEvent.click(screen.getByLabelText('Link'));
    const input = await screen.findByLabelText('Enter URL');
    await userEvent.type(input, 'https://mantine.dev');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(editor!.getHTML()).toContain('href="https://mantine.dev"'));
  });

  it('opens link editor with current link and unsets link when saved empty', async () => {
    let editor: Editor | null = null;
    render(
      <TestEditor
        content='<p><a href="https://mantine.dev">Mantine</a></p>'
        onEditor={(e) => (editor = e)}
      >
        <RichTextEditor.Link />
      </TestEditor>
    );

    await waitFor(() => expect(editor).not.toBeNull());
    act(() => {
      editor!.commands.setTextSelection(3);
    });

    await userEvent.click(screen.getByLabelText('Link'));
    const input = await screen.findByLabelText('Enter URL');
    expect(input).toHaveValue('https://mantine.dev');

    await userEvent.clear(input);
    await userEvent.type(input, '{Enter}');

    await waitFor(() => expect(editor!.getHTML()).not.toContain('<a'));
    expect(editor!.getText()).toBe('Mantine');
  });

  it('opens link editor only for the editor where Mod-k was pressed', async () => {
    const editors: Editor[] = [];
    render(
      <>
        <TestEditor onEditor={(e) => e && (editors[0] = e)}>
          <RichTextEditor.Link popoverProps={{ withinPortal: false }} data-testid="link-1" />
        </TestEditor>
        <TestEditor onEditor={(e) => e && (editors[1] = e)}>
          <RichTextEditor.Link popoverProps={{ withinPortal: false }} data-testid="link-2" />
        </TestEditor>
      </>
    );

    await waitFor(() => expect(editors).toHaveLength(2));

    act(() => {
      editors[0].commands.keyboardShortcut('Mod-k');
    });

    expect(await screen.findAllByLabelText('Enter URL')).toHaveLength(1);
    expect(screen.getAllByRole('toolbar')[0]).toContainElement(screen.getByLabelText('Enter URL'));
  });
});
