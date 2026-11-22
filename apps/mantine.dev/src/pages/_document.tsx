import NextDocument, { DocumentProps, Head, Html, Main, NextScript } from 'next/document';
import createEmotionServer from '@emotion/server/create-instance';
import { ColorSchemeScript } from '@mantine/core';
import { createGetInitialProps } from '@mantine/emotion';
import { HeroImagePreload } from '@/components/HomePage/HomePageJumbotron/HeroImagePreload';
import { emotionCache } from '../emotion';

export default function Document({ __NEXT_DATA__ }: DocumentProps) {
  return (
    <Html lang="en" data-mantine-color-scheme="light">
      <Head>
        <ColorSchemeScript defaultColorScheme="light" />
        {__NEXT_DATA__.page === '/' && <HeroImagePreload />}
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}

const stylesServer = createEmotionServer(emotionCache as any);

Document.getInitialProps = createGetInitialProps(NextDocument, stylesServer);
