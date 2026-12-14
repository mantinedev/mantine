import '@mantine/core/styles.css';
import '@mantine/code-highlight/styles.css';
import '@mantinex/mantine-header/styles.css';

import type { Metadata } from 'next';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import { mantineHtmlProps } from '@mantine/core';
import { HighlightProvider } from '@/components/HighlightProvider';
import { EditorColorSchemeScript, EditorThemeProvider } from './EditorColorScheme';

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

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" {...mantineHtmlProps}>
      <head>
        <EditorColorSchemeScript />
      </head>
      <body>
        <NuqsAdapter>
          <EditorThemeProvider>
            <HighlightProvider>{children}</HighlightProvider>
          </EditorThemeProvider>
        </NuqsAdapter>
      </body>
    </html>
  );
}
