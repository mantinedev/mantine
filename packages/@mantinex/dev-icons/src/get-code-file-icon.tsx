import { CssIcon } from './CssIcon';
import { FolderIcon } from './FolderIcon';
import { FolderOpenIcon } from './FolderOpenIcon';
import { HtmlIcon } from './HtmlIcon';
import { MarkdownIcon } from './MarkdownIcon';
import { SvgIcon } from './SvgIcon';
import { TypeScriptIcon } from './TypeScriptIcon';

export function getCodeFileIcon(fileName: string) {
  if (fileName.endsWith('.ts') || fileName.endsWith('.tsx')) {
    return <TypeScriptIcon size={14} />;
  }

  if (fileName.endsWith('.css') || fileName.endsWith('.scss')) {
    return <CssIcon size={14} />;
  }

  if (fileName.endsWith('.html')) {
    return <HtmlIcon size={14} />;
  }

  if (fileName.endsWith('.svg')) {
    return <SvgIcon size={14} />;
  }

  if (fileName.endsWith('.md') || fileName.endsWith('.mdx')) {
    return <MarkdownIcon size={14} />;
  }

  return null;
}

export function getCodeFolderIcon(_folderPath: string, expanded: boolean) {
  return expanded ? <FolderOpenIcon size={18} /> : <FolderIcon size={18} />;
}
