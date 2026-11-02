import { fireEvent, render, screen, userEvent, waitFor } from '@test-utils';
import { NaturalDateInput, NaturalDateInputDemo as NaturalDateDemo } from './NaturalDateInput';

beforeEach(() => {
  jest.useFakeTimers({
    now: new Date(2026, 9, 26, 12),
    doNotFake: [
      'setTimeout',
      'clearTimeout',
      'setInterval',
      'clearInterval',
      'setImmediate',
      'clearImmediate',
      'requestAnimationFrame',
      'cancelAnimationFrame',
      'queueMicrotask',
      'performance',
      'hrtime',
      'nextTick',
    ],
  });
});

afterEach(() => jest.useRealTimers());

const input = () => screen.getByRole('combobox', { name: 'Due date' }) as HTMLInputElement;
const tomorrowISO = new Date(2026, 9, 27, 23, 59, 59, 999).toISOString();

describe('NaturalDateInput', () => {
  it('offers presets on focus with date and distance', async () => {
    render(<NaturalDateDemo />);
    const user = userEvent.setup();
    await user.click(input());
    expect(
      screen.getByRole('option', { name: /Next week.*Mon, Nov 2.*in 7 days/i })
    ).toBeInTheDocument();
  });

  it('commits a typed date with Enter and shows an ISO value', async () => {
    render(<NaturalDateDemo />);
    const user = userEvent.setup();
    await user.type(input(), 'tomorrow at 3pm{Enter}');
    expect(input().value).toMatch(/Tue, Oct 27.*3:00 PM/);
    expect(screen.getByLabelText('Selected due date JSON')).toHaveTextContent(
      new Date(2026, 9, 27, 15).toISOString()
    );
  });

  it('takes the first suggestion on Enter for incomplete text', async () => {
    render(<NaturalDateDemo />);
    const user = userEvent.setup();
    await user.type(input(), 'ne{Enter}');
    expect(input()).toHaveValue('Mon, Nov 2');
  });

  it('shows an error for invalid Enter instead of doing nothing', async () => {
    render(<NaturalDateDemo />);
    const user = userEvent.setup();
    await user.type(input(), 'banana{Enter}');
    expect(input()).toHaveAccessibleDescription('Could not understand “banana”');
  });

  it('offers a valid typed date instead of an invalid-input message', async () => {
    render(<NaturalDateDemo />);
    const user = userEvent.setup();
    await user.type(input(), 'mar 5');
    expect(screen.getByRole('option', { name: /Mar 5.*Mar 5/i })).toBeInTheDocument();
    expect(screen.queryByRole('status', { name: /Could not understand/ })).not.toBeInTheDocument();
  });

  it('announces invalid text before blur', async () => {
    render(<NaturalDateDemo />);
    const user = userEvent.setup();
    await user.type(input(), 'banana');
    expect(screen.getByRole('status')).toHaveTextContent('Could not understand “banana”');
  });

  it('retains its previous value after invalid blur', async () => {
    render(<NaturalDateDemo />);
    const user = userEvent.setup();
    await user.type(input(), 'tomorrow{Enter}');
    await user.click(input());
    await user.clear(input());
    await user.type(input(), 'bad date');
    await user.tab();
    expect(screen.getByLabelText('Selected due date JSON')).toHaveTextContent(tomorrowISO);
    expect(input()).toHaveAccessibleDescription('Could not understand “bad date”');
  });

  it('clears an existing date on blank blur', async () => {
    render(<NaturalDateDemo />);
    const user = userEvent.setup();
    await user.type(input(), 'tomorrow{Enter}');
    await user.tab();
    await user.click(input());
    await user.clear(input());
    await user.tab();
    expect(screen.getByLabelText('Selected due date JSON')).toHaveTextContent('null');
  });

  it('allows past dates but shows a warning', async () => {
    render(<NaturalDateDemo />);
    const user = userEvent.setup();
    await user.type(input(), 'yesterday{Enter}');
    expect(screen.getByText('This date is in the past')).toBeInTheDocument();
  });

  it('selects the current formatted date on focus', async () => {
    render(<NaturalDateDemo />);
    const user = userEvent.setup();
    await user.type(input(), 'tomorrow{Enter}');
    await user.tab();
    await user.click(input());
    expect(input().selectionStart).toBe(0);
    expect(input().selectionEnd).toBe(input().value.length);
  });

  it('clears the date with the clear control', async () => {
    render(<NaturalDateDemo />);
    const user = userEvent.setup();
    await user.type(input(), 'tomorrow{Enter}');
    await user.click(screen.getByRole('button', { name: 'Clear due date' }));
    expect(screen.getByLabelText('Selected due date JSON')).toHaveTextContent('null');
  });

  it('does not reparse its own formatted value on repeated Enter', async () => {
    render(<NaturalDateDemo />);
    const user = userEvent.setup();
    await user.type(input(), 'tomorrow{Enter}');
    await user.keyboard('{Enter}');
    expect(input()).not.toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('Selected due date JSON')).toHaveTextContent(tomorrowISO);
  });

  it('does not commit when Enter confirms IME composition', async () => {
    const onChange = jest.fn();
    render(<NaturalDateInput label="Due date" value={null} onChange={onChange} />);
    const user = userEvent.setup();
    await user.type(input(), 'tomorrow');
    fireEvent.keyDown(input(), { key: 'Enter', code: 'Enter', isComposing: true });
    expect(onChange).not.toHaveBeenCalled();
    expect(input()).toHaveAttribute('aria-expanded', 'true');
  });

  it('closes on Escape without changing the committed date', async () => {
    render(<NaturalDateDemo />);
    const user = userEvent.setup();
    await user.type(input(), 'tomorrow{Enter}');
    await user.click(input());
    await user.clear(input());
    await user.type(input(), 'next month{Escape}');
    expect(input()).toHaveValue('Tue, Oct 27');
  });

  it('responds when the controlled value changes', async () => {
    const onChange = jest.fn();
    const view = render(<NaturalDateInput label="Due date" value={null} onChange={onChange} />);
    view.rerender(
      <NaturalDateInput
        label="Due date"
        value={new Date(2026, 9, 27, 23, 59, 59, 999)}
        onChange={onChange}
      />
    );
    await waitFor(() => expect(input()).toHaveValue('Tue, Oct 27'));
  });

  it('shows an externally updated value while focused without a blur error', async () => {
    const onChange = jest.fn();
    const first = new Date(2026, 9, 27, 23, 59, 59, 999);
    const next = new Date(2026, 9, 28, 23, 59, 59, 999);
    const view = render(<NaturalDateInput label="Due date" value={first} onChange={onChange} />);
    const user = userEvent.setup();
    await user.click(input());
    view.rerender(<NaturalDateInput label="Due date" value={next} onChange={onChange} />);
    expect(input()).toHaveValue('Wed, Oct 28');
    await user.tab();
    expect(input()).not.toHaveAttribute('aria-invalid', 'true');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('clears stale error text on an external reset', async () => {
    const onChange = jest.fn();
    const first = new Date(2026, 9, 27, 23, 59, 59, 999);
    const view = render(<NaturalDateInput label="Due date" value={first} onChange={onChange} />);
    const user = userEvent.setup();
    await user.click(input());
    await user.clear(input());
    await user.type(input(), 'banana{Enter}');
    view.rerender(<NaturalDateInput label="Due date" value={null} onChange={onChange} />);
    expect(input()).toHaveValue('');
    expect(input()).not.toHaveAttribute('aria-invalid', 'true');
  });
});
