import { act, render, screen, userEvent, waitFor, within } from '@test-utils';
import { queryOrders, resetOrderRequests, type OrderQuery } from './orders-api';
import { OrdersTable } from './OrdersTable';

beforeEach(() => resetOrderRequests());

afterEach(() => {
  window.history.replaceState({}, '', '/');
  jest.restoreAllMocks();
});

function useMobileLayout() {
  jest.spyOn(window, 'matchMedia').mockImplementation((media: string) => ({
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

it('shows the first server page and pagination controls', async () => {
  render(<OrdersTable />);
  expect(await screen.findByText('ORD-20001')).toBeVisible();
  expect(screen.getByText('ORD-20020')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Next page' })).toBeEnabled();
});

it('keeps search and filters in a shareable URL and clears them together', async () => {
  const user = userEvent.setup();
  render(<OrdersTable />);
  await screen.findByText('ORD-20001');
  await user.type(screen.getByRole('textbox', { name: 'Search orders' }), 'Amelia');
  expect(window.location.search).toContain('q=Amelia');
  await user.click(screen.getByRole('combobox', { name: 'Status' }));
  await user.click(screen.getByRole('option', { name: /Paid/ }));
  expect(window.location.search).toContain('status=paid');
  await user.click(screen.getByRole('button', { name: 'Clear all' }));
  expect(window.location.search).toBe('');
});

it('replaces rather than stacks browser history entries while typing search', async () => {
  const user = userEvent.setup();
  render(<OrdersTable />);
  await screen.findByText('ORD-20001');
  const historyLength = window.history.length;
  await user.type(screen.getByRole('textbox', { name: 'Search orders' }), 'Amelia');
  expect(window.location.search).toContain('q=Amelia');
  expect(window.history.length).toBe(historyLength);
});

it('sorts by the clicked column when Shift is held', async () => {
  const user = userEvent.setup();
  render(<OrdersTable />);
  await screen.findByText('ORD-20001');
  await user.click(screen.getByRole('button', { name: 'Total' }));
  await user.keyboard('{Shift>}');
  await user.click(within(screen.getByRole('table')).getByRole('button', { name: 'Created' }));
  await user.keyboard('{/Shift}');
  expect(new URLSearchParams(window.location.search).get('sort')).toBe('created');
});

it('lets phone users choose a server-side sort and restores it from the URL', async () => {
  useMobileLayout();
  window.history.replaceState({}, '', '/?sort=created&dir=desc');
  const user = userEvent.setup();
  render(<OrdersTable />);
  const sort = screen.getByRole('combobox', { name: 'Sort orders' });
  await waitFor(() => expect(sort).toHaveValue('Created: newest first'));
  await user.click(sort);
  await user.click(screen.getByRole('option', { name: 'Total: highest first' }));
  expect(new URLSearchParams(window.location.search).get('sort')).toBe('total');
  expect(new URLSearchParams(window.location.search).get('dir')).toBe('desc');
  expect(sort).toHaveValue('Total: highest first');
});

it('keeps selection across pages and asks for bulk confirmation', async () => {
  useMobileLayout();
  const user = userEvent.setup();
  render(<OrdersTable />);
  await screen.findByText('ORD-20001');
  await user.click(screen.getByRole('checkbox', { name: 'Select order ORD-20001' }));
  expect(
    within(screen.getByRole('region', { name: 'Bulk actions' })).getByText('1 selected')
  ).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Next page' }));
  expect(await screen.findByText('ORD-20021')).toBeVisible();
  expect(screen.getByText('1 selected')).toBeVisible();
  await user.click(screen.getByRole('checkbox', { name: 'Select order ORD-20021' }));
  await user.click(screen.getByRole('button', { name: 'Refund' }));
  expect(within(screen.getByRole('dialog')).getByText(/2 selected orders/)).toBeVisible();
});

it('prevents selecting stale rows while a filter request is pending', async () => {
  useMobileLayout();
  const user = userEvent.setup();
  render(<OrdersTable />);
  await screen.findByText('ORD-20001');
  await user.click(screen.getByRole('combobox', { name: 'Status' }));
  await user.click(screen.getByRole('option', { name: /Paid/ }));
  expect(screen.getByRole('checkbox', { name: 'Select order ORD-20001' })).toBeDisabled();
});

it('preserves selection when browser Back only changes the page', async () => {
  useMobileLayout();
  const user = userEvent.setup();
  render(<OrdersTable />);
  await screen.findByText('ORD-20001');
  await user.click(screen.getByRole('checkbox', { name: 'Select order ORD-20001' }));
  await user.click(screen.getByRole('button', { name: 'Next page' }));
  await screen.findByText('ORD-20021');
  act(() => {
    window.history.replaceState({}, '', '/');
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  expect(await screen.findByText('ORD-20001')).toBeVisible();
  expect(screen.getByText('1 selected')).toBeVisible();
});

it('runs a bulk action once when confirmation is double-clicked', async () => {
  useMobileLayout();
  const user = userEvent.setup();
  render(<OrdersTable />);
  await screen.findByText('ORD-20003');
  await user.click(screen.getByRole('checkbox', { name: 'Select order ORD-20003' }));
  await user.click(
    within(screen.getByRole('region', { name: 'Bulk actions' })).getByRole('button', {
      name: 'Refund',
    })
  );
  await user.dblClick(within(screen.getByRole('dialog')).getByRole('button', { name: 'Refund' }));
  expect(await screen.findByRole('status')).toHaveTextContent('1 refunded · 0 skipped');
});

it('keeps the confirmation open during a pending bulk action', async () => {
  useMobileLayout();
  const user = userEvent.setup();
  render(<OrdersTable />);
  await screen.findByText('ORD-20008');
  await user.click(screen.getByRole('checkbox', { name: 'Select order ORD-20008' }));
  await user.click(
    within(screen.getByRole('region', { name: 'Bulk actions' })).getByRole('button', {
      name: 'Refund',
    })
  );
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Refund' }));
  await user.keyboard('{Escape}');
  expect(screen.getByRole('dialog')).toBeInTheDocument();
  expect(await screen.findByRole('status')).toHaveTextContent('1 refunded · 0 skipped');
});

it('returns from an out-of-range URL page to the last available page', async () => {
  resetOrderRequests();
  window.history.replaceState({}, '', '/?status=paid&page=999&size=100');
  render(<OrdersTable />);
  await waitFor(() =>
    expect(new URLSearchParams(window.location.search).get('page')).not.toBe('999')
  );
  await waitFor(() => expect(screen.getAllByText(/ORD-\d+/).length).toBeGreaterThan(0));
});

it('shows a failed request and reloads orders on Retry', async () => {
  resetOrderRequests();
  const query: OrderQuery = {
    page: 0,
    pageSize: 20,
    sort: null,
    desc: false,
    status: null,
    from: null,
    to: null,
    search: '',
  };
  await Promise.all(Array.from({ length: 14 }, () => queryOrders(query)));
  const user = userEvent.setup();
  render(<OrdersTable />);
  expect(await screen.findByRole('alert')).toHaveTextContent('The order service did not respond');
  await user.click(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByText('ORD-20001')).toBeVisible();
  await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
});
