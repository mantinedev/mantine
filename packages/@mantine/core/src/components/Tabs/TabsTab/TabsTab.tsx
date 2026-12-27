import { use, useEffect } from 'react';
import {
  CompoundStylesApiProps,
  createScopedKeydownHandler,
  ElementProps,
  factory,
  Factory,
  getContrastColor,
  getThemeColor,
  MantineColor,
  useDirection,
  useMantineTheme,
  useProps,
} from '../../../core';
import { UnstyledButton, UnstyledButtonProps } from '../../UnstyledButton';
import { TabsListContext, useTabsContext } from '../Tabs.context';
import classes from '../Tabs.module.css';

export type TabsTabStylesNames = 'tab' | 'tabSection' | 'tabLabel';

export interface TabsTabProps
  extends
    Omit<UnstyledButtonProps, 'classNames' | 'styles' | 'vars'>,
    CompoundStylesApiProps<TabsTabFactory>,
    ElementProps<'button'> {
  /** Value of associated panel */
  value: string;

  /** Tab label */
  children?: React.ReactNode;

  /** Content displayed on the right side of the label */
  rightSection?: React.ReactNode;

  /** Content displayed on the left side of the label */
  leftSection?: React.ReactNode;

  /** Key of `theme.colors` or any valid CSS color, controls tab color based on `variant` */
  color?: MantineColor;
}

export type TabsTabFactory = Factory<{
  props: TabsTabProps;
  ref: HTMLButtonElement;
  stylesNames: TabsTabStylesNames;
  compound: true;
}>;

const TAB_SELECTOR = '[role="tab"]:not([data-disabled])';

function hasContent(value: React.ReactNode) {
  return value === 0 || Boolean(value);
}

export const TabsTab = factory<TabsTabFactory>((_props) => {
  const props = useProps('TabsTab', null, _props);
  const {
    className,
    children,
    rightSection,
    leftSection,
    value,
    onClick,
    onFocus,
    onBlur,
    onKeyDown,
    disabled,
    color,
    style,
    classNames,
    styles,
    vars,
    mod,
    tabIndex,
    ...others
  } = props;

  const theme = useMantineTheme();
  const { dir } = useDirection();
  const ctx = useTabsContext();
  const list = use(TabsListContext);
  const registerTab = list?.registerTab;
  const active = value === ctx.value;
  const tabbable = !disabled && (ctx.value === null || value === (list?.tabStop ?? ctx.value));

  useEffect(
    () => (disabled ? undefined : registerTab?.(value, tabIndex)),
    [disabled, registerTab, value, tabIndex]
  );

  const activateTab = (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    if (disabled) {
      event.preventDefault();
      return;
    }

    ctx.onChange(ctx.allowTabDeactivation ? (value === ctx.value ? null : value) : value);
    onClick?.(event);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) {
      return;
    }

    if (!ctx.activateTabWithKeyboard && event.key === ' ' && event.currentTarget.tagName === 'A') {
      event.preventDefault();
      if (!disabled && !event.repeat) {
        event.currentTarget.click();
      }
      return;
    }

    const skipActive = active && ctx.activateTabWithKeyboard && event.key.startsWith('Arrow');
    createScopedKeydownHandler({
      siblingSelector: skipActive ? `${TAB_SELECTOR}:not([aria-selected="true"])` : TAB_SELECTOR,
      parentSelector: '[role="tablist"]',
      activateOnFocus: ctx.activateTabWithKeyboard,
      loop: ctx.loop,
      orientation: ctx.orientation || 'horizontal',
      dir,
    })(event);
  };

  const stylesApiProps = { classNames, styles, props };

  return (
    <UnstyledButton
      {...ctx.getStyles('tab', { className, style, variant: ctx.variant, ...stylesApiProps })}
      disabled={disabled}
      unstyled={ctx.unstyled}
      variant={ctx.variant}
      mod={[
        {
          active,
          disabled,
          orientation: ctx.orientation,
          inverted: ctx.inverted,
          placement: ctx.orientation === 'vertical' && ctx.placement,
        },
        mod,
      ]}
      role="tab"
      id={ctx.getTabId(value)}
      aria-selected={active}
      aria-disabled={disabled || undefined}
      tabIndex={tabIndex ?? (tabbable ? 0 : -1)}
      aria-controls={ctx.mountedPanels.current.has(value) ? ctx.getPanelId(value) : undefined}
      onClick={activateTab}
      onKeyDown={handleKeyDown}
      onFocus={(event) => {
        if (!disabled && !ctx.activateTabWithKeyboard) {
          list?.setFocusedValue(value);
        }
        onFocus?.(event);
      }}
      onBlur={(event) => {
        list?.setFocusedValue(null);
        onBlur?.(event);
      }}
      __vars={{
        '--tabs-color': color ? getThemeColor(color, theme) : undefined,
        '--tabs-contrast-color': color
          ? getContrastColor({ color, theme, autoContrast: ctx.autoContrast })
          : undefined,
      }}
      {...others}
    >
      {hasContent(leftSection) && (
        <span {...ctx.getStyles('tabSection', stylesApiProps)} data-position="left">
          {leftSection}
        </span>
      )}
      {hasContent(children) && (
        <span {...ctx.getStyles('tabLabel', stylesApiProps)}>{children}</span>
      )}
      {hasContent(rightSection) && (
        <span {...ctx.getStyles('tabSection', stylesApiProps)} data-position="right">
          {rightSection}
        </span>
      )}
    </UnstyledButton>
  );
});

TabsTab.classes = classes;
TabsTab.displayName = '@mantine/core/TabsTab';
