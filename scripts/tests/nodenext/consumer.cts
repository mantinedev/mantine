import { type Editor, useEditor } from '@tiptap/react';
import '@mantine/core';
import { Link, type RichTextEditorProps, useRichTextEditorContext } from '@mantine/tiptap';

declare module '@mantine/core' {
  interface MantineThemeOther {
    brand: string;
  }
}

export function useEditorProps(): RichTextEditorProps {
  return { editor: useEditor({ extensions: [Link] }), children: null };
}

export function useContextEditor(): Editor | null {
  return useRichTextEditorContext().editor;
}
