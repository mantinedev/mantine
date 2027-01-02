import { cloneElement, useState } from 'react';
import type { CodeHighlightTabsCode } from '@mantine/code-highlight';
import { Pagination, Text, UnstyledButton } from '@mantine/core';
import { DemoAreaProps } from '../DemoArea';
import { DemoCode } from '../DemoCode';
import { DemoColumns } from '../DemoColumns';
import { DemoRoot } from '../DemoRoot';
import classes from './StylesApiDemo.module.css';

export interface StylesApiDemoProps extends DemoAreaProps {
  data: { selectors: Record<string, string> };
  selectors?: readonly string[];
  overlaySelectors?: readonly string[];
  code: string;
  files?: CodeHighlightTabsCode[];
}

const PAGE_SIZE = 6;

function getCss(selector: string | null, overlay: boolean) {
  const target = overlay ? `${selector}::after` : selector;
  const overlayCss = overlay
    ? `  content: '';\n  position: absolute;\n  inset: 0;\n  z-index: 3;\n  border-radius: inherit;\n  pointer-events: none;\n`
    : '';
  return selector
    ? `.${target} {\n${overlayCss}  outline: 2px solid #fe0d45;\n  outline-offset: -2px;\n}\n`
    : '/*\n * Hover or focus a selector\n * to outline its elements\n */\n';
}

export function StylesApiDemo({
  data,
  selectors = Object.keys(data.selectors),
  overlaySelectors = [],
  code,
  files = [],
  withPadding,
  maxWidth,
  centered,
  children,
  dimmed,
  striped,
}: StylesApiDemoProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const active = hovered ?? focused;
  const overlay = active !== null && overlaySelectors.includes(active);
  const total = Math.ceil(selectors.length / PAGE_SIZE);
  const controls = selectors.map((selector) => (
    <UnstyledButton
      className={classes.selector}
      key={selector}
      onMouseEnter={() => setHovered(selector)}
      onMouseLeave={() => setHovered(null)}
      onFocus={() => {
        setHovered(null);
        setFocused(selector);
      }}
      onBlur={() => setFocused(null)}
    >
      <Text size="sm">{selector}</Text>
      <Text fz={11} c="dimmed">
        {data.selectors[selector]}
      </Text>
    </UnstyledButton>
  ));

  const classNamesProp = active ? ` classNames={{ ${active}: classes.${active} }}` : '';

  return (
    <DemoRoot>
      <DemoColumns
        withPadding={withPadding}
        maxWidth={maxWidth}
        centered={centered}
        controls={
          <>
            {total > 1 && (
              <Pagination
                aria-label="Selector pages"
                size="sm"
                mx="sm"
                mb="xs"
                total={total}
                value={page}
                withControls={false}
                getItemProps={(value) => ({ 'aria-label': `Selector page ${value}` })}
                onChange={(value) => {
                  setHovered(null);
                  setFocused(null);
                  setPage(value);
                }}
              />
            )}
            <div className={classes.pages}>
              {Array.from({ length: total }, (_, index) => (
                <div className={classes.page} key={index} inert={page !== index + 1}>
                  {controls.slice(index * PAGE_SIZE, (index + 1) * PAGE_SIZE)}
                </div>
              ))}
            </div>
          </>
        }
        dimmed={dimmed}
        striped={striped}
        title="Component Styles API"
        description="Hover or focus a selector to highlight its elements"
      >
        {cloneElement(children as React.JSX.Element, {
          classNames: active
            ? { [active]: overlay ? classes.highlightedOverlay : classes.highlighted }
            : {},
        })}
      </DemoColumns>

      <DemoCode
        code={[
          { fileName: 'Demo.module.css', language: 'scss', code: getCss(active, overlay) },
          {
            fileName: 'Demo.tsx',
            language: 'tsx',
            code: code.replaceAll('{{props}}', classNamesProp),
          },
          ...files,
        ]}
      />
    </DemoRoot>
  );
}
