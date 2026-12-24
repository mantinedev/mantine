import cx from 'clsx';
import { useMergedRef } from '@mantine/hooks';
import { factory, Factory, useProps } from '../../../core';
import {
  ScrollArea,
  ScrollAreaAutosizeProps,
  ScrollAreaStylesNames,
} from '../../ScrollArea/ScrollArea';
import classes from '../Popover.module.css';

export interface PopoverScrollAreaProps extends Omit<ScrollAreaAutosizeProps, 'offsetScrollbars'> {
  /** If set, content is offset so that it never goes under the vertical scrollbar, even when the dropdown has smaller end padding than the scrollbar size @default true */
  offsetScrollbars?: boolean;
}

export type PopoverScrollAreaFactory = Factory<{
  props: PopoverScrollAreaProps;
  ref: HTMLDivElement;
  stylesNames: ScrollAreaStylesNames;
}>;

const defaultProps = {
  scrollbarSize: 4,
  type: 'scroll',
  offsetScrollbars: true,
} satisfies Partial<PopoverScrollAreaProps>;

function hasContentSibling(node: Node, direction: 'previousSibling' | 'nextSibling') {
  for (let sibling = node[direction]; sibling; sibling = sibling[direction]) {
    if (sibling.nodeType === Node.TEXT_NODE && sibling.textContent?.trim()) {
      return true;
    }

    if (sibling instanceof Element) {
      const { position, display } = window.getComputedStyle(sibling);
      if (position !== 'absolute' && position !== 'fixed' && display !== 'none') {
        return true;
      }
    }
  }

  return false;
}

function updateGutters(root: HTMLElement, observer: MutationObserver) {
  let node = root;
  let inlineEnd = 0;
  let top: number | undefined;
  let bottom: number | undefined;

  while (node.parentElement) {
    const parent = node.parentElement;
    observer.observe(parent, { childList: true });
    const style = window.getComputedStyle(parent);
    const padding = style.direction === 'rtl' ? style.paddingLeft : style.paddingRight;

    inlineEnd = Number.parseFloat(padding) || 0;
    top ??= hasContentSibling(node, 'previousSibling')
      ? 0
      : Number.parseFloat(style.paddingTop) || undefined;
    bottom ??= hasContentSibling(node, 'nextSibling')
      ? 0
      : Number.parseFloat(style.paddingBottom) || undefined;

    if (
      inlineEnd > 0 ||
      style.position === 'absolute' ||
      style.position === 'fixed' ||
      parent.classList.contains(classes.dropdown)
    ) {
      break;
    }
    node = parent;
  }

  root.style.setProperty('--popover-scroll-area-gutter', `${inlineEnd}px`);
  root.style.setProperty('--popover-scroll-area-gutter-top', `${top ?? 0}px`);
  root.style.setProperty('--popover-scroll-area-gutter-bottom', `${bottom ?? 0}px`);
}

function observeGutters(viewport: HTMLDivElement | null) {
  const root = viewport?.closest<HTMLElement>(`.${classes.scrollArea}`);
  if (!root) {
    return;
  }

  const observer = new MutationObserver(() => updateGutters(root, observer));
  updateGutters(root, observer);
  return () => observer.disconnect();
}

export const PopoverScrollArea = factory<PopoverScrollAreaFactory>((_props) => {
  const { className, classNames, offsetScrollbars, viewportRef, ...others } = useProps(
    'PopoverScrollArea',
    defaultProps,
    _props
  );

  return (
    <ScrollArea.Autosize
      {...others}
      viewportRef={useMergedRef(observeGutters, viewportRef)}
      className={cx(classes.scrollArea, className)}
      classNames={[{ viewport: classes.scrollAreaViewport }, classNames] as any}
      data-offset-content={offsetScrollbars || undefined}
    />
  );
});

PopoverScrollArea.displayName = '@mantine/core/PopoverScrollArea';
