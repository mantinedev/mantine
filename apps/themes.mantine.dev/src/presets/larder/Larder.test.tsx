import { expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { Larder } from './Larder';
import { theme } from './theme';

jest.mock('./RecipeBlock', () => ({ RecipeBlock: () => null }));
jest.mock(
  '@/components/PresetFrame',
  () => ({ PresetFrame: ({ children }: { children: React.ReactNode }) => children }),
  { virtual: true }
);
jest.mock(
  '@/components/PresetProvider',
  () => ({ PresetProvider: ({ children }: { children: React.ReactNode }) => children }),
  { virtual: true }
);
jest.mock(
  '@/components/use-preset-notifications',
  () => ({ usePresetNotifications: () => ({ show: () => {} }) }),
  { virtual: true }
);

it('retains manuscript formatting and publishing fields on the article they belong to', async () => {
  render(
    <MantineProvider theme={theme}>
      <Larder />
    </MantineProvider>
  );
  const body = () => screen.getByRole('textbox', { name: 'Article text' });
  const searchTitle = () => screen.getByLabelText<HTMLInputElement>(/^Search title/);
  const time = () => screen.getByLabelText<HTMLInputElement>('Time');

  const emphasis = document.createElement('strong');
  emphasis.textContent = 'A revised paragraph';
  body().replaceChildren(emphasis);
  fireEvent.input(body());
  fireEvent.change(searchTitle(), { target: { value: 'Revised quince title' } });
  fireEvent.change(time(), { target: { value: '14:37' } });

  fireEvent.click(screen.getByRole('button', { name: /Where London’s chestnut sellers went/ }));
  expect(body().textContent).not.toContain('A revised paragraph');
  expect(searchTitle().value).not.toBe('Revised quince title');
  expect(time().value).toBe('07:00');

  fireEvent.click(screen.getByRole('button', { name: /The case for cooking quinces slowly/ }));
  expect(body().querySelector('strong')?.textContent).toBe('A revised paragraph');
  expect(searchTitle().value).toBe('Revised quince title');
  expect(time().value).toBe('14:37');

  fireEvent.click(screen.getByRole('radio', { name: /^Scheduled/ }));
  fireEvent.click(screen.getByRole('button', { name: /Perry is having its moment/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Reschedule' }));
  await act(async () => {});
  expect(screen.queryByText('Scheduled, 30 Oct, 07:00')).not.toBeNull();
});
