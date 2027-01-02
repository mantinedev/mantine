import { IconDiamondFilled, IconFlameFilled } from '@tabler/icons-react';
import { Group, Text, Tooltip } from '@mantine/core';
import { useApp } from '../../state/app-state';
import classes from './StreakGems.module.css';

export function StreakGems() {
  const { state } = useApp();
  const streakLabel = state.practicedToday
    ? `${state.streak}-day streak. You practiced today!`
    : `${state.streak}-day streak. Finish a lesson today to make it ${state.streak + 1}!`;

  return (
    <Tooltip.Group>
      <Group gap="xs" wrap="nowrap">
        <Tooltip
          label={streakLabel}
          events={{ hover: true, focus: true, touch: true }}
          floatingStrategy="fixed"
          multiline
          w={220}
        >
          <div
            className={classes.pill}
            tabIndex={0}
            aria-label={streakLabel}
            data-active={state.practicedToday || undefined}
          >
            <IconFlameFilled size={22} className={classes.flame} aria-hidden />
            <Text className={classes.value} aria-hidden>
              {state.streak}
            </Text>
          </div>
        </Tooltip>
        <Tooltip
          label={`${state.gems} gems`}
          events={{ hover: true, focus: true, touch: true }}
          floatingStrategy="fixed"
        >
          <div className={classes.pill} tabIndex={0} aria-label={`${state.gems} gems`}>
            <IconDiamondFilled size={20} className={classes.gem} aria-hidden />
            <Text className={classes.value} aria-hidden>
              {state.gems}
            </Text>
          </div>
        </Tooltip>
      </Group>
    </Tooltip.Group>
  );
}
