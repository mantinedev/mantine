import '@mantine/core/styles.css';
import '@mantine/code-highlight/styles.css';
import '@mantinex/mantine-header/styles.css';

import type { Metadata } from 'next';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { ColorSchemeScript, MantineProvider, mantineHtmlProps } from '@mantine/core';
import { HighlightProvider } from '@/components/HighlightProvider';
import { theme } from '@/theme';

const socialPreview = 'https://themes.mantine.dev/social-image.png';

export const metadata: Metadata = {
  title: 'Mantine theme editor',
  description: 'Build a Mantine theme and preview it on dashboard, blog and marketing pages',
  keywords: ['react', 'mantine', 'theme', 'theme editor', 'colors'],
  openGraph: {
    type: 'website',
    url: 'https://themes.mantine.dev/',
    title: 'Mantine theme editor',
    images: [{ url: socialPreview, width: 2560, height: 1280 }],
  },
  twitter: {
    card: 'summary_large_image',
    creator: '@mantinedev',
    images: [socialPreview],
  },
  icons: { shortcut: '/favicon.svg' },
};

const lightOnlyPagesScript = `try {
  if (window.location.pathname.indexOf('/shadows-generator') === 0) {
    window.localStorage.setItem('mantine-color-scheme-value', 'light');
  }
} catch (e) {}`;

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" {...mantineHtmlProps}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: lightOnlyPagesScript }} />
        <ColorSchemeScript />
      </head>
      <body>
        <NuqsAdapter>
          <MantineProvider theme={theme}>
            <HighlightProvider>{children}</HighlightProvider>
          </MantineProvider>
        </NuqsAdapter>
      </body>
    </html>
  );
}
