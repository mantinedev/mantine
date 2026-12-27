import { useRef } from 'react';
import { SplitterPaneSize, useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  useProps,
} from '../../../core';
import { useSplitterContext } from '../Splitter.context';
import classes from '../Splitter.module.css';

export type SplitterPaneStylesNames = 'pane';

export interface SplitterPaneProps
  extends BoxProps, CompoundStylesApiProps<SplitterPaneFactory>, ElementProps<'div'> {
  /** Initial size, a `number`/`%` is a flexible size (shares leftover space), `px`/`rem` is a fixed size. A bare number is treated as a percentage. */
  defaultSize: SplitterPaneSize;

  /** Minimum size in the same units as `defaultSize` @default 0 */
  min?: SplitterPaneSize;

  /** Maximum size in the same units as `defaultSize`, no limit by default */
  max?: SplitterPaneSize;

  /** Whether this pane can be collapsed @default false */
  collapsible?: boolean;

  /** Size below which the pane snaps to collapsed, defaults to `min` */
  collapseThreshold?: SplitterPaneSize;

  /** Pane content */
  children?: React.ReactNode;

  /** @internal Index set by parent */
  __index?: number;
}

export type SplitterPaneFactory = Factory<{
  props: SplitterPaneProps;
  ref: HTMLDivElement;
  stylesNames: SplitterPaneStylesNames;
  compound: true;
}>;

export const SplitterPane = factory<SplitterPaneFactory>((_props) => {
  const props = useProps('SplitterPane', null, _props);
  const {
    className,
    classNames,
    style,
    styles,
    vars,
    children,
    defaultSize,
    min,
    max,
    collapsible,
    collapseThreshold,
    __index,
    mod,
    ref,
    ...others
  } = props;

  const ctx = useSplitterContext();
  const paneRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRef(ref, paneRef);
  const blurredOnInert = useRef(false);
  const isCollapsed = ctx.collapsed[__index!];
  const size = ctx.sizes[__index!];
  const isEmpty = size != null && parseFloat(String(size)) === 0;

  useIsomorphicEffect(() => {
    const pane = paneRef.current;
    const blurred = blurredOnInert.current;
    blurredOnInert.current = false;
    if (!pane || __index == null || others.inert !== undefined) {
      return;
    }

    if (!isEmpty) {
      const handleBlur = (event: FocusEvent) => {
        blurredOnInert.current = !event.relatedTarget && pane.hasAttribute('inert');
      };
      pane.addEventListener('blur', handleBlur, true);
      return () => pane.removeEventListener('blur', handleBlur, true);
    }

    const root = pane.getRootNode() as Document | ShadowRoot;
    const active = root.activeElement;
    const lostFocus = blurred && active === pane.ownerDocument.body && !active.matches(':focus');
    if (
      !pane.hasAttribute('inert') ||
      (!pane.contains(active) && !lostFocus) ||
      pane.parentElement?.querySelector(':scope > [role="separator"][data-active]')
    ) {
      return;
    }

    for (const index of [__index, __index - 1]) {
      const handle = pane.parentElement?.querySelector<HTMLElement>(
        `:scope > [role="separator"][data-index="${index}"]`
      );
      if (
        handle &&
        handle.tabIndex >= 0 &&
        !handle.closest('[hidden], [inert], [aria-hidden="true"]')
      ) {
        handle.focus({ preventScroll: true });
        if (root.activeElement !== active) {
          break;
        }
      }
    }
  }, [isEmpty, __index, others.inert]);

  const sizeStyle = ctx.getPaneStyle(__index!);

  return (
    <Box
      {...ctx.getStyles('pane', {
        className,
        classNames,
        style: [sizeStyle, style],
        styles,
        props,
      })}
      ref={mergedRef}
      mod={[{ collapsed: isCollapsed || undefined }, mod]}
      inert={isEmpty || undefined}
      {...others}
    >
      {children}
    </Box>
  );
});

SplitterPane.classes = classes;
SplitterPane.displayName = '@mantine/core/SplitterPane';
