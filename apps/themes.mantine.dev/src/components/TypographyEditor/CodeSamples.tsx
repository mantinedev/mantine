'use client';

import { CodeHighlightTabs, type CodeHighlightTabsCode } from '@mantine/code-highlight';
import { getCodeFileIcon } from '@mantinex/dev-icons';
import { CSS_SAMPLE, TS_SAMPLE } from './code-samples';

const SAMPLES: CodeHighlightTabsCode[] = [
  { fileName: 'fluid-type.ts', language: 'tsx', code: TS_SAMPLE },
  { fileName: 'article.css', language: 'css', code: CSS_SAMPLE },
];

export function CodeSamples() {
  return (
    <CodeHighlightTabs
      code={SAMPLES}
      getFileIcon={getCodeFileIcon}
      withLineNumbers
      defaultExpanded
      withExpandButton={false}
    />
  );
}
