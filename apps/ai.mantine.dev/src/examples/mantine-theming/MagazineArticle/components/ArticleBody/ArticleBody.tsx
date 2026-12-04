import type { Ref } from 'react';
import { Blockquote, Title } from '@mantine/core';
import { blocks, type Block } from '../../data/article';
import { Figure } from '../Figure/Figure';
import { useReadingSettings } from '../ReadingSettings/reading-settings-context';
import { ContentsRail } from './ContentsRail';
import { Endnotes } from './Endnotes';
import { Inline } from './Inline';
import { RowHouseTable } from './RowHouseTable';
import classes from './ArticleBody.module.css';

const FIGURE_SIZES = {
  column: '(min-width: 48em) 640px, 100vw',
  inset: '(min-width: 48em) 300px, 100vw',
  wide: '(min-width: 75em) 920px, (min-width: 48em) 960px, 100vw',
};

function renderBlock(block: Block, index: number, first: number, last: number) {
  switch (block.type) {
    case 'p':
      return (
        <p
          key={index}
          className={
            index === first ? classes.opening : index === last ? classes.closing : undefined
          }
        >
          <Inline text={block.text} />
        </p>
      );

    case 'h2':
      return (
        <Title key={index} order={2} id={block.id} className={classes.h2} data-toc-heading>
          {block.text}
        </Title>
      );

    case 'h3':
      return (
        <Title key={index} order={3} id={block.id} className={classes.h3} data-toc-heading>
          {block.text}
        </Title>
      );

    case 'pullquote':
      // Repeats a line of the text, so screen readers skip it
      return (
        <figure key={index} className={classes.pullquote} aria-hidden>
          <p>{block.text}</p>
        </figure>
      );

    case 'blockquote':
      return (
        <Blockquote
          key={index}
          className={classes.blockquote}
          cite={
            <>
              {block.source}, <cite>{block.work}</cite>
            </>
          }
        >
          {block.text}
        </Blockquote>
      );

    case 'figure':
      return (
        <div key={index} className={classes.figure} data-layout={block.layout}>
          <Figure
            photo={block.photo}
            caption={block.caption}
            layout={block.layout}
            sizes={FIGURE_SIZES[block.layout]}
          />
        </div>
      );

    case 'ol':
      return (
        <ol key={index} className={classes.list}>
          {block.items.map((item, itemIndex) => (
            <li key={itemIndex}>
              <Inline text={item} />
            </li>
          ))}
        </ol>
      );

    case 'table':
      return <RowHouseTable key={index} />;
  }
}

interface ArticleBodyProps {
  bodyRef: Ref<HTMLDivElement>;
}

export function ArticleBody({ bodyRef }: ArticleBodyProps) {
  const { settings } = useReadingSettings();
  const firstParagraph = blocks.findIndex((block) => block.type === 'p');
  const lastParagraph = blocks.findLastIndex((block) => block.type === 'p');

  return (
    <div className={classes.layout}>
      <ContentsRail />
      <div
        ref={bodyRef}
        className={classes.column}
        data-size={settings.size}
        data-font={settings.font}
        data-spacing={settings.spacing}
      >
        {blocks.map((block, index) => renderBlock(block, index, firstParagraph, lastParagraph))}
        <Endnotes />
      </div>
    </div>
  );
}
