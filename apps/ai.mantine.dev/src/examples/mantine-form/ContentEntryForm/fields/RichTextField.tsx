import { useEffect, useRef } from 'react';
import Placeholder from '@tiptap/extension-placeholder';
import { useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Input } from '@mantine/core';
import { useFormField } from '@mantine/hooks';
import { RichTextEditor } from '@mantine/tiptap';
import type { FieldProps } from './types';

export function RichTextField({ field, form, path }: FieldProps) {
  const input = form.getInputProps(path);
  const onChange = input.onChange;
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ link: { openOnClick: false } }),
      Placeholder.configure({ placeholder: `Write ${field.label.toLowerCase()}` }),
    ],
    content: String(form.values.values[field.key] ?? ''),
    editorProps: {
      attributes: { 'data-path': `content-entry-${path}`, 'aria-label': field.label },
    },
    onUpdate: ({ editor: instance }) => onChangeRef.current?.(instance.getHTML()),
  });
  useFormField<string>(onChange, {
    onExternalWrite: (content) => editor?.commands.setContent(content, { emitUpdate: false }),
  });
  return (
    <Input.Wrapper
      label={field.label}
      labelElement="div"
      description={field.description}
      withAsterisk={field.required}
      error={form.errors[path]}
      withBlockChildren
    >
      <RichTextEditor
        editor={editor as unknown as React.ComponentProps<typeof RichTextEditor>['editor']}
        data-invalid={form.errors[path] ? true : undefined}
      >
        <RichTextEditor.Toolbar sticky={false}>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Bold />
            <RichTextEditor.Italic />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.H2 />
            <RichTextEditor.H3 />
            <RichTextEditor.H4 />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.BulletList />
            <RichTextEditor.OrderedList />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Link />
            <RichTextEditor.Unlink />
          </RichTextEditor.ControlsGroup>
        </RichTextEditor.Toolbar>
        <RichTextEditor.Content mih={160} />
      </RichTextEditor>
    </Input.Wrapper>
  );
}
