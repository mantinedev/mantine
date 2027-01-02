'use client';

import { Fragment } from 'react';
import { Typography } from '@mantine/core';
import { ARTICLE, type ArticleBlock } from './article-content';
import { type InlineToken, parseInline } from './inline';

function renderInline(token: InlineToken, index: number) {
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

function inline(text: string) {
  return parseInline(text).map(renderInline);
}

function Block({ block }: { block: ArticleBlock }) {
  switch (block.type) {
    case 'heading': {
      const Heading = `h${block.level}` as const;
      return <Heading>{block.text}</Heading>;
    }
    case 'paragraph':
      return <p>{inline(block.text)}</p>;
    case 'blockquote':
      return (
        <blockquote>
          <p>{inline(block.text)}</p>
          <cite>{block.cite}</cite>
        </blockquote>
      );
    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul';
      return (
        <Tag>
          {block.items.map((item, index) => (
            <li key={index}>{inline(item)}</li>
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

export function Article() {
  return (
    <Typography>
      {ARTICLE.map((block, index) => (
        <Block key={index} block={block} />
      ))}
    </Typography>
  );
}
