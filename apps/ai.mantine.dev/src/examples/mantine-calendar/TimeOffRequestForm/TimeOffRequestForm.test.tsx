import dayjs from 'dayjs';
import { act, render, screen, userEvent, within } from '@test-utils';
import { Notifications, notifications } from '@mantine/notifications';
import { createTimeOffData } from './time-off-data';
import { TimeOffRequestForm } from './TimeOffRequestForm';

const data = createTimeOffData(dayjs('2026-11-04'));

afterEach(() => act(() => notifications.clean()));

function setup() {
  const user = userEvent.setup();
  render(
    <>
      <Notifications />
      <TimeOffRequestForm data={data} />
    </>
  );
  return user;
}

async function pick(user: ReturnType<typeof userEvent.setup>, first: string, last: string) {
  await user.click(screen.getByRole('button', { name: 'Period' }));
  const calendar = screen.getByRole('dialog');
  if (first.includes('December')) {
    await user.click(within(calendar).getByRole('button', { name: 'Next month' }));
  }
  await user.click(within(calendar).getByRole('button', { name: new RegExp(first) }));
  await user.click(within(calendar).getByRole('button', { name: new RegExp(last) }));
}

it('shows all required errors when submitted empty', async () => {
  const user = setup();
  await user.click(screen.getByRole('button', { name: 'Submit request' }));
  expect(screen.getByText('Choose a type of leave')).toBeVisible();
  expect(screen.getByText('Choose a start and end date')).toBeVisible();
  expect(screen.getByRole('combobox', { name: 'Type of leave' })).toHaveFocus();
});

it('gives teammates and request statuses in day accessible names and hover detail', async () => {
  const user = setup();
  await user.click(screen.getByRole('button', { name: 'Period' }));
  const calendar = screen.getByRole('dialog');
  const day = within(calendar).getByRole('button', { name: /Friday, November 6, 2026/ });
  expect(day).toHaveAccessibleName(/Amira Patel: vacation/);
  await user.hover(day);
  expect(within(calendar).getByText(/Amira Patel: vacation/)).toBeVisible();
  expect(
    within(calendar).getByRole('button', { name: /Thursday, November 12, 2026/ })
  ).toHaveAccessibleName(/approved vacation request/);
});

it('counts a valid range with a first-day half day and submits updated requests JSON', async () => {
  const user = setup();
  await user.click(screen.getByRole('combobox', { name: 'Type of leave' }));
  await user.click(screen.getByRole('option', { name: 'Vacation' }));
  await pick(user, 'Wednesday, November 4, 2026', 'Friday, November 6, 2026');
  await user.click(screen.getByRole('checkbox', { name: 'First day is a half day' }));
  expect(screen.getByText('2.5')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Submit request' }));
  expect(screen.getByText('Request submitted')).toBeVisible();
  const output = screen.getByText(/"request": \{/).textContent!;
  expect(JSON.parse(output).request).toMatchObject({
    first: '2026-11-04',
    last: '2026-11-06',
    workingDays: 2.5,
    halfDay: 'first',
  });
  expect(JSON.parse(output).requests).toHaveLength(4);
  expect(
    within(screen.getByRole('complementary', { name: 'Leave overview' })).getByText('11.5')
  ).toBeVisible();
});

it('shows the reason when a picked range overlaps an approved request', async () => {
  const user = setup();
  await user.click(screen.getByRole('combobox', { name: 'Type of leave' }));
  await user.click(screen.getByRole('option', { name: 'Vacation' }));
  await pick(user, 'Tuesday, November 10, 2026', 'Thursday, November 12, 2026');
  expect(
    within(screen.getByRole('dialog')).getByText(/overlaps your approved request/)
  ).toBeVisible();
  expect(screen.getByRole('dialog')).toBeVisible();
});

it('allows a rejected request to overlap and never charges unpaid leave against balance', async () => {
  const user = setup();
  await user.click(screen.getByRole('combobox', { name: 'Type of leave' }));
  await user.click(screen.getByRole('option', { name: 'Unpaid leave' }));
  await user.click(screen.getByRole('button', { name: 'Period' }));
  const calendar = screen.getByRole('dialog');
  await user.click(within(calendar).getByRole('button', { name: 'Next month' }));
  await user.click(within(calendar).getByRole('button', { name: /Friday, December 4, 2026/ }));
  await user.click(within(calendar).getByRole('button', { name: /Saturday, December 5, 2026/ }));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(screen.getAllByText('14', { selector: 'p' })).toHaveLength(2);
});

it('allows sick leave that started before today', async () => {
  const user = setup();
  await user.click(screen.getByRole('combobox', { name: 'Type of leave' }));
  await user.click(screen.getByRole('option', { name: 'Sick leave' }));
  await pick(user, 'Monday, November 2, 2026', 'Tuesday, November 3, 2026');
  await user.click(screen.getByRole('button', { name: 'Submit request' }));
  expect(screen.getByText('Request submitted')).toBeVisible();
});

it('shows a typed return-to-work input only for sick leave', async () => {
  const user = setup();
  await user.click(screen.getByRole('combobox', { name: 'Type of leave' }));
  await user.click(screen.getByRole('option', { name: 'Sick leave' }));
  expect(screen.getByText('Return-to-work date')).toBeVisible();
  await user.click(screen.getByRole('combobox', { name: 'Type of leave' }));
  await user.click(screen.getByRole('option', { name: 'Vacation' }));
  expect(screen.queryByText('Return-to-work date')).toBeNull();
});

it('accepts a single-day half-day request', async () => {
  const user = setup();
  await user.click(screen.getByRole('combobox', { name: 'Type of leave' }));
  await user.click(screen.getByRole('option', { name: 'Vacation' }));
  await pick(user, 'Wednesday, November 4, 2026', 'Wednesday, November 4, 2026');
  expect(screen.queryByRole('dialog')).toBeNull();
  await user.click(screen.getByRole('checkbox', { name: 'Last day is a half day' }));
  expect(screen.getByText('0.5')).toBeVisible();
});

it('shows pending status after a request is submitted over a rejected request', async () => {
  const user = setup();
  await user.click(screen.getByRole('combobox', { name: 'Type of leave' }));
  await user.click(screen.getByRole('option', { name: 'Unpaid leave' }));
  await pick(user, 'Friday, December 4, 2026', 'Saturday, December 5, 2026');
  await user.click(screen.getByRole('button', { name: 'Submit request' }));
  await user.click(screen.getByRole('button', { name: 'Period' }));
  expect(
    within(screen.getByRole('dialog')).getByRole('button', { name: /Friday, December 4, 2026/ })
  ).toHaveAttribute('data-request', 'pending');
});

it('does not submit a partial sick return-to-work date', async () => {
  const user = setup();
  await user.click(screen.getByRole('combobox', { name: 'Type of leave' }));
  await user.click(screen.getByRole('option', { name: 'Sick leave' }));
  await pick(user, 'Wednesday, November 4, 2026', 'Thursday, November 5, 2026');
  const returnDate = screen.getByRole('group', { name: 'Return-to-work date' });
  await user.type(within(returnDate).getByRole('spinbutton', { name: 'Day' }), '06');
  await user.click(screen.getByRole('button', { name: 'Submit request' }));
  expect(screen.getByText('Complete the return-to-work date or clear it')).toBeVisible();
  expect(screen.queryByText('Request submitted')).toBeNull();
});
