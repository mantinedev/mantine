import { render, screen, userEvent, within } from '@test-utils';
import { IssueSearchBar } from './IssueSearchBar';

function setup() {
  const user = userEvent.setup();
  render(<IssueSearchBar />);
  const input = screen.getByRole('combobox', { name: 'Search issues' });
  const results = screen.getByRole('region', { name: 'Matching issues' });
  return { user, input, results };
}

beforeEach(() => {
  localStorage.clear();
  jest.useFakeTimers({
    now: new Date(2026, 10, 1, 12),
    doNotFake: [
      'hrtime',
      'nextTick',
      'performance',
      'queueMicrotask',
      'requestAnimationFrame',
      'cancelAnimationFrame',
      'requestIdleCallback',
      'cancelIdleCallback',
      'setImmediate',
      'clearImmediate',
      'setInterval',
      'clearInterval',
      'setTimeout',
      'clearTimeout',
    ],
  });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

it('shows filter keys with descriptions on empty focus', async () => {
  const { user, input } = setup();
  await user.click(input);
  expect(
    screen.getByRole('option', { name: /status: Open, in progress, or closed/ })
  ).toBeVisible();
  expect(screen.getAllByRole('option')).toHaveLength(6);
});

it('offers matching keys when typing the start of a key', async () => {
  const { user, input } = setup();
  await user.type(input, 'sta');
  expect(screen.getAllByRole('option')).toHaveLength(1);
  expect(screen.getByRole('option', { name: /status:/ })).toBeVisible();
});

it('keeps suggestions open when picking a key and inserts a value token', async () => {
  const { user, input, results } = setup();
  await user.type(input, 'sta');
  await user.click(screen.getByRole('option', { name: /status:/ }));
  expect(input).toHaveValue('status:');
  expect(screen.getByRole('option', { name: 'open' })).toBeVisible();
  await user.click(screen.getByRole('option', { name: 'open' }));
  expect(screen.getByText('status:open')).toBeVisible();
  expect(within(results).getByText(/issues found/)).not.toHaveTextContent('30');
  expect(input).toHaveFocus();
});

it('filters members by name and inserts their username', async () => {
  const { user, input } = setup();
  await user.type(input, 'assignee:Love');
  await user.click(screen.getByRole('option', { name: /Ada Lovelace @ada/ }));
  expect(screen.getByText('assignee:ada')).toBeVisible();
});

it('waits for a full typed member name before creating a token', async () => {
  const { user, input } = setup();
  await user.type(input, 'author:Ada ');
  expect(screen.queryByText('author:ada')).not.toBeInTheDocument();
  await user.type(input, 'Lovelace ');
  expect(screen.getByText('author:ada')).toBeVisible();
  expect(input).toHaveValue('');
});

it('commits a valid typed filter on space, but leaves an unknown one as text', async () => {
  const { user, input } = setup();
  await user.type(input, 'priority:high ');
  expect(screen.getByText('priority:high')).toBeVisible();
  await user.type(input, 'team:platform ');
  expect(input).toHaveValue('team:platform ');
});

it('replaces one status but allows two different labels', async () => {
  const { user, input } = setup();
  await user.type(input, 'status:open status:closed label:bug label:ui ');
  expect(screen.queryByText('status:open')).not.toBeInTheDocument();
  expect(screen.getByText('status:closed')).toBeVisible();
  expect(screen.getByText('label:bug')).toBeVisible();
  expect(screen.getByText('label:ui')).toBeVisible();
  expect(screen.queryByRole('option', { name: 'bug' })).not.toBeInTheDocument();
});

it('removes the last token with Backspace in an empty field', async () => {
  const { user, input } = setup();
  await user.type(input, 'label:bug ');
  await user.keyboard('{Backspace}');
  expect(screen.queryByText('label:bug')).not.toBeInTheDocument();
});

it('removes one token without clearing the rest', async () => {
  const { user, input } = setup();
  await user.type(input, 'label:bug label:ui ');
  expect(screen.getByRole('button', { name: 'Remove label:bug' })).toBeVisible();
  await user.click(screen.getByLabelText('Remove label:bug'));
  expect(screen.queryByText('label:bug')).not.toBeInTheDocument();
  expect(screen.getByText('label:ui')).toBeVisible();
});

it('clears both tokens and free text with the clear control', async () => {
  const { user, input, results } = setup();
  await user.type(input, 'label:bug login');
  await user.click(screen.getByRole('button', { name: 'Clear search' }));
  expect(input).toHaveValue('');
  expect(screen.queryByText('label:bug')).not.toBeInTheDocument();
  expect(within(results).getByText('30 issues found')).toBeVisible();
});

it('runs an unhighlighted free-text search on Enter and remembers it', async () => {
  const { user, input, results } = setup();
  await user.type(input, 'login{Enter}');
  expect(within(results).getByText('1 issue found')).toBeVisible();
  await user.clear(input);
  await user.click(input);
  expect(screen.getByRole('option', { name: 'login' })).toBeVisible();
});

it('keeps recent searches in memory when local storage cannot be written', async () => {
  jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('Storage unavailable');
  });
  const { user, input } = setup();
  await user.type(input, 'login{Enter}');
  await user.clear(input);
  await user.click(input);
  expect(screen.getByRole('option', { name: 'login' })).toBeVisible();
});

it('treats an invalid final filter as plain text on Enter and after restoring it', async () => {
  const { user, input, results } = setup();
  await user.type(input, 'status:pending{Enter}');
  expect(within(results).getByText('0 issues found')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Clear search' }));
  await user.click(input);
  await user.click(screen.getByRole('option', { name: 'status:pending' }));
  expect(within(results).getByText('0 issues found')).toBeVisible();
});

it('keeps spaces between free-text words while typing', async () => {
  const { user, input, results } = setup();
  await user.type(input, 'login redirect');
  expect(input).toHaveValue('login redirect');
  expect(within(results).getByText('1 issue found')).toBeVisible();
});

it('restores tokens and text from a recent search', async () => {
  const { user, input } = setup();
  await user.type(input, 'status:open login{Enter}');
  await user.click(screen.getByRole('button', { name: 'Clear search' }));
  await user.click(input);
  await user.click(screen.getByRole('option', { name: 'status:open login' }));
  expect(screen.getByText('status:open')).toBeVisible();
  expect(input).toHaveValue('login');
});

it('limits recent searches to five unique entries and displays the newest three', async () => {
  const { user, input } = setup();
  for (const text of ['login', 'avatar', 'search', 'mobile', 'dashboard', 'login']) {
    await user.type(input, `${text}{Enter}`);
    await user.clear(input);
  }
  await user.click(input);
  expect(screen.getByRole('option', { name: 'login' })).toBeVisible();
  expect(screen.getByRole('option', { name: 'dashboard' })).toBeVisible();
  expect(screen.getByRole('option', { name: 'mobile' })).toBeVisible();
  expect(screen.queryByRole('option', { name: 'avatar' })).not.toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('issue-search-recent')!)).toHaveLength(5);
});

it('closes suggestions on Escape without losing text', async () => {
  const { user, input } = setup();
  await user.type(input, 'sta');
  await user.keyboard('{Escape}');
  expect(input).toHaveValue('sta');
  expect(input).toHaveAttribute('aria-expanded', 'false');
});

it('uses ArrowDown and Enter to select a key, then a value', async () => {
  const { user, input } = setup();
  await user.type(input, 'lab');
  await user.keyboard('{ArrowDown}{Enter}');
  expect(input).toHaveValue('label:');
  await user.keyboard('{Enter}');
  expect(screen.getByText('label:bug')).toBeVisible();
});

it('shows at most ten results even when more issues match', () => {
  const { results } = setup();
  expect(within(results).getByText('30 issues found')).toBeVisible();
  expect(within(results).getAllByText(/Opened by @/)).toHaveLength(10);
});
