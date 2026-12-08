'use client';

import { IconCheck, IconSelector } from '@tabler/icons-react';
import { Avatar, Group, Menu, Text, UnstyledButton } from '@mantine/core';
import { useAppState } from '../AppState/AppStateProvider';
import { useNavigationGuard } from '../NavigationGuard/NavigationGuardProvider';
import classes from './ShowSwitcher.module.css';

export function ShowSwitcher({ onSwitched }: { onSwitched: () => void }) {
  const { shows, currentShow, setCurrentShowId } = useAppState();
  const { guard } = useNavigationGuard();

  const switchTo = (id: string) => {
    if (id === currentShow.id) {
      return;
    }
    guard(() => {
      setCurrentShowId(id);
      onSwitched();
    });
  };

  return (
    <Menu width={300} position="bottom-start">
      <Menu.Target>
        <UnstyledButton
          className={classes.target}
          aria-label={`Current show: ${currentShow.title}. Switch show`}
        >
          <Avatar src={currentShow.cover} alt="" radius="sm" size={40} />
          <div className={classes.texts}>
            <Text size="xs">Show</Text>
            <Text size="sm" className={classes.title} truncate>
              {currentShow.title}
            </Text>
          </div>
          <IconSelector size={16} className={classes.chevron} />
        </UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>Your shows</Menu.Label>
        {shows.map((show) => (
          <Menu.Item
            key={show.id}
            onClick={() => switchTo(show.id)}
            leftSection={<Avatar src={show.cover} alt="" radius="sm" size={24} />}
            rightSection={
              <Group gap={6} wrap="nowrap">
                <Text size="xs" className={classes.count}>
                  {show.episodeCount}&nbsp;episodes
                </Text>
                <IconCheck
                  size={16}
                  className={classes.check}
                  data-visible={show.id === currentShow.id || undefined}
                  aria-label={show.id === currentShow.id ? 'Current show' : undefined}
                  aria-hidden={show.id !== currentShow.id}
                />
              </Group>
            }
          >
            <Text size="sm" truncate>
              {show.title}
            </Text>
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}
