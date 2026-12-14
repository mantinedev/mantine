import { useId, useState } from 'react';
import { FloatingIndicator, UnstyledButton, useDirection } from '@mantine/core';
import classes from './HomePageTabs.module.css';

interface HomePageTabsItem {
  label: React.ReactNode;
  value: string;
  content: React.ReactNode;
}

interface HomePageTabsProps {
  /** Tabs data, the first item is selected by default */
  data: HomePageTabsItem[];

  /** Accessible name of the tab list */
  label: string;
}

export function HomePageTabs({ data, label }: HomePageTabsProps) {
  const uid = useId();
  const { dir } = useDirection();
  const [selected, setSelected] = useState(data[0]);
  const [switched, setSwitched] = useState(false);
  const [listRef, setListRef] = useState<HTMLDivElement | null>(null);
  const [controlsRefs, setControlsRefs] = useState<Record<string, HTMLButtonElement | null>>({});

  const getTabId = (value: string) => `${uid}-tab-${value}`;
  const panelId = `${uid}-panel`;

  const setControlRef = (val: string) => (node: HTMLButtonElement) => {
    controlsRefs[val] = node;
    setControlsRefs(controlsRefs);
  };

  const handleSelect = (item: HomePageTabsItem) => {
    if (item.value !== selected.value) {
      setSelected(item);
      setSwitched(true);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const next = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const previous = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
    const targetIndex = {
      [next]: (index + 1) % data.length,
      [previous]: (index - 1 + data.length) % data.length,
      Home: 0,
      End: data.length - 1,
    }[event.key];

    if (targetIndex === undefined) {
      return;
    }

    event.preventDefault();
    const item = data[targetIndex];
    handleSelect(item);
    controlsRefs[item.value]?.focus();
  };

  const items = data.map((item, index) => {
    const active = selected.value === item.value;

    return (
      <UnstyledButton
        key={item.value}
        role="tab"
        id={getTabId(item.value)}
        aria-selected={active}
        aria-controls={panelId}
        tabIndex={active ? 0 : -1}
        onClick={() => handleSelect(item)}
        onKeyDown={(event) => handleKeyDown(event, index)}
        ref={setControlRef(item.value)}
        className={classes.control}
        mod={{ active }}
      >
        <span className={classes.controlLabel}>{item.label}</span>
      </UnstyledButton>
    );
  });

  return (
    <div className={classes.root}>
      <div className={classes.controls} ref={setListRef} role="tablist" aria-label={label}>
        {items}
        <FloatingIndicator
          target={controlsRefs[selected.value]}
          parent={listRef}
          className={classes.indicator}
        />
      </div>
      <div
        key={selected.value}
        role="tabpanel"
        id={panelId}
        aria-labelledby={getTabId(selected.value)}
        className={classes.content}
        data-switched={switched || undefined}
      >
        {selected.content}
      </div>
    </div>
  );
}
