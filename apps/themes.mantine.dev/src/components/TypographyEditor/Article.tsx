'use client';

import { Fragment } from 'react';
import {
  Anchor,
  Blockquote,
  Code,
  Divider,
  Kbd,
  List,
  Mark,
  Table,
  Text,
  Title,
  Typography,
} from '@mantine/core';
import { ARTICLE, type ArticleBlock } from './article-content';
import { type InlineToken, parseInline } from './inline';
import classes from './TypographyEditor.module.css';

export type ArticleMode = 'components' | 'html';

function renderInlineHtml(token: InlineToken, index: number) {
  switch (token.type) {
    case 'strong':
      return <strong key={index}>{token.text}</strong>;
    case 'em':
      return <em key={index}>{token.text}</em>;
    case 'code':
      return <code key={index}>{token.text}</code>;
    case 'mark':
      return <mark key={index}>{token.text}</mark>;
    case 'kbd':
      return <kbd key={index}>{token.text}</kbd>;
    case 'link':
      return (
        <a key={index} href={token.href} target="_blank" rel="noreferrer">
          {token.text}
        </a>
      );
    default:
      return <Fragment key={index}>{token.text}</Fragment>;
  }
}

function renderInlineComponent(token: InlineToken, index: number) {
  switch (token.type) {
    case 'strong':
      return (
        <Text key={index} component="strong" inherit fw="var(--mantine-font-weight-bold)">
          {token.text}
        </Text>
      );
    case 'em':
      return (
        <Text key={index} component="em" inherit fs="italic">
          {token.text}
        </Text>
      );
    case 'code':
      return <Code key={index}>{token.text}</Code>;
    case 'mark':
      return <Mark key={index}>{token.text}</Mark>;
    case 'kbd':
      return <Kbd key={index}>{token.text}</Kbd>;
    case 'link':
      return (
        <Anchor key={index} href={token.href} target="_blank" rel="noreferrer" inherit>
          {token.text}
        </Anchor>
      );
    default:
      return <Fragment key={index}>{token.text}</Fragment>;
  }
}

function inline(text: string, mode: ArticleMode) {
  const render = mode === 'html' ? renderInlineHtml : renderInlineComponent;
  return parseInline(text).map(render);
}

function HtmlBlock({ block }: { block: ArticleBlock }) {
  switch (block.type) {
    case 'heading': {
      const Heading = `h${block.level}` as const;
      return <Heading>{block.text}</Heading>;
    }
    case 'paragraph':
      return <p>{inline(block.text, 'html')}</p>;
    case 'blockquote':
      return (
        <blockquote>
          <p>{inline(block.text, 'html')}</p>
          <cite>{block.cite}</cite>
        </blockquote>
      );
    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul';
      return (
        <Tag>
          {block.items.map((item, index) => (
            <li key={index}>{inline(item, 'html')}</li>
          ))}
        </Tag>
      );
    }
    case 'code':
      return (
        <pre>
          <code>{block.code}</code>
        </pre>
      );
    case 'table':
      return (
        <table>
          <thead>
            <tr>
              {block.head.map((cell) => (
                <th key={cell}>{cell}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, index) => (
              <tr key={index}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      );
    case 'hr':
      return <hr />;
  }
}

function ComponentBlock({ block, first }: { block: ArticleBlock; first: boolean }) {
  switch (block.type) {
    case 'heading':
      return (
        <Title order={block.level} mt={first ? 0 : block.level === 2 ? 'xl' : 'lg'} mb="xs">
          {block.text}
        </Title>
      );
    case 'paragraph':
      return <Text mb="lg">{inline(block.text, 'components')}</Text>;
    case 'blockquote':
      return (
        <Blockquote cite={block.cite} mb="lg">
          {inline(block.text, 'components')}
        </Blockquote>
      );
    case 'list':
      return (
        <List type={block.ordered ? 'ordered' : 'unordered'} spacing="xs" mb="lg">
          {block.items.map((item, index) => (
            <List.Item key={index}>{inline(item, 'components')}</List.Item>
          ))}
        </List>
      );
    case 'code':
      return (
        <Code block mb="lg">
          {block.code}
        </Code>
      );
    case 'table':
      return (
        <Table.ScrollContainer minWidth={420} mb="lg">
          <Table>
            <Table.Thead>
              <Table.Tr>
                {block.head.map((cell) => (
                  <Table.Th key={cell}>{cell}</Table.Th>
                ))}
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {block.rows.map((row, index) => (
                <Table.Tr key={index}>
                  {row.map((cell, cellIndex) => (
                    <Table.Td key={cellIndex}>{cell}</Table.Td>
                  ))}
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      );
    case 'hr':
      return <Divider my="xl" />;
  }
}

interface ArticleProps {
  mode: ArticleMode;
}

export function Article({ mode }: ArticleProps) {
  if (mode === 'html') {
    return (
      <Typography className={classes.article}>
        {ARTICLE.map((block, index) => (
          <HtmlBlock key={index} block={block} />
        ))}
      </Typography>
    );
  }

  return (
    <div className={classes.article}>
      {ARTICLE.map((block, index) => (
        <ComponentBlock key={index} block={block} first={index === 0} />
      ))}
    </div>
  );
}
