import type { LanguageRegistration } from 'shiki/core';
import { createShikiAdapter } from '@mantine/code-highlight';

const grammars: Record<string, () => Promise<{ default: LanguageRegistration[] }>> = {
  bash: () => import('shiki/langs/bash.mjs'),
  css: () => import('shiki/langs/css.mjs'),
  html: () => import('shiki/langs/html.mjs'),
  json: () => import('shiki/langs/json.mjs'),
  markdown: () => import('shiki/langs/markdown.mjs'),
  scss: () => import('shiki/langs/scss.mjs'),
  tsx: () => import('shiki/langs/tsx.mjs'),
};

export const shikiAdapter = createShikiAdapter(
  async () => {
    const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
      import('shiki/core'),
      import('shiki/engine/javascript'),
    ]);

    return createHighlighterCore({ engine: createJavaScriptRegexEngine(), langs: [], themes: [] });
  },
  { resolveLanguage: (language) => grammars[language] }
);
