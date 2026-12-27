import { useEffect, useId } from 'react';
import {
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  ScrollArea,
  ScrollAreaAutosizeProps,
  useProps,
} from '@mantine/core';
import { useIsomorphicEffect, useMergedRef, useMutationObserver } from '@mantine/hooks';
import { useSpotlightContext } from './Spotlight.context';
import { spotlightActions } from './spotlight.store';
import classes from './Spotlight.module.css';

export type SpotlightActionsListStylesNames = 'actionsList' | 'actionsListInner';

export interface SpotlightActionsListProps
  extends BoxProps, CompoundStylesApiProps<SpotlightActionsListFactory>, ElementProps<'div'> {
  /** Total number of actions when the list is virtualized and only a part of actions is rendered. Keyboard navigation uses this number instead of rendered actions. @category behavior */
  totalActionsCount?: number;

  /** Ref of the scrollable viewport element, used as the scroll element of a virtualizer @category state */
  viewportRef?: ScrollAreaAutosizeProps['viewportRef'];
}

export type SpotlightActionsListFactory = Factory<{
  props: SpotlightActionsListProps;
  ref: HTMLDivElement;
  stylesNames: SpotlightActionsListStylesNames;
  compound: true;
}>;

export const SpotlightActionsList = factory<SpotlightActionsListFactory>((props) => {
  const {
    className,
    style,
    id,
    children,
    vars,
    classNames,
    styles,
    totalActionsCount,
    viewportRef,
    ...others
  } = useProps('SpotlightActionsList', null, props);
  const ctx = useSpotlightContext();
  const generatedId = `mantine-${useId().replace(/:/g, '')}`;
  const listId = id || generatedId;
  const virtualized = typeof totalActionsCount === 'number';
  const observerRef = useMutationObserver<HTMLDivElement>(
    () => spotlightActions.syncSelectedAction(ctx.store),
    { childList: true, subtree: true }
  );
  const mergedViewportRef = useMergedRef(viewportRef, virtualized ? undefined : observerRef);

  useIsomorphicEffect(() => {
    spotlightActions.setListId(listId, ctx.store);
  }, [listId, ctx.store]);

  useIsomorphicEffect(() => () => spotlightActions.setListId('', ctx.store), [ctx.store]);

  useIsomorphicEffect(() => {
    if (!virtualized) {
      if (ctx.store.getState().totalActionsCount !== null) {
        spotlightActions.setTotalActionsCount(null, ctx.store);
      }
      spotlightActions.syncSelectedAction(ctx.store);
    }
  }, [children, ctx.store, listId, virtualized]);

  useEffect(() => {
    if (!virtualized) {
      return;
    }

    spotlightActions.setTotalActionsCount(totalActionsCount, ctx.store);
    const { selected } = ctx.store.getState();

    if (totalActionsCount === 0 && selected !== -1) {
      spotlightActions.setSelectedAction(-1, ctx.store, null);
    } else if (selected >= totalActionsCount) {
      spotlightActions.selectAction(totalActionsCount - 1, ctx.store);
    } else if (selected === -1 && totalActionsCount > 0 && ctx.query.trim().length > 0) {
      spotlightActions.selectAction(0, ctx.store);
    }
  }, [totalActionsCount, ctx.store]);

  useEffect(() => () => spotlightActions.setTotalActionsCount(null, ctx.store), [ctx.store]);

  return (
    <ScrollArea.Autosize
      {...ctx.getStyles('actionsList', { className, style, classNames, styles })}
      type="scroll"
      scrollbarSize="var(--spotlight-actions-list-padding)"
      offsetScrollbars="y"
      id={listId}
      role="listbox"
      aria-label="Search results"
      viewportRef={mergedViewportRef}
      {...others}
    >
      {children}
    </ScrollArea.Autosize>
  );
});

SpotlightActionsList.classes = classes;
SpotlightActionsList.displayName = '@mantine/spotlight/SpotlightActionsList';
