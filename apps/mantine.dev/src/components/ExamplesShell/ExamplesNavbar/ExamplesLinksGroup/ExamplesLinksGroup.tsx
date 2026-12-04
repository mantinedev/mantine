import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Box, Highlight, NavLink } from '@mantine/core';
import type { ExampleItem, ExamplesGroup } from '../../types';
import classes from './ExamplesLinksGroup.module.css';

interface ExamplesLinksGroupProps {
  group: ExamplesGroup;
  items: ExampleItem[];
  basePath: string;
  activeId: string;
  searchQuery: string | string[];
  onClose: () => void;
}

export function ExamplesLinksGroup({
  group,
  items,
  basePath,
  activeId,
  searchQuery,
  onClose,
}: ExamplesLinksGroupProps) {
  const [opened, setOpened] = useState(true);

  useEffect(() => setOpened(true), [searchQuery]);

  if (items.length === 0) {
    return null;
  }

  const links = items.map((item) => (
    <NavLink
      component={Link}
      href={`${basePath}/${item.id}`}
      key={item.id}
      variant="rail"
      active={activeId === item.id}
      aria-current={activeId === item.id ? 'page' : undefined}
      data-navbar-link-active={activeId === item.id || undefined}
      onClick={onClose}
      label={
        <Highlight span inherit highlight={searchQuery}>
          {item.name}
        </Highlight>
      }
      description={
        <Highlight span inherit highlight={searchQuery}>
          {item.description}
        </Highlight>
      }
    />
  ));

  return (
    <Box className={classes.group} mod={{ opened }}>
      <NavLink
        variant="rail"
        withGuideline
        childrenOffset="xs"
        opened={opened}
        onChange={setOpened}
        label={group.label}
        classNames={{ label: classes.title }}
      >
        {links}
      </NavLink>
    </Box>
  );
}
