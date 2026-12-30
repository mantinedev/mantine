import { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  filterProps,
  getFontSize,
  getRadius,
  MantineRadius,
  MantineSize,
  rem,
  ScrollArea,
  StylesApiProps,
  Tooltip,
  UnstyledButton,
  useProps,
  useStyles,
} from '@mantine/core';
import { useClipboard, useIsomorphicEffect, useMergedRef, useUncontrolled } from '@mantine/hooks';
import { getExpandablePaths, safeStringify } from './json-viewer-utils';
import { JsonViewerNode } from './JsonViewerNode';
import classes from './JsonViewer.module.css';

export { serializePath } from './json-viewer-utils.js';

export type JsonViewerStylesNames =
  | 'root'
  | 'node'
  | 'toggle'
  | 'key'
  | 'value'
  | 'bracket'
  | 'type'
  | 'size'
  | 'ellipsis'
  | 'copyButton'
  | 'content'
  | 'row'
  | 'scrollarea'
  | 'lineNumbers'
  | 'wrapper'
  | 'copyAllButton'
  | 'controls'
  | 'control';

export type JsonViewerCssVariables = {
  root: '--jv-radius' | '--jv-fz' | '--jv-indent';
};

export type JsonViewerHighlightType = 'added' | 'removed';

export interface JsonViewerProps
  extends BoxProps, StylesApiProps<JsonViewerFactory>, ElementProps<'div'> {
  /** JSON data to display @category state */
  value: any;

  /** Label displayed for the root node @default false @category appearance */
  rootName?: string | false;

  /** Number of levels to expand by default. Applied only to the `value` present on mount; pass a `key` or use controlled `expandedPaths` to re-apply it after `value` changes. @default 1 @category state */
  defaultExpandDepth?: number;

  /** Controlled expanded paths @category state */
  expandedPaths?: string[];

  /** Called when expanded paths change @category state */
  onExpandedPathsChange?: (paths: string[]) => void;

  /** Max number of items to show before truncation @default 100 @category appearance */
  maxDisplayLength?: number;

  /** Whether to show type badges next to values @default false @category appearance */
  withTypes?: boolean;

  /** Whether to show item count for objects/arrays @default false @category appearance */
  withSize?: boolean;

  /** Whether to show copy button on hover for individual nodes @default false @category appearance */
  withCopy?: boolean;

  /** Whether to show a copy button to copy the entire JSON @default false @category appearance */
  withCopyButton?: boolean;

  /** Whether to show quotes around string values @default true @category appearance */
  withQuotes?: boolean;

  /** Whether to show quotes around keys @default false @category appearance */
  withKeyQuotes?: boolean;

  /** Collapse strings longer than this value @default false @category appearance */
  collapseStringsAfterLength?: number | false;

  /** Sort object keys @default false @category appearance */
  sortKeys?: boolean | ((a: string, b: string) => number);

  /** Group arrays into chunks when array length exceeds this value @default false @category appearance */
  groupArraysAfterLength?: number | false;

  /** Key of `theme.radius` or any valid CSS value to set border-radius @default 'sm' @category appearance */
  radius?: MantineRadius;

  /** Font size @default '13px' @category appearance */
  fontSize?: MantineSize | (string & {}) | number;

  /** Indent width in px @default 16 @category appearance */
  indentWidth?: number;

  /** Adds border to the root element @default false @category appearance */
  withBorder?: boolean;

  /** Label for copy button @default 'Copy' @category appearance */
  copyLabel?: string;

  /** Label for copied state @default 'Copied' @category appearance */
  copiedLabel?: string;

  /** Accessible name of the copy all button, defaults to `${copyLabel} JSON` @category accessibility */
  copyAllAriaLabel?: string;

  /** Returns the size label for objects, arrays and array groups when `withSize` is set @category appearance */
  sizeLabel?: (count: number, type: 'object' | 'array') => string;

  /** Returns the full label of the row that replaces entries hidden by `maxDisplayLength` @category appearance */
  truncatedLabel?: (hiddenCount: number, type: 'object' | 'array') => string;

  /** Label for the button that expands a collapsed string @default 'show more' @category appearance */
  showMoreLabel?: string;

  /** Label for the button that collapses an expanded string @default 'show less' @category appearance */
  showLessLabel?: string;

  /** Called when a value is selected/clicked @category behavior */
  onValueSelect?: (path: string[], value: any) => void;

  /** Label for expand all button @default 'Expand all' @category appearance */
  expandAllLabel?: string;

  /** Label for collapse all button @default 'Collapse all' @category appearance */
  collapseAllLabel?: string;

  /** Whether to show expand all / collapse all controls @default false @category appearance */
  withControls?: boolean;

  /** Map of JSON paths to highlight type ('added' or 'removed'), use serializeJsonViewerPath to build keys @category appearance */
  highlightItems?: Record<string, JsonViewerHighlightType>;

  /** When true, all nodes are expanded and expand/collapse is disabled @default false @category state */
  allExpanded?: boolean;

  /** Whether to show line numbers @default false @category appearance */
  withLineNumbers?: boolean;

  /** Whether to show expand/collapse chevrons @default false @category appearance */
  withChevrons?: boolean;
}

export type JsonViewerFactory = Factory<{
  props: JsonViewerProps;
  ref: HTMLDivElement;
  stylesNames: JsonViewerStylesNames;
  vars: JsonViewerCssVariables;
}>;

function isAvailable(props?: Record<string, unknown>) {
  return (
    !props?.hidden &&
    !props?.inert &&
    !props?.disabled &&
    props?.['aria-disabled'] !== true &&
    props?.['aria-disabled'] !== 'true' &&
    props?.['aria-hidden'] !== true &&
    props?.['aria-hidden'] !== 'true'
  );
}

function canLinkButton(defaults: Record<string, any>, slot?: Record<string, any>) {
  if (slot && ('onClick' in slot || 'aria-controls' in slot)) {
    return false;
  }

  const button = { ...defaults, ...filterProps(slot ?? {}) };
  const props = { ...button.attributes?.root, component: 'button', type: 'button', ...button };
  return (
    isAvailable(props) &&
    !('aria-controls' in props) &&
    (props.role === undefined || props.role === 'button') &&
    props.type === 'button' &&
    props.component === 'button' &&
    !props.renderRoot
  );
}

function canLinkTarget(props?: Record<string, unknown>) {
  return !props || (!('id' in props) && isAvailable(props));
}

function getEntryName(count: number, type: 'object' | 'array') {
  const name = type === 'array' ? 'item' : 'key';
  return count === 1 ? name : `${name}s`;
}

function syncTabStop(
  tree: HTMLElement,
  target = (tree.getRootNode() as Document | ShadowRoot).activeElement
) {
  const current = tree.querySelector('[data-jv-node][tabindex="0"]');
  let next = tree.querySelector('[data-jv-node][data-root]');

  if (target && tree.contains(target)) {
    next = target.hasAttribute('data-jv-node') ? target : (current ?? next);
  }

  if (next && next !== current) {
    current?.setAttribute('tabindex', '-1');
    next.setAttribute('tabindex', '0');
  }
}

const defaultProps = {
  defaultExpandDepth: 1,
  maxDisplayLength: 100,
  withTypes: false,
  withSize: false,
  withCopy: false,
  withCopyButton: false,
  withQuotes: true,
  withKeyQuotes: false,
  collapseStringsAfterLength: false as const,
  sortKeys: false as const,
  groupArraysAfterLength: false as const,
  rootName: false as const,
  indentWidth: 16,
  withBorder: false,
  copyLabel: 'Copy',
  copiedLabel: 'Copied',
  sizeLabel: (count, type) => `${count} ${getEntryName(count, type)}`,
  truncatedLabel: (hiddenCount, type) =>
    `... ${hiddenCount} more ${getEntryName(hiddenCount, type)}`,
  showMoreLabel: 'show more',
  showLessLabel: 'show less',
  expandAllLabel: 'Expand all',
  collapseAllLabel: 'Collapse all',
  withControls: false,
  allExpanded: false,
  withLineNumbers: false,
  withChevrons: false,
} satisfies Partial<JsonViewerProps>;

const varsResolver = createVarsResolver<JsonViewerFactory>(
  (_, { radius, fontSize, indentWidth }) => ({
    root: {
      '--jv-radius': typeof radius !== 'undefined' ? getRadius(radius) : undefined,
      '--jv-fz': typeof fontSize !== 'undefined' ? getFontSize(fontSize) : undefined,
      '--jv-indent': typeof indentWidth !== 'undefined' ? rem(indentWidth) : undefined,
    },
  })
);

const EMPTY_ANCESTORS: object[] = [];

export const JsonViewer = factory<JsonViewerFactory>((_props) => {
  const props = useProps('JsonViewer', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    value,
    rootName,
    defaultExpandDepth,
    expandedPaths,
    onExpandedPathsChange,
    maxDisplayLength,
    withTypes,
    withSize,
    withCopy,
    withCopyButton,
    withQuotes,
    withKeyQuotes,
    collapseStringsAfterLength,
    sortKeys,
    groupArraysAfterLength,
    radius,
    fontSize,
    indentWidth,
    withBorder,
    copyLabel,
    copiedLabel,
    copyAllAriaLabel = `${copyLabel} JSON`,
    sizeLabel,
    truncatedLabel,
    showMoreLabel,
    showLessLabel,
    onValueSelect,
    expandAllLabel,
    collapseAllLabel,
    withControls,
    highlightItems,
    allExpanded,
    withLineNumbers,
    withChevrons,
    attributes,
    ...others
  } = props;

  const getStyles = useStyles<JsonViewerFactory>({
    name: 'JsonViewer',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    vars,
    varsResolver,
    rootSelector: 'root',
  });

  const [defaultExpandedPaths] = useState(() =>
    getExpandablePaths(value, { depth: defaultExpandDepth, groupArraysAfterLength })
  );

  const [_expandedPaths, setExpandedPaths] = useUncontrolled({
    value: expandedPaths,
    defaultValue: defaultExpandedPaths,
    finalValue: [],
    onChange: onExpandedPathsChange,
  });

  const togglePath = useCallback(
    (path: string) => {
      if (allExpanded) {
        return;
      }
      setExpandedPaths(
        _expandedPaths.includes(path)
          ? _expandedPaths.filter((p) => p !== path)
          : [..._expandedPaths, path]
      );
    },
    [_expandedPaths, allExpanded, setExpandedPaths]
  );

  const expandAll = () => {
    setExpandedPaths(getExpandablePaths(value, { groupArraysAfterLength }));
  };

  const collapseAll = () => {
    setExpandedPaths([]);
  };

  const id = useId();
  const buttonDefaults = useProps<Record<string, any>, null>('UnstyledButton', null, {});
  const contentAvailable =
    isAvailable({ ...attributes?.root, ...others }) &&
    isAvailable(attributes?.scrollarea) &&
    isAvailable(attributes?.wrapper) &&
    isAvailable(attributes?.content);
  const contentId =
    withControls &&
    !allExpanded &&
    contentAvailable &&
    isAvailable(attributes?.controls) &&
    canLinkTarget(attributes?.content) &&
    canLinkButton(buttonDefaults, attributes?.control)
      ? id
      : undefined;
  const linkStrings =
    contentAvailable &&
    isAvailable(attributes?.node) &&
    isAvailable(attributes?.row) &&
    canLinkTarget(attributes?.value) &&
    canLinkButton(buttonDefaults, attributes?.ellipsis);
  const contentRef = useRef<HTMLDivElement>(null);
  const mergedContentRef = useMergedRef(contentRef, attributes?.content?.ref);
  const [lineHeights, setLineHeights] = useState<number[]>([]);

  useIsomorphicEffect(() => {
    if (contentRef.current) {
      syncTabStop(contentRef.current);
    }
  });

  useEffect(() => {
    if (!withLineNumbers || !contentRef.current) {
      return undefined;
    }

    const syncLineNumbers = () => {
      const rows = contentRef.current!.querySelectorAll<HTMLElement>(':scope [data-jv-row]');
      const heights: number[] = [];
      rows.forEach((row) => {
        heights.push(row.getBoundingClientRect().height);
      });
      setLineHeights(heights);
    };

    syncLineNumbers();

    const observer = new ResizeObserver(syncLineNumbers);
    observer.observe(contentRef.current);
    return () => observer.disconnect();
  }, [withLineNumbers, _expandedPaths, allExpanded, value]);

  const clipboard = useClipboard();

  return (
    <Box {...getStyles('root')} {...others} data-with-border={withBorder || undefined} data-jv-root>
      {withCopyButton && (
        <Tooltip label={clipboard.copied ? copiedLabel : copyLabel} position="left" fz="xs">
          <UnstyledButton
            {...getStyles('copyAllButton')}
            onClick={() => clipboard.copy(safeStringify(value))}
            aria-label={clipboard.copied ? copiedLabel : copyAllAriaLabel}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              strokeWidth="2"
              stroke="currentColor"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              width={16}
              height={16}
            >
              {clipboard.copied ? (
                <>
                  <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                  <path d="M5 12l5 5l10 -10" />
                </>
              ) : (
                <>
                  <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                  <path d="M8 8m0 2a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2z" />
                  <path d="M16 8v-2a2 2 0 0 0 -2 -2h-8a2 2 0 0 0 -2 2v8a2 2 0 0 0 2 2h2" />
                </>
              )}
            </svg>
          </UnstyledButton>
        </Tooltip>
      )}
      {withControls && !allExpanded && (
        <div {...getStyles('controls')}>
          <UnstyledButton
            onClick={expandAll}
            {...(contentId && { 'aria-controls': contentId })}
            {...getStyles('control')}
          >
            {expandAllLabel}
          </UnstyledButton>
          <UnstyledButton
            onClick={collapseAll}
            {...(contentId && { 'aria-controls': contentId })}
            {...getStyles('control')}
          >
            {collapseAllLabel}
          </UnstyledButton>
        </div>
      )}
      <ScrollArea type="hover" scrollbarSize={4} {...getStyles('scrollarea')}>
        <div {...getStyles('wrapper')}>
          {withLineNumbers && (
            <div {...getStyles('lineNumbers')} aria-hidden>
              {lineHeights.map((height, i) => (
                <div key={i} style={{ height }}>
                  {i + 1}
                </div>
              ))}
            </div>
          )}
          <div
            {...(contentId && { id: contentId })}
            {...getStyles('content')}
            ref={mergedContentRef}
            role="tree"
            aria-label={rootName || 'JSON'}
            onFocusCapture={(event) => {
              syncTabStop(event.currentTarget);
              attributes?.content?.onFocusCapture?.(event);
            }}
            onBlurCapture={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                syncTabStop(event.currentTarget, null);
              }
              attributes?.content?.onBlurCapture?.(event);
            }}
          >
            <JsonViewerNode
              value={value}
              path={[]}
              nodeKey={rootName || undefined}
              level={1}
              ancestors={EMPTY_ANCESTORS}
              expandedPaths={_expandedPaths}
              togglePath={togglePath}
              getStyles={getStyles}
              maxDisplayLength={maxDisplayLength!}
              withTypes={withTypes!}
              withSize={withSize!}
              withCopy={withCopy!}
              withQuotes={withQuotes!}
              withKeyQuotes={withKeyQuotes!}
              collapseStringsAfterLength={collapseStringsAfterLength!}
              linkStrings={linkStrings}
              sortKeys={sortKeys!}
              groupArraysAfterLength={groupArraysAfterLength!}
              copyLabel={copyLabel!}
              copiedLabel={copiedLabel!}
              sizeLabel={sizeLabel}
              truncatedLabel={truncatedLabel}
              showMoreLabel={showMoreLabel}
              showLessLabel={showLessLabel}
              onValueSelect={onValueSelect}
              highlightItems={highlightItems}
              allExpanded={allExpanded!}
              withChevrons={withChevrons!}
              isRoot
            />
          </div>
        </div>
      </ScrollArea>
    </Box>
  );
});

JsonViewer.displayName = '@mantine/code-highlight/JsonViewer';
JsonViewer.classes = classes;
JsonViewer.varsResolver = varsResolver;
