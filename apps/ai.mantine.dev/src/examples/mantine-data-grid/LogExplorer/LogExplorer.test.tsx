import dayjs from 'dayjs';
import { render, screen, userEvent, waitFor, within } from '@test-utils';
import type { LogEntry } from './generate-logs';
import { LAYOUT_STORAGE_KEY, LogExplorer } from './LogExplorer';

// jsdom has no layout: the virtualized grid needs a viewport and row sizes,
// otherwise it renders either no rows or every row
Object.defineProperties(window.HTMLElement.prototype, {
  offsetHeight: { configurable: true, get: () => 600 },
  offsetWidth: { configurable: true, get: () => 1200 },
});
window.HTMLElement.prototype.getBoundingClientRect = function getBoundingClientRect() {
  return {
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    bottom: 36,
    right: 1200,
    width: 1200,
    height: 36,
    toJSON: () => ({}),
  };
};

const BASE = new Date(2026, 9, 30, 11, 0, 0, 0).getTime();

const LOGS: LogEntry[] = [
  {
    id: 'log-1',
    timestamp: BASE + 4_123,
    level: 'error',
    service: 'billing',
    message: 'Payment declined by stripe for order ord_1: card_declined (insufficient_funds)',
    requestId: 'req-aaaaaaaaaaaa',
    durationMs: 820,
    payload: { service: 'billing', orderId: 'ord_1', attempt: 2 },
  },
  {
    id: 'log-2',
    timestamp: BASE + 3_000,
    level: 'warn',
    service: 'search',
    message: 'Query "desk lamp" exceeded the soft time limit (2100 ms)',
    requestId: 'req-bbbbbbbbbbbb',
    durationMs: 2100,
    payload: { service: 'search', cacheHit: false, bytes: 512 },
  },
  {
    id: 'log-3',
    timestamp: BASE + 2_000,
    level: 'info',
    service: 'auth',
    message: 'User usr_42 signed in',
    requestId: 'req-7f3a9c2e1b4d',
    durationMs: 35,
    payload: { service: 'auth', userId: 'usr_42', region: 'eu-west-1' },
  },
  {
    id: 'log-4',
    timestamp: BASE + 1_000,
    level: 'debug',
    service: 'billing',
    message: 'Cache lookup for key usr_42:profile returned miss',
    requestId: 'req-cccccccccccc',
    durationMs: 4,
    payload: { service: 'billing', cacheHit: false, host: '10.0.0.1' },
  },
];

function getBodyRows() {
  return screen.getAllByRole('row').filter((row) => row.hasAttribute('data-row-id'));
}

/** Texts of one column, top to bottom; the grid's expand column comes first, so cells are matched by header position */
function getColumnValues(header: string) {
  const index = screen
    .getAllByRole('columnheader')
    .findIndex((cell) => cell.textContent?.trim() === header);
  return getBodyRows().map((row) => within(row).getAllByRole('gridcell')[index].textContent);
}

function getRow(message: string) {
  const row = screen.getByText(message).closest<HTMLElement>('[role="row"]');
  if (!row) {
    throw new Error(`No row for ${message}`);
  }
  return row;
}

function getHeaders() {
  return screen
    .getAllByRole('columnheader')
    .map((header) => header.textContent?.trim())
    .filter(Boolean);
}

async function pickFilter(
  user: ReturnType<typeof userEvent.setup>,
  label: string,
  options: string[]
) {
  await user.click(screen.getByRole('button', { name: 'Filters' }));
  await user.click(screen.getByRole('combobox', { name: label }));
  for (const option of options) {
    await user.click(screen.getByRole('option', { name: option }));
  }
}

describe('LogExplorer', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('shows the columns in the default order', () => {
    render(<LogExplorer logs={LOGS} />);
    expect(getHeaders()).toEqual([
      'Timestamp',
      'Level',
      'Service',
      'Message',
      'Request ID',
      'Duration',
    ]);
  });

  it('shows timestamps with milliseconds', () => {
    render(<LogExplorer logs={LOGS} />);
    expect(
      within(getRow(LOGS[0].message)).getByText(
        dayjs(LOGS[0].timestamp).format('YYYY-MM-DD HH:mm:ss.SSS')
      )
    ).toBeInTheDocument();
  });

  it('shows the newest entry first', () => {
    render(<LogExplorer logs={LOGS} />);
    expect(getBodyRows()[0]).toHaveTextContent(LOGS[0].message);
  });

  it('shows the duration in milliseconds', () => {
    render(<LogExplorer logs={LOGS} />);
    expect(within(getRow(LOGS[1].message)).getByText('2,100 ms')).toBeInTheDocument();
  });

  it('shows the number of entries in the footer', () => {
    render(<LogExplorer logs={LOGS} />);
    expect(screen.getByText('4 of 4 entries')).toBeInTheDocument();
  });

  it('loads 50,000 generated entries by default', () => {
    render(<LogExplorer />);
    expect(screen.getByText('50,000 of 50,000 entries')).toBeInTheDocument();
  });

  it('renders only the visible part of 50,000 entries', () => {
    render(<LogExplorer />);
    expect(getBodyRows().length).toBeLessThan(100);
  });

  it('finds entries by message despite a typo', async () => {
    const user = userEvent.setup();
    render(<LogExplorer logs={LOGS} />);
    await user.type(screen.getByRole('textbox', { name: 'Search logs' }), 'paymnet');
    await waitFor(() => expect(getBodyRows()).toHaveLength(1));
    expect(getBodyRows()[0]).toHaveTextContent(LOGS[0].message);
  });

  it('finds entries by request id', async () => {
    const user = userEvent.setup();
    render(<LogExplorer logs={LOGS} />);
    await user.type(screen.getByRole('textbox', { name: 'Search logs' }), 'req-7f3a9c2e1b5d');
    await waitFor(() => expect(getBodyRows()).toHaveLength(1));
    expect(getBodyRows()[0]).toHaveTextContent(LOGS[2].message);
  });

  it('updates the footer with the number of matching entries', async () => {
    const user = userEvent.setup();
    render(<LogExplorer logs={LOGS} />);
    await user.type(screen.getByRole('textbox', { name: 'Search logs' }), 'usr_42');
    expect(await screen.findByText('2 of 4 entries')).toBeInTheDocument();
  });

  it('shows a message when nothing matches', async () => {
    const user = userEvent.setup();
    render(<LogExplorer logs={LOGS} />);
    await user.type(screen.getByRole('textbox', { name: 'Search logs' }), 'kubernetes');
    expect(await screen.findByText('No entries match the search and filters')).toBeInTheDocument();
  });

  it('filters by several levels', async () => {
    const user = userEvent.setup();
    render(<LogExplorer logs={LOGS} />);
    await pickFilter(user, 'Level', ['error', 'warn']);
    expect(getColumnValues('Message')).toEqual([LOGS[0].message, LOGS[1].message]);
  });

  it('filters by several services', async () => {
    const user = userEvent.setup();
    render(<LogExplorer logs={LOGS} />);
    await pickFilter(user, 'Service', ['auth', 'search']);
    expect(getColumnValues('Message')).toEqual([LOGS[1].message, LOGS[2].message]);
  });

  it('combines level and service filters', async () => {
    const user = userEvent.setup();
    render(<LogExplorer logs={LOGS} />);
    await pickFilter(user, 'Service', ['billing']);
    await user.click(screen.getByRole('combobox', { name: 'Level' }));
    await user.click(screen.getByRole('option', { name: 'debug' }));
    expect(screen.getByText('1 of 4 entries')).toBeInTheDocument();
  });

  it('clears all filters', async () => {
    const user = userEvent.setup();
    render(<LogExplorer logs={LOGS} />);
    await pickFilter(user, 'Level', ['error']);
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(screen.getByText('4 of 4 entries')).toBeInTheDocument();
  });

  it('sorts by duration, longest first', async () => {
    const user = userEvent.setup();
    render(<LogExplorer logs={LOGS} />);
    await user.click(screen.getByText('Duration'));
    expect(getColumnValues('Duration')).toEqual(['2,100 ms', '820 ms', '35 ms', '4 ms']);
  });

  it('sorts by timestamp, oldest first on the second click', async () => {
    const user = userEvent.setup();
    render(<LogExplorer logs={LOGS} />);
    await user.click(screen.getByText('Timestamp'));
    expect(getBodyRows()[0]).toHaveTextContent(LOGS[3].message);
  });

  it('does not sort by message', async () => {
    const user = userEvent.setup();
    render(<LogExplorer logs={LOGS} />);
    await user.click(screen.getByText('Message'));
    expect(getBodyRows()[0]).toHaveTextContent(LOGS[0].message);
  });

  it('expands a clicked row with the full message', async () => {
    const user = userEvent.setup();
    render(<LogExplorer logs={LOGS} />);
    await user.click(getRow(LOGS[0].message));
    expect(screen.getAllByText(LOGS[0].message)).toHaveLength(2);
  });

  it('shows the payload of an expanded row as indented JSON', async () => {
    const user = userEvent.setup();
    render(<LogExplorer logs={LOGS} />);
    await user.click(getRow(LOGS[0].message));
    expect(screen.getByText(/"orderId": "ord_1"/).textContent).toBe(
      JSON.stringify(LOGS[0].payload, null, 2)
    );
  });

  it('collapses an expanded row when it is clicked again', async () => {
    const user = userEvent.setup();
    render(<LogExplorer logs={LOGS} />);
    await user.click(getRow(LOGS[0].message));
    await user.click(getBodyRows()[0]);
    expect(screen.queryByRole('button', { name: 'Copy JSON' })).not.toBeInTheDocument();
  });

  it('copies the formatted payload with Copy JSON', async () => {
    const user = userEvent.setup();
    render(<LogExplorer logs={LOGS} />);
    await user.click(getRow(LOGS[2].message));
    await user.click(screen.getByRole('button', { name: 'Copy JSON' }));
    expect(await navigator.clipboard.readText()).toBe(JSON.stringify(LOGS[2].payload, null, 2));
  });

  it('confirms the copy on the button', async () => {
    const user = userEvent.setup();
    render(<LogExplorer logs={LOGS} />);
    await user.click(getRow(LOGS[2].message));
    await user.click(screen.getByRole('button', { name: 'Copy JSON' }));
    expect(await screen.findByRole('button', { name: 'Copied' })).toBeInTheDocument();
  });

  it('hides a column from the columns menu', async () => {
    const user = userEvent.setup();
    render(<LogExplorer logs={LOGS} />);
    await user.click(screen.getByRole('button', { name: 'Columns' }));
    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Request ID' }));
    expect(getHeaders()).not.toContain('Request ID');
  });

  it('remembers hidden columns on the next visit', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<LogExplorer logs={LOGS} />);
    await user.click(screen.getByRole('button', { name: 'Columns' }));
    await user.click(screen.getByRole('menuitemcheckbox', { name: 'Service' }));
    await waitFor(() =>
      expect(localStorage.getItem(LAYOUT_STORAGE_KEY)).toContain('"service":false')
    );
    unmount();

    render(<LogExplorer logs={LOGS} />);
    await waitFor(() => expect(getHeaders()).not.toContain('Service'));
  });

  it('restores the default layout with Reset layout', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      LAYOUT_STORAGE_KEY,
      JSON.stringify({
        columnVisibility: { level: false },
        columnOrder: [],
        columnSizing: { message: 600 },
      })
    );
    render(<LogExplorer logs={LOGS} />);
    await waitFor(() => expect(getHeaders()).not.toContain('Level'));
    await user.click(screen.getByRole('button', { name: 'Reset layout' }));
    expect(getHeaders()).toEqual([
      'Timestamp',
      'Level',
      'Service',
      'Message',
      'Request ID',
      'Duration',
    ]);
  });

  it('restores a saved column order', async () => {
    localStorage.setItem(
      LAYOUT_STORAGE_KEY,
      JSON.stringify({
        columnOrder: ['message', 'timestamp', 'level', 'service', 'requestId', 'durationMs'],
      })
    );
    render(<LogExplorer logs={LOGS} />);
    await waitFor(() => expect(getHeaders()[0]).toBe('Message'));
  });
});
