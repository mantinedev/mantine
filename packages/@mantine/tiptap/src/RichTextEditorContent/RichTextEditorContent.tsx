import { useRef } from 'react';
import { type Editor, EditorContent } from '@tiptap/react';
import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  Typography,
  useProps,
} from '@mantine/core';
import { useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import { useRichTextEditorContext } from '../RichTextEditor.context';
import classes from '../RichTextEditor.module.css';

export type RichTextEditorContentStylesNames = 'root';
export interface RichTextEditorContentProps
  extends BoxProps, CompoundStylesApiProps<RichTextEditorContentFactory>, ElementProps<'div'> {}

export type RichTextEditorContentFactory = Factory<{
  props: RichTextEditorContentProps;
  ref: HTMLDivElement;
  stylesNames: RichTextEditorContentStylesNames;
  compound: true;
}>;

function observeEditorHost(wrapper: HTMLElement, editor: Editor) {
  let host: HTMLElement | null = null;
  let owned = false;
  let removed = false;

  const release = () => {
    if (owned && host?.getAttribute('aria-readonly') === 'true') {
      host.removeAttribute('aria-readonly');
    }
    owned = false;
    removed = false;
  };

  const handleChanges = (changes: MutationRecord[]) => {
    for (const change of changes) {
      if (change.attributeName === 'aria-readonly') {
        removed = owned && !host?.hasAttribute('aria-readonly');
        owned = false;
      }
    }
  };

  const sync = (changes: MutationRecord[]) => {
    handleChanges(changes);
    const root = editor.isDestroyed ? null : editor.view.dom;
    const next = root?.parentNode === wrapper ? root : null;
    if (host !== next) {
      observer.disconnect();
      release();
      host = next;
      observer.observe(wrapper, { childList: true });
      if (host) {
        observer.observe(host, { attributeFilter: ['contenteditable', 'role', 'aria-readonly'] });
      }
    }

    if (
      host?.getAttribute('role') !== 'textbox' ||
      host.getAttribute('contenteditable') !== 'false'
    ) {
      release();
    } else if (!removed && !host.hasAttribute('aria-readonly')) {
      host.setAttribute('aria-readonly', 'true');
      owned = true;
    }
    observer.takeRecords();
  };

  const observer = new MutationObserver(sync);
  observer.observe(wrapper, { childList: true });
  sync([]);
  return () => {
    handleChanges(observer.takeRecords());
    observer.disconnect();
    release();
  };
}

export const RichTextEditorContent = factory<RichTextEditorContentFactory>((_props) => {
  const props = useProps('RichTextEditorContent', null, _props);
  const { classNames, className, style, styles, vars, ...others } = props;
  const ctx = useRichTextEditorContext();

  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentProps = {
    ...ctx.getStyles('content', {
      classNames,
      styles,
      ...(!ctx.withTypographyStyles && { className, style }),
    }),
    ...others,
  };
  const mergedRef = useMergedRef(contentProps.ref, wrapperRef);

  useIsomorphicEffect(() => {
    if (wrapperRef.current && ctx.editor && typeof MutationObserver !== 'undefined') {
      return observeEditorHost(wrapperRef.current, ctx.editor);
    }
    return undefined;
  }, [ctx.editor, ctx.withTypographyStyles]);

  const content = (
    <Box component={EditorContent} editor={ctx.editor} {...contentProps} ref={mergedRef} />
  );

  if (ctx.withTypographyStyles) {
    return (
      <Typography
        {...ctx.getStyles('Typography', { className, style, styles, classNames })}
        unstyled={ctx.unstyled}
      >
        {content}
      </Typography>
    );
  }

  return content;
});

RichTextEditorContent.classes = classes;
RichTextEditorContent.displayName = '@mantine/tiptap/RichTextEditorContent';
