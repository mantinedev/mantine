'use client';

import { IconMicrophone, IconSearch } from '@tabler/icons-react';
import { ActionIcon, Avatar, Input, Kbd } from '@mantine/core';
import { useOs } from '@mantine/hooks';
import { Spotlight, spotlight, type SpotlightActionGroupData } from '@mantine/spotlight';
import { formatDate } from '../../lib/format';
import { useAppState } from '../AppState/AppStateProvider';
import { useNavigationGuard } from '../NavigationGuard/NavigationGuardProvider';
import classes from './HeaderSearch.module.css';

export function HeaderSearch({ onNavigate }: { onNavigate: (href: string) => void }) {
  const os = useOs();
  const { shows, episodes, setCurrentShowId } = useAppState();
  const { guard } = useNavigationGuard();
  const modKey = os === 'macos' || os === 'ios' ? '⌘' : 'Ctrl';

  const openInShow = (showId: string, href: string) =>
    guard(() => {
      setCurrentShowId(showId);
      onNavigate(href);
    });

  const actions: SpotlightActionGroupData[] = [
    {
      group: 'Shows',
      actions: shows.map((show) => ({
        id: show.id,
        label: show.title,
        description: `${show.episodeCount} episodes`,
        leftSection: <Avatar src={show.cover} alt="" radius="sm" size={32} />,
        onClick: () => openInShow(show.id, '/dashboard'),
      })),
    },
    {
      group: 'Episodes',
      actions: episodes.map((episode) => ({
        id: episode.id,
        label: episode.title,
        description: `${shows.find((show) => show.id === episode.showId)?.title} · Episode ${episode.number} · ${formatDate(episode.publishedAt)}`,
        leftSection: <IconMicrophone size={20} stroke={1.6} />,
        onClick: () => openInShow(episode.showId, '/episodes'),
      })),
    },
  ];

  return (
    <>
      <Input
        component="button"
        type="button"
        pointer
        visibleFrom="sm"
        className={classes.trigger}
        leftSection={<IconSearch size={16} />}
        rightSection={<Kbd size="xs">{modKey}&nbsp;K</Kbd>}
        rightSectionWidth={56}
        onClick={spotlight.open}
        aria-label="Search shows and episodes"
      >
        <span className={classes.placeholder}>Search shows and episodes</span>
      </Input>
      <ActionIcon
        variant="default"
        size="input-sm"
        hiddenFrom="sm"
        onClick={spotlight.open}
        aria-label="Search shows and episodes"
      >
        <IconSearch size={18} />
      </ActionIcon>
      <Spotlight
        actions={actions}
        shortcut={['mod + K', 'ctrl + K']}
        nothingFound="No shows or episodes match"
        highlightQuery
        limit={12}
        scrollable
        maxHeight={420}
        searchProps={{
          leftSection: <IconSearch size={18} />,
          placeholder: 'Search shows and episodes',
        }}
      />
    </>
  );
}
