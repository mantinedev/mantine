import { render, screen, within } from '@test-utils';
import userEvent from '@testing-library/user-event';
import { generateSessions, summarizeTraining } from './training-data';
import { TrainingActivity } from './TrainingActivity';

const today = '2026-11-05';

function setup() {
  const user = userEvent.setup();
  render(<TrainingActivity today={today} />);
  return {
    user,
    overview: screen.getByRole('region', { name: 'Year overview' }),
    details: screen.getByRole('region', { name: 'Week details' }),
  };
}

it('shows twelve read-only months with unfilled inactive days', () => {
  const { overview } = setup();
  expect(within(overview).getAllByRole('region')).toHaveLength(12);
  expect(within(overview).queryByRole('button')).toBeNull();
  expect(within(overview).getByRole('region', { name: 'December 2025' })).toBeInTheDocument();
  expect(within(overview).getByRole('region', { name: 'November 2026' })).toBeInTheDocument();
  expect(overview.querySelectorAll('[data-level="0"]')).toHaveLength(0);
});

it('summarizes all five metrics and four distance levels', () => {
  const { overview } = setup();
  const data = summarizeTraining(generateSessions(today), today, 1);
  expect(within(overview).getByText(String(data.sessions.length))).toBeVisible();
  expect(within(overview).getAllByRole('listitem')).toHaveLength(4);
  expect(within(overview).getByText('Current streak')).toBeVisible();
});

it('opens on the current week and lists workouts by day with pace and duration', () => {
  const { details } = setup();
  expect(within(details).getByRole('heading', { name: /Week 45/ })).toBeVisible();
  expect(within(details).getByText(/left to reach the goal|Weekly goal met/)).toBeVisible();
  expect(within(details).getAllByText(/min ·/).length).toBeGreaterThan(0);
});

it('exposes each day’s workouts to screen readers and distinguishes type marks', () => {
  const { details } = setup();
  expect(
    within(details).getByRole('button', { name: /2 November 2026: Run 4\.5 km in 25 min/ })
  ).toBeInTheDocument();
  expect(
    details.querySelectorAll('[aria-label="Week calendar legend"] i[data-sport]')
  ).toHaveLength(3);
});

it('marks goal weeks, changes selected sessions, and bounds month navigation', async () => {
  const { user, details } = setup();
  expect(within(details).getByRole('button', { name: 'Next month' })).toBeDisabled();
  await user.click(within(details).getByRole('button', { name: 'Previous month' }));
  const goal = within(details)
    .getAllByRole('button', { name: /goal met/ })
    .find((button) => !button.hasAttribute('disabled'))!;
  expect(goal).toHaveAttribute('data-goal-met');
  await user.click(goal);
  expect(within(details).getByText(/Weekly goal met/)).toBeVisible();
  for (let i = 0; i < 10; i += 1) {
    await user.click(within(details).getByRole('button', { name: 'Previous month' }));
  }
  expect(within(details).getByRole('button', { name: 'Previous month' })).toBeDisabled();
});
