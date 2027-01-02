import { useRef } from 'react';
import { useMantineColorScheme } from '@mantine/core';
import { useHotkeys, useWindowEvent } from '@mantine/hooks';
import { AfterArticle } from './components/AfterArticle/AfterArticle';
import { ArticleBody } from './components/ArticleBody/ArticleBody';
import { ArticleHeader } from './components/ArticleHeader/ArticleHeader';
import { Masthead } from './components/Masthead/Masthead';
import { useArticleScroll } from './components/Masthead/use-article-scroll';
import { PageFooter } from './components/PageFooter/PageFooter';
import { ReadingSettingsProvider } from './components/ReadingSettings/ReadingSettingsProvider';
import { RestOfIssue } from './components/RestOfIssue/RestOfIssue';
import { SearchSpotlight } from './components/SearchSpotlight/SearchSpotlight';

export function App() {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const { compact, progress } = useArticleScroll(titleRef, bodyRef);
  const { toggleColorScheme } = useMantineColorScheme();

  // Cmd+J / Ctrl+J switches between light and dark, also while typing in the search
  useHotkeys([['mod+J', () => toggleColorScheme()]], []);

  // Photos further down are lazy-loaded; load them all so they appear in print
  useWindowEvent('beforeprint', () => {
    document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((image) => {
      image.loading = 'eager';
    });
  });

  return (
    <ReadingSettingsProvider>
      <SearchSpotlight />
      <Masthead compact={compact} progress={progress} />
      <main>
        <article aria-labelledby="article-title">
          <ArticleHeader titleRef={titleRef} />
          <ArticleBody bodyRef={bodyRef} />
        </article>
        <AfterArticle />
        <RestOfIssue />
      </main>
      <PageFooter />
    </ReadingSettingsProvider>
  );
}
