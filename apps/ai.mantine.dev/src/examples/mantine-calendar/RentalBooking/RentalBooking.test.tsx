import dayjs from 'dayjs';
import { act, render, screen, userEvent } from '@test-utils';
import { Notifications, notifications } from '@mantine/notifications';
import { RentalBooking } from './RentalBooking';

const day = (date: string) =>
  screen.getByRole('button', { name: new RegExp(dayjs(date).format('dddd, MMMM D, YYYY')) });

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 10, 4, 12), advanceTimers: true });
});

afterEach(() => {
  act(() => notifications.clean());
  jest.useRealTimers();
});

function setup() {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  render(
    <>
      <Notifications />
      <RentalBooking />
    </>
  );
  return user;
}

it('shows nightly prices in both the cell and its accessible name', () => {
  setup();
  expect(day('2026-11-04')).toHaveAccessibleName(/\$130 per night/);
  expect(day('2026-11-04')).toHaveTextContent('$130');
});

it('shows a booked night as unavailable before check-in is chosen', () => {
  setup();
  expect(day('2026-11-09')).toBeDisabled();
  expect(day('2026-11-09')).toHaveAccessibleName(/booked or unavailable/);
  expect(day('2026-11-09')).toHaveTextContent('Booked');
  expect(day('2026-11-09')).toHaveAttribute('data-booked-right');
  expect(day('2026-11-10')).toHaveAttribute('data-booked-left');
  expect(screen.getByText('Not a valid check-out')).toBeVisible();
});

it('announces the nightly price of an available check-out day', async () => {
  const user = setup();
  await user.click(day('2026-11-04'));
  expect(day('2026-11-06')).toHaveAccessibleName(/\$165 per night, available for check-out/);
});

it('previews a valid range on hover and clears the preview on leaving the calendar', async () => {
  const user = setup();
  await user.click(day('2026-11-04'));
  await user.hover(day('2026-11-06'));
  expect(screen.getByText('Preview — select the check-out date to confirm')).toBeVisible();
  expect(screen.getByText('Not a valid check-out')).toBeVisible();
  expect(day('2026-11-05')).toHaveAttribute('data-in-range');
  expect(day('2026-11-06')).toHaveAttribute('data-last-in-range');
  expect(day('2026-11-05')).toHaveAttribute('data-unavailable-checkout');
  expect(screen.getByText('2', { selector: '.mantine-Text-root' })).toBeVisible();
  await user.unhover(day('2026-11-06'));
  expect(day('2026-11-05')).not.toHaveAttribute('data-in-range');
  expect(
    screen.queryByText('Preview — select the check-out date to confirm')
  ).not.toBeInTheDocument();
});

it('allows check-out on the first booked night after a free stay', async () => {
  const user = setup();
  await user.click(day('2026-11-06'));
  expect(day('2026-11-09')).toBeEnabled();
  expect(day('2026-11-09')).toHaveAccessibleName(/booked night, available for check-out/);
  await user.click(day('2026-11-09'));
  expect(screen.getByText('3', { selector: '.mantine-Text-root' })).toBeVisible();
  expect(day('2026-11-09')).toBeEnabled();
  expect(day('2026-11-09')).toHaveAccessibleName(/selected check-out, booked night/);
  expect(day('2026-11-09')).not.toHaveAttribute('data-booked-right');
});

it('does not join a booked night to hidden dates in the next month', async () => {
  const user = setup();
  await user.click(
    screen
      .getByRole('region', { name: 'Availability calendar' })
      .querySelector<HTMLButtonElement>('button[data-direction="next"]')!
  );
  await user.click(day('2026-12-22'));
  expect(day('2026-12-31')).toBeEnabled();
  expect(day('2026-12-31')).not.toHaveAttribute('data-booked-right');
  expect(day('2026-12-31')).not.toHaveAttribute('data-selected');
  expect(day('2026-12-31')).not.toHaveAttribute('data-in-range');
});

it('keeps the secondary action before the primary action', () => {
  setup();
  const actions = screen.getByRole('button', { name: 'Reserve' }).parentElement!;
  expect(
    Array.from(actions.querySelectorAll('button')).map((button) => button.textContent)
  ).toEqual(['Clear dates', 'Reserve']);
});

it('rejects a two-night stay that includes Saturday with a nearby reason', async () => {
  const user = setup();
  await user.click(day('2026-11-06'));
  await user.click(day('2026-11-08'));
  expect(screen.getByRole('alert')).toHaveTextContent(
    'Stays including a Saturday are at least 3 nights'
  );
  expect(screen.queryByLabelText('Reservation JSON')).not.toBeInTheDocument();
});

it('does not accept a checkout that crosses a booking', async () => {
  const user = setup();
  await user.click(day('2026-11-06'));
  await user.click(day('2026-11-11'));
  expect(screen.getByRole('alert')).toHaveTextContent('This stay crosses a booked night');
});

it('submits a valid stay with its calculated total and notification', async () => {
  const user = setup();
  await user.click(day('2026-11-04'));
  await user.click(day('2026-11-06'));
  await user.click(screen.getByRole('button', { name: 'Reserve' }));
  expect(
    JSON.parse(screen.getByLabelText('Reservation JSON').querySelector('pre')!.textContent!)
  ).toEqual({
    checkIn: '2026-11-04',
    checkOut: '2026-11-06',
    nights: 2,
    total: 260,
  });
  expect(screen.getByText('Reservation requested')).toBeVisible();
});

it('clears a selected stay and its summary', async () => {
  const user = setup();
  await user.click(day('2026-11-04'));
  await user.click(day('2026-11-06'));
  await user.click(screen.getByRole('button', { name: 'Clear dates' }));
  expect(screen.getAllByText('Choose a date')).toHaveLength(2);
});

it('prompts for dates when Reserve is pressed before selecting a stay', async () => {
  const user = setup();
  await user.click(screen.getByRole('button', { name: 'Reserve' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Choose check-in and check-out dates');
});
