import dayjs from 'dayjs';
import { act, render, screen, userEvent, within } from '@test-utils';
import { Notifications, notifications } from '@mantine/notifications';
import { NightBooking } from './NightBooking';
import { createObservatory, getRun, type Observatory } from './observatory';

const data = createObservatory(dayjs('2026-11-04'));

const day = (date: string) =>
  screen.getByRole('button', {
    name: new RegExp(`^Night of ${dayjs(date).format('dddd, MMMM D, YYYY')}`),
  });

const selectProposal = async (user: ReturnType<typeof userEvent.setup>, code = 'AST-205') => {
  await user.click(screen.getByRole('radio', { name: new RegExp(code) }));
};

function firstFreeRun(observatory: Observatory, proposalIndex = 1) {
  const proposal = observatory.proposals[proposalIndex];
  const first = Object.keys(observatory.nights).find((date) =>
    getRun(
      observatory,
      proposal,
      observatory.requests,
      date,
      dayjs(date).add(1, 'day').format('YYYY-MM-DD')
    )
  )!;
  return [first, dayjs(first).add(1, 'day').format('YYYY-MM-DD')] as const;
}

function setup() {
  const user = userEvent.setup();
  render(
    <>
      <Notifications />
      <NightBooking data={data} />
    </>
  );
  return user;
}

afterEach(() => {
  act(() => notifications.clean());
});

it('announces moonlight, darkness and the next-morning dawn on every night', () => {
  setup();
  expect(day(data.today)).toHaveAccessibleName(
    /illuminated, .* hours of darkness, sunset .* astronomical dusk .* dawn next morning/
  );
  expect(day(data.today)).toHaveTextContent('h');
  expect(day(data.today).querySelector('svg[aria-hidden="true"]')).toBeInTheDocument();
});

it('shows maintenance reason on hover, focus and click, without selecting it', async () => {
  const user = setup();
  const maintenance = Object.values(data.nights).find(
    (night) => night.maintenance && night.date >= data.today
  )!;
  await user.hover(day(maintenance.date));
  expect(screen.getByText(new RegExp(maintenance.maintenance!))).toBeVisible();
  await user.unhover(day(maintenance.date));
  act(() => day(maintenance.date).focus());
  expect(screen.getByText(new RegExp(maintenance.maintenance!))).toBeVisible();
  await user.click(day(maintenance.date));
  expect(day(maintenance.date)).not.toHaveAttribute('data-selected', 'true');
});

it('preselects the first proposal and previews an inclusive run without a prerequisite error', async () => {
  const user = setup();
  const [first, last] = firstFreeRun(data, 0);
  expect(screen.getByRole('radio', { name: /AST-104/ })).toHaveAttribute('aria-checked', 'true');
  await user.click(day(first));
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  await user.hover(day(last));
  expect(day(last)).toHaveAttribute('data-in-range', 'true');
  expect(screen.getByText('Preview — select the last night to confirm')).toBeVisible();
  await user.click(day(last));
  expect(within(screen.getByText('Nights').parentElement!).getByText('2')).toBeVisible();
});

it('restarts from an otherwise free night when a proposed end crosses a blocked night', async () => {
  const user = setup();
  await selectProposal(user);
  const [first] = firstFreeRun(data);
  const blocked = Object.values(data.nights).find(
    (night) => night.date > first && night.maintenance
  )!.date;
  const newStart = dayjs(blocked).add(3, 'day').format('YYYY-MM-DD');
  await user.click(day(first));
  await user.click(day(newStart));
  expect(day(newStart)).toHaveAttribute('data-selected', 'true');
  expect(screen.getByRole('alert')).toHaveTextContent('crosses an unavailable night');
});

it('marks an earlier free night as an invalid end but lets it restart the run', async () => {
  const user = setup();
  await selectProposal(user);
  const [earlier, first] = firstFreeRun(data);
  await user.click(day(first));
  expect(day(earlier)).toHaveAttribute('data-invalid-end', 'true');
  expect(day(earlier)).toHaveAccessibleName(/cannot end this run; select to start a new run/);
  expect(day(earlier)).not.toHaveAttribute('aria-disabled');
  await user.click(day(earlier));
  expect(day(earlier)).toHaveAttribute('data-selected', 'true');
});

it('submits a request, marks its nights and updates the proposal quota', async () => {
  const user = setup();
  await selectProposal(user);
  const [first, last] = firstFreeRun(data);
  await user.click(day(first));
  await user.click(day(last));
  await user.click(screen.getByRole('button', { name: 'Request nights' }));
  const payload = JSON.parse(
    within(screen.getByLabelText('Request JSON')).getByText(/"request"/).textContent!
  );
  expect(payload.request).toMatchObject({
    proposal: 'AST-205',
    first,
    last,
    nights: 2,
    status: 'pending',
  });
  expect(payload.remainingQuota).toEqual({ proposal: 'AST-205', before: 6, after: 4 });
  expect(day(first)).toHaveAttribute('data-pending', 'true');
  expect(screen.getByText('Nights requested')).toBeVisible();
});

it('renders existing request statuses separately and keeps bright nights instrument-specific', async () => {
  const user = setup();
  const approved = day(data.requests[0].first);
  expect(approved).toHaveAttribute('data-approved', 'true');
  const bright = Object.values(data.nights).find(
    (night) =>
      night.date >= data.today &&
      night.bright &&
      !night.allocation &&
      !night.maintenance &&
      !night.request
  )!;
  await selectProposal(user, 'AST-104');
  expect(day(bright.date)).toHaveAttribute('data-bright-restricted', 'true');
  expect(day(bright.date)).toHaveAttribute('aria-disabled', 'true');
  await selectProposal(user);
  expect(day(bright.date)).not.toHaveAttribute('data-bright-restricted');
  expect(day(bright.date)).not.toHaveAttribute('aria-disabled');
  await user.click(screen.getByRole('button', { name: 'Next month' }));
  expect(day(data.requests[1].first)).toHaveAttribute('data-pending', 'true');
});
