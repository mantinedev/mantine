import { useState } from 'react';
import { IconClock } from '@tabler/icons-react';
import {
  Button,
  Group,
  Input,
  NumberInput,
  SegmentedControl,
  Stack,
  Switch,
  Text,
} from '@mantine/core';
import { TimeInput } from '@mantine/dates';
import { CHILD } from '../../data/profile';
import { useApp } from '../../state/app-state';
import classes from './ParentsArea.module.css';

const GOALS = ['5', '10', '15', '20'];

function randomFactor() {
  return 6 + Math.floor(Math.random() * 4);
}

function ParentsGate({ onPass }: { onPass: () => void }) {
  const [[a, b]] = useState(() => [randomFactor(), randomFactor()]);
  const [answer, setAnswer] = useState<string | number>('');
  const [error, setError] = useState<string | null>(null);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (answer === '') {
      setError('Type the answer');
    } else if (Number(answer) === a * b) {
      onPass();
    } else {
      setError('That is not right, try again');
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <Text mb="md">This part is for grown-ups. Answer the question to open the settings.</Text>
      <NumberInput
        data-autofocus
        label={`What is ${a} × ${b}?`}
        placeholder="Answer"
        hideControls
        allowDecimal={false}
        allowNegative={false}
        inputMode="numeric"
        value={answer}
        onChange={(value) => {
          setAnswer(value);
          setError(null);
        }}
        error={error}
        classNames={{ label: classes.question }}
      />
      <Group justify="flex-end" mt="lg">
        <Button type="submit">Open settings</Button>
      </Group>
    </form>
  );
}

function ParentsSettings({ onDone }: { onDone: () => void }) {
  const { state, dispatch } = useApp();

  return (
    <Stack gap="lg">
      <Text>Settings for {CHILD.name}. Changes are saved right away.</Text>
      <Switch
        label="Sounds"
        description="Play a sound for right and wrong answers"
        checked={state.sounds}
        onChange={(event) =>
          dispatch({ type: 'settings', settings: { sounds: event.currentTarget.checked } })
        }
      />
      <Input.Wrapper
        size="md"
        label="Daily goal"
        description="Minutes of practice each day"
        withBlockChildren
      >
        <SegmentedControl
          fullWidth
          data={GOALS.map((value) => ({ value, label: `${value} min` }))}
          value={String(state.dailyGoal)}
          onChange={(value) =>
            dispatch({ type: 'settings', settings: { dailyGoal: Number(value) } })
          }
          aria-label="Daily goal"
        />
      </Input.Wrapper>
      <TimeInput
        label="Reminder time"
        description="When to remind if today's lesson is not done"
        leftSection={<IconClock size={18} />}
        value={state.reminder}
        onChange={(event) =>
          dispatch({ type: 'settings', settings: { reminder: event.currentTarget.value } })
        }
      />
      <Group justify="flex-end">
        <Button onClick={onDone}>Done</Button>
      </Group>
    </Stack>
  );
}

export function ParentsArea({ onDone }: { onDone: () => void }) {
  const [unlocked, setUnlocked] = useState(false);
  return unlocked ? (
    <ParentsSettings onDone={onDone} />
  ) : (
    <ParentsGate onPass={() => setUnlocked(true)} />
  );
}
