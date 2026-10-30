import { render, screen, userEvent, within } from '@test-utils';
import { Notifications, notifications } from '@mantine/notifications';
import { generateNights } from './data';
import { RentalBooking } from './RentalBooking';

// Monday, 2 November 2026
const TODAY = '2026-11-02';

// Nights of 5–6 November and 10–11 November are booked, 9 November is a single free night
const BOOKINGS = [
  { checkIn: '2026-11-05', checkOut: '2026-11-07' },
  { checkIn: '2026-11-10', checkOut: '2026-11-12' },
];

function setup() {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  render(
    <>
      <Notifications />
      <RentalBooking nights={generateNights(TODAY, BOOKINGS)} />
    </>
  );
  return user;
}

const day = (label: string) =>
  screen.getByRole('button', { name: new RegExp(`^\\w+day, ${label} 2026`) });

const summaryValue = (label: string) =>
  within(screen.getByText(label).parentElement!).getAllByText(/.+/).at(-1)!;

async function pickStay(
  user: ReturnType<typeof userEvent.setup>,
  checkIn: string,
  checkOut: string
) {
  await user.click(day(checkIn));
  await user.click(day(checkOut));
}

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 10, 2, 12), advanceTimers: true });
});

afterEach(() => {
  notifications.clean();
  jest.useRealTimers();
});

describe('calendar', () => {
  it('reads the price of a free night with the day', () => {
    setup();
    expect(day('2 November')).toHaveAccessibleName('Monday, 2 November 2026, $120 per night');
  });

  it('shows the weekend price on Friday nights', () => {
    setup();
    expect(day('13 November')).toHaveAccessibleName(/\$160 per night$/);
  });

  it('shows the price inside the day cell', () => {
    setup();
    expect(within(day('13 November')).getByText('$160')).toBeInTheDocument();
  });

  it('marks booked nights as booked and unavailable', () => {
    setup();
    expect(day('5 November')).toHaveAccessibleName('Thursday, 5 November 2026, booked');
    expect(day('5 November')).toHaveAttribute('aria-disabled', 'true');
  });

  it('disables past days', () => {
    setup();
    expect(day('1 November')).toBeDisabled();
  });

  it('marks a free night that cannot start a stay as unavailable with the reason', () => {
    setup();
    expect(day('9 November')).toHaveAccessibleName(
      /unavailable for check-in: Stays are at least 2 nights$/
    );
  });

  it('shows the rules under the calendar before dates are picked', () => {
    setup();
    expect(
      screen.getByText('Stays are 2 to 21 nights, at least 3 when they include a Saturday')
    ).toBeInTheDocument();
  });
});

describe('picking a stay', () => {
  it('shows the dates, nights and total price of the stay', async () => {
    const user = setup();
    await pickStay(user, '2 November', '4 November');

    expect(summaryValue('Check-in')).toHaveTextContent('Mon, 2 Nov 2026');
    expect(summaryValue('Check-out')).toHaveTextContent('Wed, 4 Nov 2026');
    expect(summaryValue('Nights')).toHaveTextContent('2');
    expect(screen.getByLabelText('Total price')).toHaveTextContent('$240');
  });

  it('accepts a check-out on the first night of another booking', async () => {
    const user = setup();
    await pickStay(user, '2 November', '5 November');

    expect(summaryValue('Check-out')).toHaveTextContent('Thu, 5 Nov 2026');
    expect(screen.getByLabelText('Total price')).toHaveTextContent('$360');
  });

  it('reads the length and total of each possible check-out', async () => {
    const user = setup();
    await user.click(day('2 November'));

    expect(day('4 November')).toHaveAccessibleName(
      'Wednesday, 4 November 2026, $120 per night, check-out for 2 nights, $240 in total'
    );
  });

  it('previews the stay when hovering a check-out day', async () => {
    const user = setup();
    await user.click(day('2 November'));
    await user.hover(day('4 November'));

    expect(screen.getByText('2 nights · $240')).toBeInTheDocument();
  });

  it('marks days after a booked night as unavailable for check-out', async () => {
    const user = setup();
    await user.click(day('2 November'));

    expect(day('8 November')).toHaveAttribute('aria-disabled', 'true');
    expect(day('8 November')).toHaveAccessibleName(
      /unavailable for check-out: Stays cannot include booked nights$/
    );
  });

  it('shows the reason when hovering a day that cannot be the check-out', async () => {
    const user = setup();
    await user.click(day('2 November'));
    await user.hover(day('3 November'));

    expect(screen.getByText('Stays are at least 2 nights')).toBeInTheDocument();
  });

  it('starts over when the check-in day is clicked again', async () => {
    const user = setup();
    await user.click(day('2 November'));
    await user.click(day('2 November'));

    expect(summaryValue('Check-in')).toHaveTextContent('–');
  });
});

describe('stay rules', () => {
  it('rejects a stay that includes a booked night', async () => {
    const user = setup();
    await pickStay(user, '2 November', '8 November');

    expect(screen.getByRole('alert')).toHaveTextContent('Stays cannot include booked nights');
    expect(summaryValue('Check-out')).toHaveTextContent('–');
  });

  it('rejects a one-night stay', async () => {
    const user = setup();
    await pickStay(user, '2 November', '3 November');

    expect(screen.getByRole('alert')).toHaveTextContent('Stays are at least 2 nights');
  });

  it('rejects a two-night stay that includes a Saturday', async () => {
    const user = setup();
    await pickStay(user, '7 November', '9 November');

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Stays including a Saturday are at least 3 nights'
    );
  });

  it('accepts a three-night stay that includes a Saturday', async () => {
    const user = setup();
    await pickStay(user, '7 November', '10 November');

    expect(summaryValue('Nights')).toHaveTextContent('3');
  });

  it('rejects a stay longer than 21 nights', async () => {
    const user = setup();
    await user.click(day('12 November'));
    await user.click(screen.getByRole('button', { name: 'Next month' }));
    await user.click(day('4 December'));

    expect(screen.getByRole('alert')).toHaveTextContent('Stays are at most 21 nights');
  });

  it('accepts a stay of 21 nights', async () => {
    const user = setup();
    await user.click(day('12 November'));
    await user.click(screen.getByRole('button', { name: 'Next month' }));
    await user.click(day('3 December'));

    expect(summaryValue('Nights')).toHaveTextContent('21');
  });

  it('does not start a stay on a booked night', async () => {
    const user = setup();
    await user.click(day('5 November'));

    expect(screen.getByRole('alert')).toHaveTextContent('This night is already booked');
    expect(summaryValue('Check-in')).toHaveTextContent('–');
  });
});

describe('actions', () => {
  it('clears the dates', async () => {
    const user = setup();
    await pickStay(user, '2 November', '4 November');
    await user.click(screen.getByRole('button', { name: 'Clear dates' }));

    expect(summaryValue('Check-in')).toHaveTextContent('–');
    expect(screen.getByLabelText('Total price')).toHaveTextContent('–');
  });

  it('shows a notification when the stay is reserved', async () => {
    const user = setup();
    await pickStay(user, '2 November', '4 November');
    await user.click(screen.getByRole('button', { name: 'Reserve' }));

    expect(await screen.findByText('Stay reserved')).toBeInTheDocument();
    expect(screen.getByText('2 Nov – 4 Nov 2026 · 2 nights')).toBeInTheDocument();
  });

  it('displays the reserved stay as JSON', async () => {
    const user = setup();
    await pickStay(user, '2 November', '4 November');
    await user.click(screen.getByRole('button', { name: 'Reserve' }));

    expect(JSON.parse(screen.getByLabelText('Reserved stay').textContent!)).toEqual({
      checkIn: '2026-11-02',
      checkOut: '2026-11-04',
      nights: [
        { date: '2026-11-02', price: 120 },
        { date: '2026-11-03', price: 120 },
      ],
      total: 240,
    });
  });

  it('asks for dates when Reserve is clicked without a stay', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: 'Reserve' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Select check-in and check-out dates');
    expect(screen.queryByLabelText('Reserved stay')).not.toBeInTheDocument();
  });
});
