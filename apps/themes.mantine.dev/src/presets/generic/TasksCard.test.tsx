import { expect, it } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { tasks } from './data';
import { TasksCard } from './TasksCard';

it('filters the table and limits select-all to the visible tasks', () => {
  render(
    <MantineProvider env="test">
      <TasksCard tasks={tasks} query="" />
    </MantineProvider>
  );

  fireEvent.click(screen.getByRole('tab', { name: 'Blocked' }));
  expect(screen.getAllByRole('checkbox')).toHaveLength(2);
  expect(screen.getByRole('checkbox', { name: 'Select PRJ-133' })).toBeTruthy();
  fireEvent.click(screen.getByRole('checkbox', { name: 'Select all tasks' }));
  fireEvent.click(screen.getByRole('tab', { name: 'Assigned to me' }));
  expect(screen.getAllByRole('checkbox')).toHaveLength(2);
  expect(screen.getByRole<HTMLInputElement>('checkbox', { name: 'Select PRJ-128' }).checked).toBe(
    false
  );

  fireEvent.click(screen.getByRole('tab', { name: 'All tasks' }));
  expect(screen.getByRole<HTMLInputElement>('checkbox', { name: 'Select PRJ-133' }).checked).toBe(
    true
  );
  expect(screen.getByRole<HTMLInputElement>('checkbox', { name: 'Select PRJ-142' }).checked).toBe(
    true
  );
});
