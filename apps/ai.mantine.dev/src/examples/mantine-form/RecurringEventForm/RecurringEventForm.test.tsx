import { act, render, screen, userEvent, within } from '@test-utils';
import { Notifications, notifications } from '@mantine/notifications';
import { RecurringEventForm } from './RecurringEventForm';

function renderForm() {
  const user = userEvent.setup();
  render(
    <>
      <Notifications />
      <RecurringEventForm />
    </>
  );
  return user;
}

afterEach(() => {
  act(() => notifications.clean());
  jest.useRealTimers();
});

describe('RecurringEventForm', () => {
  it('starts with no repetition and no generated occurrences', () => {
    renderForm();
    expect(screen.getByText('This event happens once.')).toBeInTheDocument();
    expect(screen.getByText('No occurrences')).toBeInTheDocument();
  });

  it('focuses the first invalid field on empty submit', async () => {
    const user = renderForm();
    await user.click(screen.getByRole('button', { name: 'Create event' }));
    expect(screen.getByText('Title is required')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Title' })).toHaveFocus();
  });

  it('shows the conditional fields only for the selected recurrence', async () => {
    const user = renderForm();
    await user.click(screen.getByRole('combobox', { name: 'Repeat' }));
    await user.click(screen.getByRole('option', { name: 'Weekly' }));
    expect(screen.getByRole('group', { name: 'Weekdays' })).toBeInTheDocument();
    await user.click(screen.getByRole('combobox', { name: 'Repeat' }));
    await user.click(screen.getByRole('option', { name: 'Daily' }));
    expect(screen.queryByRole('group', { name: 'Weekdays' })).not.toBeInTheDocument();
  });

  it('updates occurrence preview when the rule changes', async () => {
    const user = renderForm();
    expect(screen.getByText('No occurrences')).toBeInTheDocument();
    await user.click(screen.getByRole('combobox', { name: 'Repeat' }));
    await user.click(screen.getByRole('option', { name: 'Daily' }));
    expect(screen.getByRole('textbox', { name: 'Repeat every' })).toBeInTheDocument();
  });

  it('validates the missing weekdays for a weekly rule', async () => {
    const user = renderForm();
    await user.click(screen.getByRole('combobox', { name: 'Repeat' }));
    await user.click(screen.getByRole('option', { name: 'Weekly' }));
    await user.click(screen.getByRole('button', { name: 'Create event' }));
    expect(screen.getByText('Select at least one weekday')).toBeInTheDocument();
  });

  it('changes all-day fields to dates without time controls', async () => {
    const user = renderForm();
    await user.click(screen.getByRole('switch', { name: 'All day' }));
    expect(screen.getByRole('switch', { name: 'All day' })).toBeChecked();
    const start = screen.getByText('Start', { selector: 'label' }).parentElement!;
    expect(within(start).queryByRole('spinbutton', { name: /hour/i })).not.toBeInTheDocument();
  });

  it('defaults the end to an hour after the start', async () => {
    const user = renderForm();
    await user.type(screen.getByRole('spinbutton', { name: 'Start' }), '05112026');
    await user.type(document.activeElement as HTMLElement, '14');
    await user.type(document.activeElement as HTMLElement, '30');
    expect(screen.getByRole('spinbutton', { name: 'End' })).toHaveValue('05');
    expect(screen.getByRole('spinbutton', { name: 'End hours' })).toHaveValue('15');
    expect(screen.getByRole('spinbutton', { name: 'End minutes' })).toHaveValue('30');
  });

  it('focuses the date input when title is filled and start is missing', async () => {
    const user = renderForm();
    await user.type(screen.getByRole('textbox', { name: 'Title' }), 'Design review');
    await user.click(screen.getByRole('button', { name: 'Create event' }));
    expect(screen.getByRole('spinbutton', { name: 'Start' })).toHaveFocus();
  });

  it('submits all-day dates as ISO instants and keeps form values', async () => {
    const user = renderForm();
    await user.type(screen.getByRole('textbox', { name: 'Title' }), 'Planning day');
    await user.click(screen.getByRole('switch', { name: 'All day' }));
    await user.type(screen.getByRole('spinbutton', { name: 'Start' }), '05112026');
    await user.click(screen.getByRole('button', { name: 'Create event' }));
    const text = screen.getByText(/"title": "Planning day"/).textContent!;
    expect(JSON.parse(text)).toMatchObject({
      title: 'Planning day',
      start: '2026-11-05T00:00:00.000Z',
      end: '2026-11-06T00:00:00.000Z',
      allDay: true,
      recurrence: { repeat: 'none' },
    });
    expect(screen.getByRole('textbox', { name: 'Title' })).toHaveValue('Planning day');
  });

  it('captures selected dates when all day is enabled before entering times', async () => {
    const user = renderForm();
    await user.type(screen.getByRole('textbox', { name: 'Title' }), 'Planning day');
    await user.type(screen.getByRole('spinbutton', { name: 'Start' }), '05112026');
    await user.type(screen.getByRole('spinbutton', { name: 'End' }), '06112026');
    await user.click(screen.getByRole('switch', { name: 'All day' }));
    await user.click(screen.getByRole('button', { name: 'Create event' }));
    expect(screen.getByText(/"start": "2026-11-05T00:00:00.000Z"/)).toBeInTheDocument();
    expect(screen.getByText(/"end": "2026-11-07T00:00:00.000Z"/)).toBeInTheDocument();
  });

  it('restores times when switching back after entering dates without times', async () => {
    const user = renderForm();
    await user.type(screen.getByRole('textbox', { name: 'Title' }), 'Planning day');
    await user.type(screen.getByRole('spinbutton', { name: 'Start' }), '05112026');
    await user.type(screen.getByRole('spinbutton', { name: 'End' }), '06112026');
    await user.click(screen.getByRole('switch', { name: 'All day' }));
    await user.click(screen.getByRole('switch', { name: 'All day' }));
    await user.click(screen.getByRole('button', { name: 'Create event' }));
    expect(screen.getByText(/"start": "2026-11-05T09:00:00.000Z"/)).toBeInTheDocument();
    expect(screen.getByText(/"end": "2026-11-06T10:00:00.000Z"/)).toBeInTheDocument();
  });

  it('clears errors for recurrence fields after hiding them', async () => {
    const user = renderForm();
    await user.click(screen.getByRole('combobox', { name: 'Repeat' }));
    await user.click(screen.getByRole('option', { name: 'Weekly' }));
    await user.click(screen.getByRole('button', { name: 'Create event' }));
    expect(screen.getByText('Select at least one weekday')).toBeInTheDocument();
    await user.click(screen.getByRole('combobox', { name: 'Repeat' }));
    await user.click(screen.getByRole('option', { name: 'Does not repeat' }));
    expect(screen.queryByText('Select at least one weekday')).not.toBeInTheDocument();
  });

  it('clears the ends-on error after switching to never', async () => {
    const user = renderForm();
    await user.click(screen.getByRole('combobox', { name: 'Repeat' }));
    await user.click(screen.getByRole('option', { name: 'Daily' }));
    await user.click(screen.getByRole('combobox', { name: 'Ends' }));
    await user.click(screen.getByRole('option', { name: 'On a date' }));
    await user.click(screen.getByRole('button', { name: 'Create event' }));
    expect(screen.getByText('End date must be after start')).toBeInTheDocument();
    await user.click(screen.getByRole('combobox', { name: 'Ends' }));
    await user.click(screen.getByRole('option', { name: 'Never' }));
    expect(screen.queryByText('End date must be after start')).not.toBeInTheDocument();
  });
});
