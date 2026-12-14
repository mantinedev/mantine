import {
  CodeHighlightFileTree,
  CodeHighlightFileTreeCode,
  CodeHighlightTabs,
} from '@mantine/code-highlight';
import { getCodeFileIcon } from '@mantinex/dev-icons';

interface ExampleCodeProps {
  code: CodeHighlightFileTreeCode[];
  treeStickyTop?: string;
}

export function ExampleCode({ code, treeStickyTop }: ExampleCodeProps) {
  return code.length > 2 ? (
    <CodeHighlightFileTree
      code={code}
      getFileIcon={getCodeFileIcon}
      treeStickyTop={treeStickyTop}
    />
  ) : (
    <CodeHighlightTabs code={code} getFileIcon={getCodeFileIcon} />
  );
}
