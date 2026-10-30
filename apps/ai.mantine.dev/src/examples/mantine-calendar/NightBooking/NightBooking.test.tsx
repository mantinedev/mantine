import dayjs from 'dayjs';
import { render, screen, userEvent, within } from '@test-utils';
import { Notifications, notifications } from '@mantine/notifications';
import { NightBooking } from './NightBooking';
import {
  CURRENT_USER,
  getMoon,
  getSky,
  isBrightNight,
  ObservatoryData,
  PROPOSALS,
  sumDarkness,
} from './observatory-data';

// November 2026: no bright nights before the 20th, full moon on the 24th
const DATA: ObservatoryData = {
  today: '2026-11-02',
  semesterStart: '2026-11-01',
  semesterEnd: '2027-04-30',
  currentUser: CURRENT_USER,
  proposals: PROPOSALS,
  allocations: [{ proposal: 'EXO-031', first: '2026-11-08', last: '2026-11-09' }],
  maintenance: [{ first: '2026-11-05', last: '2026-11-06', reason: 'Mirror recoating' }],
  requests: [
    {
      id: 'REQ-001',
      proposal: 'GAL-112',
      first: '2026-11-12',
      last: '2026-11-13',
      nights: 2,
      darknessHours: sumDarkness('2026-11-12', '2026-11-13'),
      status: 'approved',
    },
    {
      id: 'REQ-002',
      proposal: 'SNE-207',
      first: '2026-12-03',
      last: '2026-12-04',
      nights: 2,
      darknessHours: sumDarkness('2026-12-03', '2026-12-04'),
      status: 'pending',
    },
  ],
};

const BRIGHT_NIGHT = '2026-11-24';

function renderBooking() {
  return render(
    <>
      <Notifications />
      <NightBooking data={DATA} />
    </>
  );
}

const night = (date: string) =>
  screen.getByRole('button', {
    name: new RegExp(`^Night of ${dayjs(date).format('dddd, D MMMM YYYY')}`),
  });

const proposal = (code: string) => screen.getByRole('radio', { name: new RegExp(code) });

const summaryValue = (label: string) => screen.getByText(label).nextElementSibling;

async function pickRun(
  user: ReturnType<typeof userEvent.setup>,
  code: string,
  first: string,
  last: string
) {
  await user.click(proposal(code));
  await user.click(night(first));
  await user.click(night(last));
}

afterEach(() => {
  notifications.clean();
});

describe('calendar', () => {
  it('reads the moon phase and the hours of darkness of a night', () => {
    renderBooking();
    const moon = getMoon('2026-11-03');
    expect(night('2026-11-03')).toHaveAccessibleName(
      expect.stringContaining(
        `${moon.name}, ${Math.round(moon.illumination * 100)}% illuminated, ${getSky('2026-11-03').darknessHours} hours of darkness`
      )
    );
  });

  it('shows the hours of darkness in the night cell', () => {
    renderBooking();
    expect(
      within(night('2026-11-03')).getByText(`${getSky('2026-11-03').darknessHours.toFixed(1)} h`)
    ).toBeInTheDocument();
  });

  it('marks an allocated night as taken by its proposal', () => {
    renderBooking();
    expect(night('2026-11-08')).toHaveAttribute('aria-disabled', 'true');
    expect(night('2026-11-08')).toHaveAccessibleName(expect.stringContaining('taken by EXO-031'));
  });

  it('shows the maintenance reason under the calendar when a maintenance night is hovered', async () => {
    const user = userEvent.setup();
    renderBooking();
    await user.hover(night('2026-11-05'));
    expect(
      screen.getByText('5–6 November 2026: Maintenance: Mirror recoating')
    ).toBeInTheDocument();
  });

  it('shows the maintenance reason under the calendar when a maintenance night is clicked', async () => {
    const user = userEvent.setup();
    renderBooking();
    await user.click(night('2026-11-06'));
    expect(
      screen.getByText('5–6 November 2026: Maintenance: Mirror recoating')
    ).toBeInTheDocument();
  });

  it('reads the maintenance reason of a night', () => {
    renderBooking();
    expect(night('2026-11-05')).toHaveAccessibleName(
      expect.stringContaining('unavailable, maintenance: Mirror recoating')
    );
  });

  it('cannot go before the first month of the semester', () => {
    renderBooking();
    expect(screen.getByRole('button', { name: 'Previous month' })).toBeDisabled();
  });

  it('cannot go past the last month of the semester', async () => {
    const user = userEvent.setup();
    renderBooking();
    for (let step = 0; step < 5; step += 1) {
      await user.click(screen.getByRole('button', { name: 'Next month' }));
    }
    expect(screen.getByText('April 2027')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled();
  });

  it('disables past nights', () => {
    renderBooking();
    expect(night('2026-11-01')).toBeDisabled();
  });
});

describe('bright nights', () => {
  it('uses a bright night in the fixture', () => {
    expect(isBrightNight(BRIGHT_NIGHT)).toBe(true);
  });

  it('makes bright nights unavailable for an imaging proposal', async () => {
    const user = userEvent.setup();
    renderBooking();
    await user.click(proposal('GAL-112'));
    expect(night(BRIGHT_NIGHT)).toHaveAccessibleName(
      expect.stringContaining('unavailable, bright night, spectrograph only')
    );
  });

  it('keeps bright nights available for a spectrograph proposal', async () => {
    const user = userEvent.setup();
    renderBooking();
    await user.click(proposal('SNE-207'));
    expect(night(BRIGHT_NIGHT)).not.toHaveAttribute('aria-disabled');
  });
});

describe('picking a run', () => {
  it('asks for a proposal when a night is clicked without one', async () => {
    const user = userEvent.setup();
    renderBooking();
    await user.click(night('2026-11-03'));
    expect(screen.getByText('Pick a proposal before choosing nights')).toBeInTheDocument();
  });

  it('disables nights after a maintenance block while the first night is picked', async () => {
    const user = userEvent.setup();
    renderBooking();
    await user.click(proposal('GAL-112'));
    await user.click(night('2026-11-03'));
    expect(night('2026-11-04')).toBeEnabled();
    expect(night('2026-11-07')).toBeDisabled();
  });

  it('disables nights before the first night while the first night is picked', async () => {
    const user = userEvent.setup();
    renderBooking();
    await user.click(proposal('GAL-112'));
    await user.click(night('2026-11-04'));
    expect(night('2026-11-03')).toBeDisabled();
  });

  it('does not end a run of an imaging proposal on a bright night', async () => {
    const user = userEvent.setup();
    renderBooking();
    await user.click(proposal('GAL-112'));
    await user.click(night('2026-11-19'));
    await user.click(night('2026-11-22'));
    expect(summaryValue('Nights')).toHaveTextContent('–');
  });

  it('disables nights beyond the remaining quota', async () => {
    const user = userEvent.setup();
    renderBooking();
    // GAL-112: 8 nights, 2 already approved
    await user.click(proposal('GAL-112'));
    await user.click(night('2026-11-14'));
    expect(night('2026-11-19')).toBeEnabled();
    expect(night('2026-11-20')).toBeDisabled();
  });

  it('allows a one-night run by clicking the first night again', async () => {
    const user = userEvent.setup();
    renderBooking();
    await pickRun(user, 'GAL-112', '2026-11-14', '2026-11-14');
    expect(summaryValue('Nights')).toHaveTextContent('1');
  });

  it('shows the run, its nights and its hours of darkness', async () => {
    const user = userEvent.setup();
    renderBooking();
    await pickRun(user, 'GAL-112', '2026-11-14', '2026-11-16');
    expect(screen.getByText('14–16 November 2026')).toBeInTheDocument();
    expect(screen.getByText('Ends on the morning of 17 November')).toBeInTheDocument();
    expect(summaryValue('Nights')).toHaveTextContent('3');
    expect(summaryValue('Hours of darkness')).toHaveTextContent(
      `${sumDarkness('2026-11-14', '2026-11-16')} h`
    );
  });

  it('shows the remaining quota before and after the run', async () => {
    const user = userEvent.setup();
    renderBooking();
    await pickRun(user, 'GAL-112', '2026-11-14', '2026-11-16');
    expect(summaryValue('Remaining quota before')).toHaveTextContent('6 nights');
    expect(summaryValue('Remaining quota after')).toHaveTextContent('3 nights');
  });

  it('reads the first and last night of the run', async () => {
    const user = userEvent.setup();
    renderBooking();
    await pickRun(user, 'GAL-112', '2026-11-14', '2026-11-16');
    expect(night('2026-11-14')).toHaveAccessibleName(
      expect.stringContaining('first night of the run')
    );
    expect(night('2026-11-16')).toHaveAccessibleName(
      expect.stringContaining('last night of the run')
    );
  });

  it('clears the run when another proposal is picked', async () => {
    const user = userEvent.setup();
    renderBooking();
    await pickRun(user, 'GAL-112', '2026-11-14', '2026-11-16');
    await user.click(proposal('SNE-207'));
    expect(screen.getByText('Pick the first night on the calendar')).toBeInTheDocument();
  });
});

describe('requests', () => {
  it('lists the earlier requests of the semester with their status', () => {
    renderBooking();
    const list = screen.getByRole('list');
    const items = within(list).getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('GAL-112');
    expect(items[0]).toHaveTextContent('Approved');
    expect(items[1]).toHaveTextContent('SNE-207');
    expect(items[1]).toHaveTextContent('Pending');
  });

  it('marks nights of an earlier request on the calendar', () => {
    renderBooking();
    expect(night('2026-11-12')).toHaveAccessibleName(
      expect.stringContaining('your approved request for GAL-112')
    );
  });

  it('shows an error when nights are requested without a proposal', async () => {
    const user = userEvent.setup();
    renderBooking();
    await user.click(screen.getByRole('button', { name: 'Request nights' }));
    expect(screen.getByText('Pick a proposal before choosing nights')).toBeInTheDocument();
  });

  it('shows an error when nights are requested without a run', async () => {
    const user = userEvent.setup();
    renderBooking();
    await user.click(proposal('SNE-207'));
    await user.click(screen.getByRole('button', { name: 'Request nights' }));
    expect(screen.getByText('Pick the first night of the run on the calendar')).toBeInTheDocument();
  });

  it('shows an error when nights are requested before the last night is picked', async () => {
    const user = userEvent.setup();
    renderBooking();
    await user.click(proposal('SNE-207'));
    await user.click(night('2026-11-14'));
    await user.click(screen.getByRole('button', { name: 'Request nights' }));
    expect(screen.getByText('Pick the last night of the run on the calendar')).toBeInTheDocument();
  });

  it('shows a notification when nights are requested', async () => {
    const user = userEvent.setup();
    renderBooking();
    await pickRun(user, 'SNE-207', '2026-11-14', '2026-11-16');
    await user.click(screen.getByRole('button', { name: 'Request nights' }));
    expect(await screen.findByText('Nights requested')).toBeInTheDocument();
  });

  it('displays the request and the remaining quota as JSON', async () => {
    const user = userEvent.setup();
    renderBooking();
    await pickRun(user, 'SNE-207', '2026-11-14', '2026-11-16');
    await user.click(screen.getByRole('button', { name: 'Request nights' }));
    const json = JSON.parse(screen.getByText(/"remainingQuota"/).textContent!);
    expect(json).toEqual({
      request: {
        id: 'REQ-003',
        proposal: 'SNE-207',
        first: '2026-11-14',
        last: '2026-11-16',
        nights: 3,
        darknessHours: sumDarkness('2026-11-14', '2026-11-16'),
        status: 'pending',
      },
      remainingQuota: { proposal: 'SNE-207', before: 8, after: 5 },
    });
  });

  it('adds the new request to the list as pending', async () => {
    const user = userEvent.setup();
    renderBooking();
    await pickRun(user, 'SNE-207', '2026-11-14', '2026-11-16');
    await user.click(screen.getByRole('button', { name: 'Request nights' }));
    const item = within(screen.getByRole('list'))
      .getByText('14–16 November 2026 · 3 nights')
      .closest('li')!;
    expect(item).toHaveTextContent('Pending');
  });

  it('shows the requested nights on the calendar', async () => {
    const user = userEvent.setup();
    renderBooking();
    await pickRun(user, 'SNE-207', '2026-11-14', '2026-11-16');
    await user.click(screen.getByRole('button', { name: 'Request nights' }));
    expect(night('2026-11-15')).toHaveAccessibleName(
      expect.stringContaining('your pending request for SNE-207')
    );
  });

  it('lowers the remaining quota of the proposal', async () => {
    const user = userEvent.setup();
    renderBooking();
    await pickRun(user, 'SNE-207', '2026-11-14', '2026-11-16');
    await user.click(screen.getByRole('button', { name: 'Request nights' }));
    expect(proposal('SNE-207')).toHaveAccessibleName(
      expect.stringContaining('5 of 10 nights left')
    );
  });
});
