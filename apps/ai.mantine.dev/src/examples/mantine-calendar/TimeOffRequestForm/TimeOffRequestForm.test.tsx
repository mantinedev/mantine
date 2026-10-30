import { act, render, screen, userEvent, within } from '@test-utils';
import { Notifications, notifications } from '@mantine/notifications';
import { TimeOffRequestForm } from './TimeOffRequestForm';

type User = ReturnType<typeof userEvent.setup>;

function renderForm() {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  render(
    <>
      <Notifications />
      <TimeOffRequestForm />
    </>
  );
  return { user };
}

async function chooseType(user: User, label: 'Vacation' | 'Unpaid leave' | 'Sick leave') {
  await user.click(screen.getByRole('radio', { name: label }));
}

function getDay(date: string) {
  return within(screen.getByRole('dialog', { name: 'Pick the period' })).getByRole('button', {
    name: new RegExp(`^${date}(:|$)`),
  });
}

async function openPeriod(user: User) {
  await user.click(screen.getByRole('button', { name: /^Period/ }));
}

async function pickPeriod(user: User, first: string, last: string, nextMonths = 0) {
  await openPeriod(user);
  for (let index = 0; index < nextMonths; index += 1) {
    await user.click(screen.getByRole('button', { name: 'Next month' }));
  }
  await user.click(getDay(first));
  await user.click(getDay(last));
}

async function submit(user: User) {
  await user.click(screen.getByRole('button', { name: 'Submit request' }));
}

function getSummaryValue(label: string) {
  return screen.getByText(label).nextElementSibling?.textContent;
}

function getSubmittedJson() {
  return JSON.parse(screen.getByText(/"request"/).textContent ?? '');
}

describe('TimeOffRequestForm', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date(2026, 9, 29, 12), advanceTimers: true });
  });

  afterEach(() => {
    notifications.clean();
    jest.useRealTimers();
  });

  it('renders the fields without a page title', () => {
    renderForm();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.getByRole('radiogroup', { name: /Type of leave/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Period/ })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Half day on the first day' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Half day on the last day' })).toBeInTheDocument();
  });

  it('shows required errors and focuses the type when submitted empty', async () => {
    const { user } = renderForm();
    await submit(user);
    expect(screen.getByText('Choose the type of leave')).toBeInTheDocument();
    expect(
      screen.getByText('Pick the first and the last day', { selector: 'p' })
    ).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Vacation' })).toHaveFocus();
  });

  it('shows two months in the dropdown', async () => {
    const { user } = renderForm();
    await openPeriod(user);
    expect(screen.getByText('October 2026')).toBeInTheDocument();
    expect(screen.getByText('November 2026')).toBeInTheDocument();
  });

  it('counts working days without weekends and public holidays', async () => {
    const { user } = renderForm();
    await chooseType(user, 'Vacation');
    await pickPeriod(user, '7 November 2026', '15 November 2026');
    expect(screen.getByRole('button', { name: /^Period/ })).toHaveTextContent('7–15 November 2026');
    expect(getSummaryValue('Working days')).toBe('4');
    expect(getSummaryValue('Vacation balance after')).toBe('10 days');
  });

  it('names public holidays and weekends in the day labels', async () => {
    const { user } = renderForm();
    await openPeriod(user);
    expect(getDay('11 November 2026')).toHaveAccessibleName(
      expect.stringContaining('Public holiday: Veterans Day')
    );
    expect(getDay('7 November 2026')).toHaveAccessibleName(expect.stringContaining('Weekend'));
  });

  it('subtracts half a day for a half first day', async () => {
    const { user } = renderForm();
    await chooseType(user, 'Vacation');
    await pickPeriod(user, '9 November 2026', '13 November 2026');
    await user.click(screen.getByRole('checkbox', { name: 'Half day on the first day' }));
    expect(getSummaryValue('Working days')).toBe('3.5');
    expect(getSummaryValue('Vacation balance after')).toBe('10.5 days');
  });

  it('offers a single half-day option for a one-day period', async () => {
    const { user } = renderForm();
    await pickPeriod(user, '9 November 2026', '9 November 2026');
    expect(screen.getByRole('checkbox', { name: 'Half day' })).toBeInTheDocument();
    expect(
      screen.queryByRole('checkbox', { name: 'Half day on the last day' })
    ).not.toBeInTheDocument();
  });

  it('lists teammates who are away under the calendar on hover', async () => {
    const { user } = renderForm();
    await openPeriod(user);
    await user.hover(getDay('3 November 2026'));
    expect(
      screen.getByText('3 November 2026: Away: Amara Okafor (vacation), Ben Hartley (conference)')
    ).toBeInTheDocument();
  });

  it('lists teammates who are away when a day is focused', async () => {
    const { user } = renderForm();
    await openPeriod(user);
    act(() => getDay('30 October 2026').focus());
    expect(screen.getByText('30 October 2026: Away: Chen Wei (sick leave)')).toBeInTheDocument();
  });

  it('reads the same text about absences to screen readers', async () => {
    const { user } = renderForm();
    await openPeriod(user);
    expect(getDay('3 November 2026')).toHaveAccessibleName(
      '3 November 2026: Away: Amara Okafor (vacation), Ben Hartley (conference)'
    );
  });

  it('shows existing requests with their status in the dropdown', async () => {
    const { user } = renderForm();
    await openPeriod(user);
    expect(getDay('16 November 2026')).toHaveAccessibleName(
      expect.stringContaining('Your vacation request, approved')
    );
    expect(getDay('12 November 2026')).toHaveAccessibleName(
      expect.stringContaining('Your vacation request, rejected')
    );
    await user.click(screen.getByRole('button', { name: 'Next month' }));
    expect(getDay('7 December 2026')).toHaveAccessibleName(
      expect.stringContaining('Your vacation request, pending')
    );
  });

  it('rejects a period that overlaps an approved request', async () => {
    const { user } = renderForm();
    await chooseType(user, 'Unpaid leave');
    await pickPeriod(user, '18 November 2026', '19 November 2026');
    await submit(user);
    expect(
      screen.getByText('Overlaps your approved vacation request (16–20 November 2026)')
    ).toBeInTheDocument();
  });

  it('rejects a period that overlaps a pending request', async () => {
    const { user } = renderForm();
    await chooseType(user, 'Sick leave');
    await pickPeriod(user, '4 December 2026', '7 December 2026', 1);
    await submit(user);
    expect(
      screen.getByText('Overlaps your pending vacation request (7–8 December 2026)')
    ).toBeInTheDocument();
  });

  it('allows a period that overlaps a rejected request', async () => {
    const { user } = renderForm();
    await chooseType(user, 'Vacation');
    await pickPeriod(user, '12 November 2026', '13 November 2026');
    await submit(user);
    expect(await screen.findByText('Request submitted')).toBeInTheDocument();
  });

  it('disables past days for a vacation', async () => {
    const { user } = renderForm();
    await chooseType(user, 'Vacation');
    await openPeriod(user);
    expect(getDay('28 October 2026')).toBeDisabled();
    expect(getDay('29 October 2026')).toBeEnabled();
  });

  it('rejects a vacation that starts in the past', async () => {
    const { user } = renderForm();
    await chooseType(user, 'Sick leave');
    await pickPeriod(user, '26 October 2026', '27 October 2026');
    await chooseType(user, 'Vacation');
    await submit(user);
    expect(screen.getByText('A vacation cannot start in the past')).toBeInTheDocument();
  });

  it('accepts sick leave that started in the past', async () => {
    const { user } = renderForm();
    await chooseType(user, 'Sick leave');
    await pickPeriod(user, '26 October 2026', '27 October 2026');
    await submit(user);
    expect(await screen.findByText('Request submitted')).toBeInTheDocument();
  });

  it('rejects a vacation that touches the quarter close', async () => {
    const { user } = renderForm();
    await chooseType(user, 'Vacation');
    await pickPeriod(user, '21 December 2026', '29 December 2026', 1);
    await submit(user);
    expect(
      screen.getByText('A vacation cannot include Quarter close days (25–29 December 2026)')
    ).toBeInTheDocument();
  });

  it('accepts unpaid leave during the quarter close', async () => {
    const { user } = renderForm();
    await chooseType(user, 'Unpaid leave');
    await pickPeriod(user, '21 December 2026', '29 December 2026', 1);
    await submit(user);
    expect(await screen.findByText('Request submitted')).toBeInTheDocument();
  });

  it('rejects a vacation longer than the remaining balance', async () => {
    const { user } = renderForm();
    await chooseType(user, 'Vacation');
    await pickPeriod(user, '4 January 2027', '25 January 2027', 2);
    expect(getSummaryValue('Working days')).toBe('15');
    expect(getSummaryValue('Vacation balance after')).toBe('-1 day');
    await submit(user);
    expect(
      screen.getByText('This vacation takes 15 working days, you have 14 left')
    ).toBeInTheDocument();
  });

  it('ignores the balance for unpaid leave', async () => {
    const { user } = renderForm();
    await chooseType(user, 'Unpaid leave');
    await pickPeriod(user, '4 January 2027', '25 January 2027', 2);
    expect(getSummaryValue('Vacation balance, not used by this leave')).toBe('14 days');
    await submit(user);
    expect(await screen.findByText('Request submitted')).toBeInTheDocument();
  });

  it('rejects a period without working days', async () => {
    const { user } = renderForm();
    await chooseType(user, 'Unpaid leave');
    await pickPeriod(user, '7 November 2026', '8 November 2026');
    await submit(user);
    expect(screen.getByText('The period has no working days')).toBeInTheDocument();
  });

  it('shows the return-to-work date only for sick leave', async () => {
    const { user } = renderForm();
    await chooseType(user, 'Vacation');
    expect(screen.queryByText('Return to work')).not.toBeInTheDocument();
    await chooseType(user, 'Sick leave');
    expect(screen.getByText('Return to work')).toBeInTheDocument();
  });

  it('rejects a return-to-work date within the leave', async () => {
    const { user } = renderForm();
    await chooseType(user, 'Sick leave');
    await pickPeriod(user, '2 November 2026', '4 November 2026');
    await user.type(screen.getByRole('spinbutton', { name: 'Return to work, day' }), '04112026');
    await submit(user);
    expect(
      screen.getByText('Return to work must be after the last day of leave')
    ).toBeInTheDocument();
  });

  it('submits a typed return-to-work date with sick leave', async () => {
    const { user } = renderForm();
    await chooseType(user, 'Sick leave');
    await pickPeriod(user, '2 November 2026', '4 November 2026');
    await user.type(screen.getByRole('spinbutton', { name: 'Return to work, day' }), '05112026');
    await submit(user);
    expect(getSubmittedJson().request).toMatchObject({
      type: 'sick',
      start: '2026-11-02',
      end: '2026-11-04',
      returnToWork: '2026-11-05',
    });
  });

  it('shows a notification after submit', async () => {
    const { user } = renderForm();
    await chooseType(user, 'Vacation');
    await pickPeriod(user, '9 November 2026', '13 November 2026');
    await submit(user);
    expect(await screen.findByText('Request submitted')).toBeInTheDocument();
    expect(screen.getByText('Vacation · 4 working days')).toBeInTheDocument();
  });

  it('shows the request and the updated list of requests as JSON', async () => {
    const { user } = renderForm();
    await chooseType(user, 'Vacation');
    await pickPeriod(user, '9 November 2026', '13 November 2026');
    await user.click(screen.getByRole('checkbox', { name: 'Half day on the last day' }));
    await submit(user);

    const { request, requests } = getSubmittedJson();
    expect(request).toEqual({
      id: 'request-4',
      type: 'vacation',
      start: '2026-11-09',
      end: '2026-11-13',
      halfDayStart: false,
      halfDayEnd: true,
      returnToWork: null,
      workingDays: 3.5,
      status: 'pending',
    });
    expect(requests.map((item: { status: string }) => item.status)).toEqual([
      'approved',
      'pending',
      'rejected',
      'pending',
    ]);
  });

  it('deducts a submitted vacation from the balance', async () => {
    const { user } = renderForm();
    await chooseType(user, 'Vacation');
    await pickPeriod(user, '9 November 2026', '13 November 2026');
    await submit(user);
    expect(getSummaryValue('Vacation balance after')).toBe('10 days');
  });

  it('blocks a new period that overlaps a just submitted request', async () => {
    const { user } = renderForm();
    await chooseType(user, 'Vacation');
    await pickPeriod(user, '9 November 2026', '10 November 2026');
    await submit(user);
    await chooseType(user, 'Unpaid leave');
    await pickPeriod(user, '10 November 2026', '10 November 2026');
    await submit(user);
    expect(
      screen.getByText('Overlaps your pending vacation request (9–10 November 2026)')
    ).toBeInTheDocument();
  });
});
