import { render, screen, userEvent, within } from '@test-utils';
import { AnalyticsPeriodFilter } from './AnalyticsPeriodFilter';

function setup(today = '2026-11-04') {
  const user = userEvent.setup();
  render(<AnalyticsPeriodFilter today={today} />);
  const output = () =>
    JSON.parse(screen.getByLabelText('Selected period JSON').textContent ?? '{}');
  return { user, output };
}

it('starts with the last 30 available days', () => {
  const { output } = setup();
  expect(output()).toEqual({
    mode: 'custom',
    start: '2026-10-05',
    end: '2026-11-03',
    days: 30,
    comparison: null,
  });
});

it('applies the last month preset to the selected period', async () => {
  const { user, output } = setup();
  await user.click(screen.getByRole('button', { name: /Period/ }));
  await user.click(screen.getByRole('button', { name: 'Last month' }));
  expect(output()).toMatchObject({ start: '2026-10-01', end: '2026-10-31', days: 31 });
});

it('emits an incomplete selection while a new range has only a start', async () => {
  const { user, output } = setup();
  await user.click(screen.getByRole('button', { name: /Period/ }));
  const calendar = screen.getByRole('dialog');
  await user.click(within(calendar).getByRole('button', { name: /20 October 2026/ }));
  expect(screen.getByText(/Choose an end date within 366 days/)).toBeVisible();
  expect(output()).toMatchObject({ start: '2026-10-20', end: null, days: null });
});

it('clears the JSON rather than returning to the old range when selection is cleared', async () => {
  const { user, output } = setup();
  await user.click(screen.getByRole('button', { name: /Period/ }));
  const calendar = screen.getByRole('dialog');
  await user.click(within(calendar).getByRole('button', { name: '20 October 2026' }));
  await user.click(within(calendar).getByRole('button', { name: '20 October 2026' }));
  expect(output()).toEqual({
    mode: 'custom',
    start: null,
    end: null,
    days: null,
    comparison: null,
  });
});

it('disables an end date beyond the 366-day limit while retaining the boundary date', async () => {
  const { user } = setup();
  await user.click(screen.getByRole('button', { name: /Period/ }));
  const calendar = screen.getByRole('dialog');
  await user.click(within(calendar).getByRole('button', { name: '1 October 2026' }));
  for (let index = 0; index < 13; index += 1) {
    await user.click(within(calendar).getByRole('button', { name: 'Previous month' }));
  }
  expect(within(calendar).getByRole('button', { name: '30 September 2025' })).toBeDisabled();
  expect(within(calendar).getByRole('button', { name: '1 October 2025' })).toBeEnabled();
});

it('selects the current partial month and emits days through yesterday', async () => {
  const { user, output } = setup();
  await user.click(screen.getByRole('radio', { name: 'Month' }));
  expect(output()).toMatchObject({
    mode: 'month',
    start: '2026-11-01',
    end: '2026-11-03',
    days: 3,
  });
});

it('does not mark a completed month as in progress when data ends on its final day', async () => {
  const { user, output } = setup('2026-11-01');
  await user.click(screen.getByRole('radio', { name: 'Month' }));
  expect(output()).toMatchObject({ start: '2026-10-01', end: '2026-10-31', days: 31 });
  expect(screen.getByText(/Oct 1, 2026 – Oct 31, 2026 · 31 days/)).not.toHaveTextContent(
    'in progress'
  );
});

it('selects an earlier month from the month picker', async () => {
  const { user, output } = setup();
  await user.click(screen.getByRole('radio', { name: 'Month' }));
  await user.click(screen.getByRole('button', { name: /Period/ }));
  await user.click(screen.getByRole('button', { name: 'Oct' }));
  expect(screen.getByRole('button', { name: /Period/ })).toHaveTextContent('October 2026');
  expect(output()).toMatchObject({ start: '2026-10-01', end: '2026-10-31', days: 31 });
});

it('shows the current fiscal quarter as incomplete and excludes future quarters', async () => {
  const { user, output } = setup();
  await user.click(screen.getByRole('radio', { name: 'Quarter' }));
  await user.click(screen.getByRole('combobox', { name: 'Period' }));
  expect(screen.getByRole('option', { name: /FY2027 Q3.*In progress/ })).toBeVisible();
  expect(screen.getByRole('option', { name: /FY2027 Q4.*Not started/ })).toHaveAttribute(
    'aria-disabled',
    'true'
  );
  expect(output()).toMatchObject({ start: '2026-10-01', end: '2026-11-03', days: 34 });
});

it('navigates fiscal years and selects the first quarter', async () => {
  const { user, output } = setup();
  await user.click(screen.getByRole('radio', { name: 'Quarter' }));
  await user.click(screen.getByRole('combobox', { name: 'Period' }));
  expect(screen.getByText('FY2026')).toBeVisible();
  await user.click(screen.getByRole('option', { name: /FY2026 Q1/ }));
  expect(output()).toMatchObject({ start: '2025-04-01', end: '2025-06-30', days: 91 });
});

it('shows the previous period in text and JSON', async () => {
  const { user, output } = setup();
  await user.click(screen.getByRole('combobox', { name: 'Compare to' }));
  await user.click(screen.getByRole('option', { name: 'Previous period' }));
  expect(screen.getByText('Compared to Sep 5, 2026 – Oct 4, 2026')).toBeVisible();
  expect(output().comparison).toEqual({ start: '2026-09-05', end: '2026-10-04' });
});
