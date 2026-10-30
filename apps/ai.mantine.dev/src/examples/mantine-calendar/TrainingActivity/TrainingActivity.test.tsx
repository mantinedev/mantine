import { render, screen, within } from '@test-utils';
import userEvent from '@testing-library/user-event';
import { TrainingActivity } from './TrainingActivity';
import { generateWorkouts, Workout, WorkoutType } from './workouts';

// Today is Thursday 29 October 2026, the current week is 26 October – 1 November
const workout = (date: string, type: WorkoutType, distance: number, duration: number): Workout => ({
  id: `${date}-${type}`,
  date,
  type,
  distance,
  duration,
});

const WORKOUTS: Workout[] = [
  // 12–18 October: 4 workouts in a row, goal met
  workout('2026-10-12', 'run', 10, 3000),
  workout('2026-10-13', 'run', 10, 3000),
  workout('2026-10-14', 'run', 10, 3000),
  workout('2026-10-15', 'run', 10, 3000),
  // 19–25 October: 2 workouts
  workout('2026-10-19', 'run', 8, 2400),
  workout('2026-10-21', 'run', 8, 2400),
  // Current week: 4 workouts on 3 days, goal met
  workout('2026-10-26', 'run', 10, 3000),
  workout('2026-10-27', 'ride', 40, 5400),
  workout('2026-10-27', 'swim', 2, 2400),
  workout('2026-10-28', 'run', 5, 1500),
];

function renderActivity(workouts = WORKOUTS) {
  return render(<TrainingActivity workouts={workouts} weeklyGoal={4} />);
}

function getStat(label: string) {
  return screen.getByText(label, { selector: 'dt' }).nextElementSibling;
}

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 9, 29, 12), advanceTimers: true });
});

afterEach(() => {
  jest.useRealTimers();
});

const setupUser = () => userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

describe('TrainingActivity year overview', () => {
  it('shows the total distance and the number of workouts', () => {
    renderActivity();
    expect(getStat('Total distance')).toHaveTextContent('113 km');
    expect(getStat('Workouts')).toHaveTextContent('10');
  });

  it('shows the longest and the current streak of consecutive days', () => {
    renderActivity();
    expect(getStat('Longest streak')).toHaveTextContent('4 days');
    expect(getStat('Current streak')).toHaveTextContent('3 days');
  });

  it('keeps the current streak at zero when neither today nor yesterday had a workout', () => {
    renderActivity(WORKOUTS.filter((item) => item.date !== '2026-10-28'));
    expect(getStat('Current streak')).toHaveTextContent('0 days');
  });

  it('counts the weeks in which the goal was met', () => {
    renderActivity();
    expect(getStat('Weekly goal met')).toHaveTextContent('2 of 53 weeks');
  });

  it('shows the last 12 months, from November last year to the current month', () => {
    renderActivity();
    const months = screen.getAllByText(/^\w+ \d{4}$/, { selector: 'p' }).map((m) => m.textContent);
    expect(months).toHaveLength(12);
    expect(months[0]).toBe('November 2025');
    expect(months[11]).toBe('October 2026');
  });

  it('shades days by their total distance on 4 levels', () => {
    renderActivity();
    expect(screen.getByLabelText('28 October 2026')).toHaveAttribute('data-level', '1');
    expect(screen.getByLabelText('26 October 2026')).toHaveAttribute('data-level', '2');
    expect(screen.getByLabelText('27 October 2026')).toHaveAttribute('data-level', '3');
  });

  it('leaves days without workouts empty', () => {
    renderActivity();
    expect(screen.getByLabelText('29 October 2026')).not.toHaveAttribute('data-level');
  });

  it('shows a legend for the 4 distance levels', () => {
    renderActivity();
    const legend = screen.getByRole('list', { name: 'Distance per day' });
    expect(
      within(legend)
        .getAllByRole('listitem')
        .map((item) => item.textContent)
    ).toEqual(['Under 10 km', '10–25 km', '25–50 km', '50 km and more']);
  });

  it('renders overview days as static content that cannot be clicked or focused', () => {
    renderActivity();
    const day = screen.getByLabelText('27 October 2026');
    expect(day.tagName).toBe('DIV');
    expect(day).not.toHaveAttribute('tabindex');
  });
});

describe('TrainingActivity week details', () => {
  it('opens on the current week', () => {
    renderActivity();
    expect(
      screen.getByRole('heading', { name: 'Week 44 · 26 October – 1 November 2026' })
    ).toBeInTheDocument();
  });

  it('shows week numbers that tell whether the goal was met', () => {
    renderActivity();
    expect(
      screen.getByRole('button', { name: '12–18 October 2026: 4 workouts, goal met' })
    ).toHaveTextContent('42');
    expect(
      screen.getByRole('button', { name: '19–25 October 2026: 2 workouts' })
    ).toHaveTextContent('43');
  });

  it('reads the workouts of each day to screen readers', () => {
    renderActivity();
    expect(
      screen.getByRole('button', { name: '27 October 2026: Ride 40 km, Swim 2 km' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '25 October 2026: no workouts' })
    ).toBeInTheDocument();
  });

  it('lists the workouts of the picked week by day', async () => {
    const user = setupUser();
    renderActivity();
    await user.click(screen.getByRole('button', { name: '19–25 October 2026: 2 workouts' }));

    const week = screen.getByRole('region', { name: 'Week 43 · 19–25 October 2026' });
    expect(
      within(week)
        .getAllByRole('heading', { level: 3 })
        .map((h) => h.textContent)
    ).toEqual(['Monday, 19 October', 'Wednesday, 21 October']);
    expect(within(week).getAllByRole('listitem')).toHaveLength(2);
  });

  it('shows type, distance, duration and pace of each workout', () => {
    renderActivity();
    const week = screen.getByRole('region', { name: /Week 44/ });
    const rows = within(week)
      .getAllByRole('listitem')
      .map((row) => row.textContent);

    expect(rows).toContain('Run · 10 km50:00 · 5:00 /km');
    expect(rows).toContain('Ride · 40 km1:30:00 · 26.7 km/h');
    expect(rows).toContain('Swim · 2 km40:00 · 2:00 /100 m');
  });

  it('shows how many workouts are left to reach the goal', async () => {
    const user = setupUser();
    renderActivity();
    await user.click(screen.getByRole('button', { name: '19–25 October 2026: 2 workouts' }));
    expect(
      screen.getByText('2 of 4 workouts · 2 workouts left to reach the goal')
    ).toBeInTheDocument();
  });

  it('says the goal is met when the week has enough workouts', () => {
    renderActivity();
    expect(screen.getByText('4 of 4 workouts · Weekly goal met')).toBeInTheDocument();
  });

  it('says when the picked week has no workouts', async () => {
    const user = setupUser();
    renderActivity();
    await user.click(screen.getByRole('button', { name: '5–11 October 2026: 0 workouts' }));
    expect(screen.getByText('No workouts this week')).toBeInTheDocument();
    expect(
      screen.getByText('0 of 4 workouts · 4 workouts left to reach the goal')
    ).toBeInTheDocument();
  });

  it('does not go into the future', () => {
    renderActivity();
    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '30 October 2026: no workouts' })).toBeDisabled();
  });

  it('does not go before the first month of the overview', async () => {
    const user = setupUser();
    renderActivity();
    for (let index = 0; index < 11; index += 1) {
      await user.click(screen.getByRole('button', { name: 'Previous month' }));
    }

    expect(screen.getByText('November 2025', { selector: 'button' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous month' })).toBeDisabled();
  });
});

describe('generateWorkouts', () => {
  it('creates about 220 workouts within the last 12 months', () => {
    const workouts = generateWorkouts();
    expect(workouts.length).toBeGreaterThan(190);
    expect(workouts.length).toBeLessThan(250);
    expect(workouts.every((item) => item.date >= '2025-11-01' && item.date <= '2026-10-29')).toBe(
      true
    );
  });
});
