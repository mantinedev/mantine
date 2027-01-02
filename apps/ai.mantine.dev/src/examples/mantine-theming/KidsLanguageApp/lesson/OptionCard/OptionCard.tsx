import { IconCheck, IconX } from '@tabler/icons-react';
import { UnstyledButton } from '@mantine/core';
import classes from './OptionCard.module.css';

export type OptionState = 'idle' | 'selected' | 'correct' | 'wrong';

interface OptionCardProps {
  number: number;
  state: OptionState;
  disabled: boolean;
  onSelect: () => void;
  children: React.ReactNode;
  layout?: 'picture' | 'row';
  'aria-label'?: string;
}

export function OptionCard({
  number,
  state,
  disabled,
  onSelect,
  children,
  layout = 'row',
  ...others
}: OptionCardProps) {
  return (
    <UnstyledButton
      className={classes.card}
      data-state={state}
      data-layout={layout}
      aria-pressed={state === 'selected'}
      disabled={disabled}
      onClick={onSelect}
      {...others}
    >
      <span className={classes.number} aria-hidden>
        {number}
      </span>
      <span className={classes.content}>{children}</span>
      {state === 'correct' && (
        <IconCheck size={24} stroke={3} className={classes.mark} aria-label="Right answer" />
      )}
      {state === 'wrong' && (
        <IconX size={24} stroke={3} className={classes.mark} aria-label="Your answer" />
      )}
    </UnstyledButton>
  );
}
