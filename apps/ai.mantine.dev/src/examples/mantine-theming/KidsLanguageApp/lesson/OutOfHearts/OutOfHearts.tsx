import { IconHeartFilled, IconRefresh } from '@tabler/icons-react';
import { Button, Stack, Text, Title } from '@mantine/core';
import { PipMark } from '../../components/PipLogo/PipLogo';
import classes from './OutOfHearts.module.css';

interface OutOfHeartsProps {
  onTryAgain: () => void;
  onLeave: () => void;
}

export function OutOfHearts({ onTryAgain, onLeave }: OutOfHeartsProps) {
  return (
    <div className={classes.root}>
      <div className={classes.content}>
        <div className={classes.mascot}>
          <PipMark size={120} />
          <IconHeartFilled size={44} className={classes.heart} aria-hidden />
        </div>
        <Title order={1} className={classes.title}>
          Out of hearts
        </Title>
        <Text className={classes.message}>
          That’s okay! Mistakes are how we learn. Pip thinks you can do it on the next try.
        </Text>
        <Stack gap="sm" className={classes.actions}>
          <Button size="xl" leftSection={<IconRefresh size={22} />} onClick={onTryAgain}>
            Try again
          </Button>
          <Button variant="default" onClick={onLeave}>
            Back to my path
          </Button>
        </Stack>
      </div>
    </div>
  );
}
