'use client';

import { useEffect, useRef, useState } from 'react';
import { IconLink, IconList, IconPhoto, IconQuote } from '@tabler/icons-react';
import { ActionIcon, ScrollArea, Textarea } from '@mantine/core';
import {
  type Article,
  countWords,
  formatWordCount,
  htmlToText,
  initialArticles,
  type Recipe,
} from './data';
import { RecipeBlock } from './RecipeBlock';
import layout from './Larder.module.css';
import classes from './Manuscript.module.css';

type ToolCommand = 'bold' | 'italic' | 'h2' | 'link' | 'quote' | 'list' | 'image';
type PressedState = Partial<Record<ToolCommand, boolean>>;

const ICON_PROPS = { size: 18, stroke: 1.75 };

const bodies = initialArticles.map(({ id, body }) => ({ id, markup: { __html: body } }));

const IMAGE_HTML =
  '<figure contenteditable="false"><div>Drop an image here</div><figcaption>Add a caption</figcaption></figure><p><br></p>';

interface Tool {
  command: ToolCommand;
  label: string;
  icon: React.ReactNode;
  toggle?: boolean;
}

const TOOLS: (Tool | 'separator')[] = [
  { command: 'bold', label: 'Bold', icon: <b>B</b>, toggle: true },
  {
    command: 'italic',
    label: 'Italic',
    icon: <i className={classes.italic}>I</i>,
    toggle: true,
  },
  { command: 'h2', label: 'Heading', icon: 'H2', toggle: true },
  'separator',
  { command: 'link', label: 'Link', icon: <IconLink {...ICON_PROPS} /> },
  {
    command: 'quote',
    label: 'Pull quote',
    icon: <IconQuote {...ICON_PROPS} />,
    toggle: true,
  },
  {
    command: 'list',
    label: 'Bulleted list',
    icon: <IconList {...ICON_PROPS} />,
    toggle: true,
  },
  {
    command: 'image',
    label: 'Insert image',
    icon: <IconPhoto {...ICON_PROPS} />,
  },
];

function getBlockFormat() {
  return String(document.queryCommandValue('formatBlock') || '').toLowerCase();
}

interface ManuscriptProps {
  article: Article;
  recipe: Recipe;
  onRecipeChange: (recipe: Recipe) => void;
  onArticleChange: (patch: Partial<Article>) => void;
  onEdited: () => void;
  onToast: (text: string) => void;
}

export function Manuscript({
  article,
  recipe,
  onRecipeChange,
  onArticleChange,
  onEdited,
  onToast,
}: ManuscriptProps) {
  const proseRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [pressed, setPressed] = useState<PressedState & { articleId?: string }>({});
  const [bodyCounts, setBodyCounts] = useState<Record<string, number>>({});
  const words =
    countWords(`${article.title} ${article.standfirst}`) +
    (bodyCounts[article.id] ?? countWords(htmlToText(article.body)));

  const syncTools = () => {
    const block = getBlockFormat();
    setPressed({
      articleId: article.id,
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      list: document.queryCommandState('insertUnorderedList'),
      h2: block === 'h2',
      quote: block === 'blockquote',
    });
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    const handleSelectionChange = () => {
      const anchor = document.getSelection()?.anchorNode;
      if (anchor && proseRef.current?.contains(anchor)) {
        syncTools();
      }
    };
    document.addEventListener('selectionchange', handleSelectionChange);
    return () => document.removeEventListener('selectionchange', handleSelectionChange);
  }, [article.id]);

  const proseEdited = () => {
    const count = countWords(proseRef.current?.innerText ?? '');
    setBodyCounts((current) => ({ ...current, [article.id]: count }));
    onEdited();
  };

  const runTool = (command: ToolCommand) => {
    const prose = proseRef.current;
    const selection = document.getSelection();
    if (!prose || !selection) {
      return;
    }

    if (!selection.anchorNode || !prose.contains(selection.anchorNode)) {
      prose.focus();
      const range = document.createRange();
      range.selectNodeContents(prose);
      range.collapse(false);
      selection.removeAllRanges();
      selection.addRange(range);
    }

    const block = getBlockFormat();
    if (command === 'bold' || command === 'italic') {
      document.execCommand(command);
    } else if (command === 'h2') {
      document.execCommand('formatBlock', false, block === 'h2' ? 'p' : 'h2');
    } else if (command === 'quote') {
      document.execCommand('formatBlock', false, block === 'blockquote' ? 'p' : 'blockquote');
    } else if (command === 'list') {
      document.execCommand('insertUnorderedList');
    } else if (command === 'link') {
      if (selection.isCollapsed) {
        onToast('Select some text to link');
        return;
      }
      document.execCommand('createLink', false, 'https://larder.co.uk/recipes/quince-jelly');
    } else {
      document.execCommand('insertHTML', false, IMAGE_HTML);
    }

    syncTools();
    proseEdited();
  };

  return (
    <main className={layout.manuscript}>
      <ScrollArea
        className={layout.manuscriptScroll}
        viewportRef={scrollRef}
        scrollbars="y"
        scrollbarSize={8}
      >
        <div className={classes.toolbar} role="toolbar" aria-label="Formatting">
          <ScrollArea scrollbars="x" type="never">
            <div className={classes.toolbarRow}>
              {TOOLS.map((tool, index) =>
                tool === 'separator' ? (
                  <span key={index} className={classes.separator} />
                ) : (
                  <ActionIcon
                    key={tool.command}
                    variant="subtle"
                    size={32}
                    className={classes.tool}
                    aria-label={tool.label}
                    aria-pressed={
                      tool.toggle
                        ? pressed.articleId === article.id && !!pressed[tool.command]
                        : undefined
                    }
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => runTool(tool.command)}
                  >
                    {tool.icon}
                  </ActionIcon>
                )
              )}
              <span className={classes.count}>{formatWordCount(words)}</span>
            </div>
          </ScrollArea>
        </div>

        <article className={classes.sheet}>
          <div className={classes.kicker}>{article.section}</div>
          <Textarea
            variant="unstyled"
            autosize
            minRows={1}
            aria-label="Title"
            value={article.title}
            onChange={(event) => onArticleChange({ title: event.currentTarget.value })}
            classNames={{ root: classes.titleRoot, input: classes.titleField }}
          />
          <Textarea
            variant="unstyled"
            autosize
            minRows={1}
            aria-label="Standfirst"
            value={article.standfirst}
            onChange={(event) => onArticleChange({ standfirst: event.currentTarget.value })}
            classNames={{
              root: classes.standfirstRoot,
              input: classes.standfirst,
            }}
          />
          <div className={classes.byline}>
            By <b>{article.author}</b>
            <span>Photographs by Ruth Osei</span>
          </div>
          {bodies.map(({ id, markup }) => (
            <div
              key={id}
              ref={id === article.id ? proseRef : undefined}
              hidden={id !== article.id}
              className={classes.prose}
              contentEditable
              role="textbox"
              aria-multiline="true"
              aria-label={id === article.id ? 'Article text' : undefined}
              tabIndex={0}
              onInput={proseEdited}
              onPaste={(event) => {
                event.preventDefault();
                document.execCommand(
                  'insertText',
                  false,
                  event.clipboardData.getData('text/plain')
                );
              }}
              onDrop={(event) => {
                if (event.dataTransfer.types.includes('text/html')) {
                  event.preventDefault();
                }
              }}
              dangerouslySetInnerHTML={markup}
            />
          ))}

          {article.recipe && (
            <RecipeBlock
              recipe={recipe}
              onChange={onRecipeChange}
              onRemove={() => onArticleChange({ recipe: false })}
            />
          )}
        </article>
      </ScrollArea>
    </main>
  );
}
