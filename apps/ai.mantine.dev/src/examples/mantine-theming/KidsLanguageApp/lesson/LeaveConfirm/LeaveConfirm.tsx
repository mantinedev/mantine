import { Button, Group, Text } from '@mantine/core';
import { EXERCISE_COUNT } from '../../data/exercises';

interface LeaveConfirmProps {
  done: number;
  onStay: () => void;
  onLeave: () => void;
}

export function LeaveConfirm({ done, onStay, onLeave }: LeaveConfirmProps) {
  return (
    <>
      <Text>
        {done > 0
          ? `You did ${done} of ${EXERCISE_COUNT} exercises. You can finish the lesson later.`
          : 'You can start the lesson again later.'}
      </Text>
      <Group justify="flex-end" mt="lg">
        <Button variant="default" onClick={onLeave}>
          Leave
        </Button>
        <Button onClick={onStay} data-autofocus>
          Keep learning
        </Button>
      </Group>
    </>
  );
}
