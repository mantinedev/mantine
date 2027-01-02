import '@mantine/core/styles.css';
import '@docs/demos/styles.css';
import '@mantine/carousel/styles.css';
import '@mantine/charts/styles.css';
import '@mantine/code-highlight/styles.css';
import '@mantine/data-grid/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/dropzone/styles.css';
import '@mantine/emoji/styles.css';
import '@mantine/lightbox/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/nprogress/styles.css';
import '@mantine/schedule/styles.css';
import '@mantine/spotlight/styles.css';
import '@mantine/tiptap/styles.css';
import '@mantinex/demo/styles.css';
import '@mantinex/mantine-header/styles.css';
import '@mantinex/mantine-logo/styles.css';

import { AppProps } from 'next/app';
import { Outfit } from 'next/font/google';
import Head from 'next/head';
import { CodeHighlightAdapterProvider } from '@mantine/code-highlight';
import { DirectionProvider } from '@mantine/core';
import { MantineEmotionProvider } from '@mantine/emotion';
import { useHotkeys, useLocalStorage } from '@mantine/hooks';
import { Notifications } from '@mantine/notifications';
import { GaScript } from '@/components/GaScript';
import { HotKeysHandler } from '@/components/HotKeysHandler';
import { MdxProvider } from '@/components/MdxProvider';
import { ModalsProviderDemo } from '@/components/ModalsProviderDemo';
import { Search } from '@/components/Search';
import { Shell } from '@/components/Shell';
import { ThemeSettingsProvider } from '@/components/ThemeControl';
import { theme } from '../../theme';
import { emotionCache } from '../emotion';
import { shikiAdapter } from '../shiki';
import '../styles/variables.css';

const outfit = Outfit({ subsets: ['latin'] });

const excludeShell = [
  '/',
  '/colors',
  '/combobox',
  '/combobox/[example]',
  '/app-shell',
  '/app-shell/[example]',
  '/form/examples',
  '/form/examples/[example]',
];

export default function App({ Component, pageProps, router }: AppProps) {
  const shouldRenderShell = !excludeShell.includes(router.pathname);
  const [navbarOpened, setNavbarOpened] = useLocalStorage({
    key: 'mantine-navbar-opened',
    defaultValue: true,
  });

  useHotkeys([['mod + alt + N', () => setNavbarOpened(!navbarOpened)]]);

  return (
    <>
      <Head>
        <style>{`:root { --docs-font-primary: ${outfit.style.fontFamily}; }`}</style>
        <title>Mantine</title>
        <meta
          name="description"
          content="A fully featured React components library with 120+ customizable components, hooks, and utilities. Build accessible web applications faster."
        />
        <link rel="shortcut icon" href="/favicon.svg" />
        <meta
          name="viewport"
          content="minimum-scale=1, initial-scale=1, width=device-width, user-scalable=no"
        />
        <meta name="og:image:width" content="1280" />
        <meta name="og:image:height" content="640" />
        <meta name="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:creator" content="@mantinedev" />
        <meta name="og:image" content="https://mantine.dev/social-image.png" />
      </Head>
      <GaScript />
      <DirectionProvider initialDirection="ltr" detectDirection={false}>
        <MantineEmotionProvider cache={emotionCache}>
          <ThemeSettingsProvider
            theme={theme}
            monochrome={router.pathname.startsWith('/app-shell/')}
            useDefaultTheme={router.pathname === '/colors'}
          >
            <CodeHighlightAdapterProvider adapter={shikiAdapter}>
              <Search />
              <Notifications />
              <ModalsProviderDemo>
                <MdxProvider>
                  <HotKeysHandler />
                  {shouldRenderShell ? (
                    <Shell>
                      <Component {...pageProps} />
                    </Shell>
                  ) : (
                    <Component {...pageProps} />
                  )}
                </MdxProvider>
              </ModalsProviderDemo>
            </CodeHighlightAdapterProvider>
          </ThemeSettingsProvider>
        </MantineEmotionProvider>
      </DirectionProvider>
    </>
  );
}
