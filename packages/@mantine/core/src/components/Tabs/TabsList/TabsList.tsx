import { useCallback, useState } from 'react';
import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  useProps,
} from '../../../core';
import { TabsListContext, useTabsContext } from '../Tabs.context';
import classes from '../Tabs.module.css';

export type TabsListStylesNames = 'list';

export interface TabsListProps
  extends BoxProps, CompoundStylesApiProps<TabsListFactory>, ElementProps<'div'> {
  /** `Tabs.Tab` components */
  children: React.ReactNode;

  /** Determines whether tabs should take all available space @default false */
  grow?: boolean;

  /** Tabs alignment @default flex-start */
  justify?: React.CSSProperties['justifyContent'];
}

export type TabsListFactory = Factory<{
  props: TabsListProps;
  ref: HTMLDivElement;
  stylesNames: TabsListStylesNames;
  compound: true;
}>;

export const TabsList = factory<TabsListFactory>((_props) => {
  const props = useProps('TabsList', null, _props);
  const { children, className, grow, justify, classNames, styles, style, mod, ...others } = props;

  const ctx = useTabsContext();
  const [focusedValue, setFocusedValue] = useState<string | null>(null);
  const [enabledTabs, setEnabledTabs] = useState<{ value: string; tabIndex?: number }[]>([]);
  const registerTab = useCallback((value: string, tabIndex?: number) => {
    const tab = { value, tabIndex };
    setEnabledTabs((current) => [...current, tab]);
    return () => {
      setEnabledTabs((current) => current.filter((item) => item !== tab));
      setFocusedValue((current) => (current === value ? null : current));
    };
  }, []);

  const hasEntry = enabledTabs.some((tab) => tab.value === ctx.value || (tab.tabIndex ?? -1) >= 0);
  const entryValue =
    ctx.value === null || hasEntry
      ? ctx.value
      : (enabledTabs.find((tab) => tab.tabIndex === undefined)?.value ?? ctx.value);
  const tabStop = ctx.activateTabWithKeyboard ? entryValue : (focusedValue ?? entryValue);

  return (
    <Box
      {...ctx.getStyles('list', {
        className,
        style,
        classNames,
        styles,
        props,
        variant: ctx.variant,
      })}
      role="tablist"
      variant={ctx.variant}
      mod={[
        {
          grow,
          orientation: ctx.orientation,
          placement: ctx.orientation === 'vertical' && ctx.placement,
          inverted: ctx.inverted,
          justify,
        },
        mod,
      ]}
      aria-orientation={ctx.orientation}
      __vars={{ '--tabs-justify': justify }}
      {...others}
    >
      <TabsListContext value={{ tabStop, setFocusedValue, registerTab }}>
        {children}
      </TabsListContext>
    </Box>
  );
});

TabsList.classes = classes;
TabsList.displayName = '@mantine/core/TabsList';
