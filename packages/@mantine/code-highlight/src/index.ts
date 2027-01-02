import type { CodeHighlightContextValue } from './CodeHighlight/CodeHighlight.context.js';
import type {
  CodeHighlightCssVariables,
  CodeHighlightFactory,
  CodeHighlightProps,
  CodeHighlightStylesNames,
} from './CodeHighlight/CodeHighlight.js';
import type { CodeHighlightControlProps } from './CodeHighlight/CodeHighlightControl/CodeHighlightControl.js';
import type {
  InlineCodeHighlightCssVariables,
  InlineCodeHighlightFactory,
  InlineCodeHighlightProps,
  InlineCodeHighlightStylesNames,
} from './CodeHighlight/InlineCodeHighlight.js';
import type {
  CodeHighlightFileTreeCode,
  CodeHighlightFileTreeCssVariables,
  CodeHighlightFileTreeFactory,
  CodeHighlightFileTreeProps,
  CodeHighlightFileTreeStylesNames,
} from './CodeHighlightFileTree/CodeHighlightFileTree.js';
import type { CodeHighlightFileTreeBreakpoint } from './CodeHighlightFileTree/use-below-breakpoint.js';
import type { CodeHighlightAdapter } from './CodeHighlightProvider/CodeHighlightProvider.js';
import type {
  CodeHighlightDefaultLanguage,
  CodeHighlightTabsCode,
  CodeHighlightTabsFactory,
  CodeHighlightTabsProps,
  CodeHighlightTabsStylesNames,
} from './CodeHighlightTabs/CodeHighlightTabs.js';
import type { DiffCssVariables, DiffFactory, DiffProps, DiffStylesNames } from './Diff/Diff.js';
import type {
  JsonViewerCssVariables,
  JsonViewerFactory,
  JsonViewerHighlightType,
  JsonViewerProps,
  JsonViewerStylesNames,
} from './JsonViewer/JsonViewer.js';
import type { NormalizeCodeOptions } from './normalize-code.js';

export { CodeHighlight } from './CodeHighlight/CodeHighlight.js';
export { InlineCodeHighlight } from './CodeHighlight/InlineCodeHighlight.js';
export { CodeHighlightTabs } from './CodeHighlightTabs/CodeHighlightTabs.js';
export { CodeHighlightFileTree } from './CodeHighlightFileTree/CodeHighlightFileTree.js';
export { CodeHighlightControl } from './CodeHighlight/CodeHighlightControl/CodeHighlightControl.js';
export { useCodeHighlightContext } from './CodeHighlight/CodeHighlight.context.js';
export { JsonViewer, serializePath as serializeJsonViewerPath } from './JsonViewer/JsonViewer.js';
export { Diff } from './Diff/Diff.js';

export {
  CodeHighlightAdapterProvider,
  useHighlight,
  useLoadLanguage,
} from './CodeHighlightProvider/CodeHighlightProvider.js';

export { createHighlightJsAdapter } from './CodeHighlightProvider/adapters/highlight-js-adapter.js';
export {
  createShikiAdapter,
  stripShikiCodeBlocks,
} from './CodeHighlightProvider/adapters/shiki-adapter.js';
export { plainTextAdapter } from './CodeHighlightProvider/adapters/plain-text-adapter.js';

export { normalizeCode } from './normalize-code.js';

export type {
  CodeHighlightProps,
  CodeHighlightStylesNames,
  CodeHighlightCssVariables,
  CodeHighlightFactory,
  CodeHighlightTabsProps,
  CodeHighlightTabsStylesNames,
  CodeHighlightTabsCode,
  CodeHighlightTabsFactory,
  CodeHighlightDefaultLanguage,
  CodeHighlightFileTreeProps,
  CodeHighlightFileTreeStylesNames,
  CodeHighlightFileTreeCssVariables,
  CodeHighlightFileTreeCode,
  CodeHighlightFileTreeFactory,
  CodeHighlightFileTreeBreakpoint,
  InlineCodeHighlightProps,
  InlineCodeHighlightStylesNames,
  InlineCodeHighlightCssVariables,
  InlineCodeHighlightFactory,
  CodeHighlightControlProps,
  CodeHighlightContextValue,
  CodeHighlightAdapter,
  JsonViewerProps,
  JsonViewerStylesNames,
  JsonViewerCssVariables,
  JsonViewerFactory,
  JsonViewerHighlightType,
  DiffProps,
  DiffStylesNames,
  DiffCssVariables,
  DiffFactory,
  NormalizeCodeOptions,
};
