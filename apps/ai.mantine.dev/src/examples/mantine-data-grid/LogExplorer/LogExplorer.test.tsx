import { cleanup, render, screen, userEvent, waitFor, within } from '@test-utils';
import { generateLogs, type LogEntry } from './log-data';
import { LogExplorer } from './LogExplorer';

const LOGS = generateLogs(80);

const viewportProps = ['offsetHeight', 'offsetWidth', 'clientHeight', 'clientWidth'] as const;
const originalViewportProps = viewportProps.map((prop) =>
  Object.getOwnPropertyDescriptor(HTMLElement.prototype, prop)
);

beforeAll(() => {
  Object.defineProperties(HTMLElement.prototype, {
    offsetHeight: {
      configurable: true,
      get(this: HTMLElement) {
        return this.matches('[data-dg-scroll], [role="list"]')
          ? 480
          : this.matches('[role="listitem"]')
            ? 124
            : 32;
      },
    },
    offsetWidth: { configurable: true, get: () => 1000 },
    clientHeight: {
      configurable: true,
      get(this: HTMLElement) {
        return this.matches('[data-dg-scroll], [role="list"]') ? 480 : 0;
      },
    },
    clientWidth: { configurable: true, get: () => 1000 },
  });
});

beforeEach(() => {
  jest.spyOn(window, 'matchMedia').mockImplementation((media: string) => ({
    matches: false,
    media,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }));
  jest.spyOn(Element.prototype, 'scrollTo').mockImplementation(function (
    this: Element,
    options: ScrollToOptions | number
  ) {
    if (typeof options === 'object') {
      this.scrollTop = options.top ?? this.scrollTop;
      this.scrollLeft = options.left ?? this.scrollLeft;
    }
  });
});

afterAll(() => {
  viewportProps.forEach((prop, index) => {
    const descriptor = originalViewportProps[index];
    if (descriptor) {
      Object.defineProperty(HTMLElement.prototype, prop, descriptor);
    } else {
      Reflect.deleteProperty(HTMLElement.prototype, prop);
    }
  });
});

function showExplorer(logs: LogEntry[] = LOGS) {
  return render(<LogExplorer logs={logs} />);
}

function usePhoneLayout() {
  (window.matchMedia as jest.Mock).mockImplementation((media: string) => ({
    matches: media.includes('max-width'),
    media,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }));
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  jest.restoreAllMocks();
});

it('renders a virtual window and shows the matching count', () => {
  const { container } = showExplorer(generateLogs(500));
  expect(screen.getByRole('status')).toHaveTextContent('500 matching of 500 entries');
  expect(container.querySelectorAll('[data-row-id]').length).toBeGreaterThan(0);
  expect(container.querySelectorAll('[data-row-id]').length).toBeLessThan(500);
});

it('finds a misspelled message fragment', async () => {
  const user = userEvent.setup();
  showExplorer();
  await user.type(screen.getByRole('textbox', { name: 'Search logs' }), 'timout');
  await waitFor(() => expect(screen.getByRole('status')).not.toHaveTextContent('80 matching'));
  expect(screen.getByRole('status')).toHaveTextContent(/matching of 80 entries/);
  expect(screen.getByRole('status')).not.toHaveTextContent(/^0 matching/);
});

it('finds messages with a substituted or transposed letter', async () => {
  const user = userEvent.setup();
  showExplorer();
  const search = screen.getByRole('textbox', { name: 'Search logs' });
  await user.type(search, 'authentixation');
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('8 matching of 80'));

  await user.clear(search);
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('80 matching of 80'));
  await user.type(search, 'tiemd');
  await waitFor(() => expect(screen.getByRole('status')).not.toHaveTextContent('80 matching'));
  expect(screen.getByRole('status')).not.toHaveTextContent(/^0 matching/);
  expect(screen.getAllByText(/Upstream request timed out/).length).toBeGreaterThan(0);
});

it('filters levels and services together', async () => {
  const user = userEvent.setup();
  showExplorer();
  await user.click(screen.getByRole('combobox', { name: 'Levels' }));
  await user.click(screen.getByRole('option', { name: 'Error' }));
  await user.click(screen.getByRole('combobox', { name: 'Services' }));
  await user.click(screen.getByRole('option', { name: 'gateway' }));
  const count = LOGS.filter((log) => log.level === 'error' && log.service === 'gateway').length;
  expect(screen.getByRole('status')).toHaveTextContent(`${count} matching of 80 entries`);
});

it('activates duration sorting without changing the matching count', async () => {
  const user = userEvent.setup();
  showExplorer();
  await user.click(screen.getByRole('button', { name: 'Duration' }));
  expect(screen.getByRole('columnheader', { name: /Duration/ })).toHaveAttribute(
    'aria-sort',
    'descending'
  );
  expect(screen.getByRole('status')).toHaveTextContent('80 matching of 80 entries');
});

it('opens a row to show full message and copies formatted JSON', async () => {
  usePhoneLayout();
  const user = userEvent.setup();
  const writeText = jest.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  });
  showExplorer(LOGS.slice(0, 5));
  await user.click(screen.getByRole('button', { name: `Show details for ${LOGS[0].requestId}` }));
  expect(screen.getByText(`Full message · ${LOGS[0].requestId}`)).toBeVisible();
  await user.click(screen.getByRole('button', { name: `Copy JSON for ${LOGS[0].requestId}` }));
  expect(writeText).toHaveBeenCalledWith(JSON.stringify(LOGS[0].payload, null, 2));
  expect(
    screen.getByRole('button', { name: `Copy JSON for ${LOGS[0].requestId}` })
  ).toHaveTextContent('Copied');
});

it('opens a focused desktop row once when Enter is pressed', async () => {
  const user = userEvent.setup();
  const { container } = showExplorer();
  const first = container.querySelector<HTMLElement>('[role="row"][data-row-id]')!;
  const log = LOGS.find((entry) => entry.id === first.getAttribute('data-row-id'))!;
  first.focus();
  await user.keyboard('{Enter}');
  expect(await screen.findByText(`Full message · ${log.requestId}`)).toBeVisible();
});

it('hides a column and restores it with Reset layout', async () => {
  const user = userEvent.setup();
  showExplorer();
  await user.click(screen.getByRole('button', { name: 'Columns' }));
  await user.click(screen.getByRole('menuitemcheckbox', { name: 'Service' }));
  expect(screen.queryByRole('columnheader', { name: /Service/ })).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Reset layout' }));
  expect(screen.getByRole('columnheader', { name: /Service/ })).toBeVisible();
});

it('restores the saved column layout after a new visit', async () => {
  const user = userEvent.setup();
  const view = showExplorer();
  await user.click(screen.getByRole('button', { name: 'Columns' }));
  await user.click(screen.getByRole('menuitemcheckbox', { name: 'Service' }));
  view.unmount();
  expect(localStorage.getItem('log-explorer-layout-v1')).toContain('"service":false');
  showExplorer();
  await waitFor(() =>
    expect(screen.queryByRole('columnheader', { name: /Service/ })).not.toBeInTheDocument()
  );
});

it('keeps the phone list virtualized and opens details without a wide table', async () => {
  usePhoneLayout();
  const user = userEvent.setup();
  showExplorer(generateLogs(500));
  const list = screen.getByRole('list', { name: 'Log entries' });
  expect(within(list).getAllByRole('listitem').length).toBeLessThan(30);
  await user.click(screen.getByRole('button', { name: `Show details for ${LOGS[0].requestId}` }));
  expect(screen.getByText(`Full message · ${LOGS[0].requestId}`)).toBeVisible();
});
