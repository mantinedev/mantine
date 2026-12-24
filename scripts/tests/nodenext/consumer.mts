import { type Editor, useEditor } from '@tiptap/react';
import type { MantineTheme } from '@mantine/core';
import { Link, type RichTextEditorProps, useRichTextEditorContext } from '@mantine/tiptap';

export function getThemeOther(theme: MantineTheme): { brand: string } {
  return theme.other;
}

export function useEditorProps(): RichTextEditorProps {
  return { editor: useEditor({ extensions: [Link] }), children: null };
}

export function useContextEditor(): Editor | null {
  return useRichTextEditorContext().editor;
}
