import { act, cleanup, render, screen, userEvent, waitFor, within } from '@test-utils';
import { Notifications, notifications } from '@mantine/notifications';
import {
  generateProducts,
  InventoryLockedError,
  mockSaveProducts,
  Product,
} from './inventory-data';
import { InventoryEditor } from './InventoryEditor';

const FIXTURES = generateProducts(20);

function showInventory(saveProducts = mockSaveProducts) {
  return render(
    <>
      <Notifications />
      <InventoryEditor initialProducts={FIXTURES} saveProducts={saveProducts} />
    </>
  );
}

function row(sku: string) {
  return within(screen.getByRole('table')).getByRole('row', { name: new RegExp(sku) });
}

function usePhoneLayout() {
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

async function editStock(user: ReturnType<typeof userEvent.setup>, sku: string, value: string) {
  const stock = FIXTURES.find((product) => product.sku === sku)!.stock;
  await user.dblClick(
    within(row(sku)).getByRole('cell', { name: new RegExp(`^${stock}( Low stock)?$`, 'i') })
  );
  const input = screen.getByRole('textbox', { name: `${sku} Stock` });
  await user.clear(input);
  await user.type(input, value);
  await user.keyboard('{Enter}');
}

afterEach(() => {
  act(() => notifications.clean());
  cleanup();
  jest.restoreAllMocks();
});

it('shows a paged grid with pinned identifiers and a stock marker', () => {
  showInventory();
  expect(screen.getByText('20 of 20 products')).toBeInTheDocument();
  expect(screen.getByText('INV-1001')).toBeInTheDocument();
  expect(within(row('INV-1001')).getByText('Low stock')).toBeVisible();
  expect(within(row('INV-1003')).queryByText('Low stock')).not.toBeInTheDocument();
});

it('keeps the low-stock badge beside the product name while stock is edited', async () => {
  const user = userEvent.setup();
  showInventory();
  const product = row('INV-1001');
  const name = within(product).getByRole('cell', { name: /Canvas storage bin 1.*Low stock/ });
  expect(within(name).getByText('Low stock')).toBeVisible();
  const stock = within(product).getByRole('cell', { name: '0' });
  expect(within(stock).queryByText('Low stock')).not.toBeInTheDocument();
  await user.dblClick(stock);
  expect(within(name).getByText('Low stock')).toBeVisible();
  expect(screen.getByRole('textbox', { name: 'INV-1001 Stock' })).toBeVisible();
});

it('applies a stock correction with Enter and counts one pending product', async () => {
  const user = userEvent.setup();
  showInventory();
  await editStock(user, 'INV-1003', '2');
  expect(within(row('INV-1003')).getByText('2')).toBeVisible();
  expect(screen.getByText('1 product with unsaved changes')).toBeVisible();
  expect(within(row('INV-1003')).getByText('Low stock')).toBeVisible();
});

it('opens an editor on double-click but not on a single click', async () => {
  const user = userEvent.setup();
  showInventory();
  const stock = within(row('INV-1003')).getByRole('cell', { name: '34' });
  await user.click(stock);
  expect(screen.queryByRole('textbox', { name: 'INV-1003 Stock' })).not.toBeInTheDocument();
  await user.dblClick(stock);
  expect(screen.getByRole('textbox', { name: 'INV-1003 Stock' })).toBeVisible();
});

it('commits a valid cell when focus leaves it', async () => {
  const user = userEvent.setup();
  showInventory();
  await user.dblClick(within(row('INV-1003')).getByRole('cell', { name: '34' }));
  const stock = screen.getByRole('textbox', { name: 'INV-1003 Stock' });
  await user.clear(stock);
  await user.type(stock, '3');
  await user.click(screen.getByRole('textbox', { name: 'Find a product' }));
  expect(within(row('INV-1003')).getByText('3')).toBeVisible();
  expect(screen.getByText('1 product with unsaved changes')).toBeVisible();
});

it('changes warehouse through the inline picker and commits on blur', async () => {
  const user = userEvent.setup();
  showInventory();
  await user.dblClick(within(row('INV-1003')).getByRole('cell', { name: 'East depot' }));
  await user.click(screen.getByRole('combobox', { name: 'INV-1003 warehouse' }));
  await user.click(screen.getByRole('option', { name: 'North hub' }));
  await user.click(screen.getByRole('textbox', { name: 'Find a product' }));
  expect(within(row('INV-1003')).getByRole('cell', { name: 'North hub' })).toBeVisible();
  expect(screen.getByText('1 product with unsaved changes')).toBeVisible();
});

it('rejects invalid stock in the cell without accepting a change', async () => {
  const user = userEvent.setup();
  showInventory();
  await editStock(user, 'INV-1003', '-1');
  expect(screen.getByText('Enter a whole number of 0 or more')).toBeVisible();
  expect(screen.getByRole('textbox', { name: 'INV-1003 Stock' })).toBeVisible();
  expect(screen.getByText('0 products with unsaved changes')).toBeVisible();
});

it('rejects a unit price with more than two decimal places', async () => {
  const user = userEvent.setup();
  showInventory();
  await user.dblClick(within(row('INV-1003')).getByRole('cell', { name: '$9.24' }));
  const price = screen.getByRole('textbox', { name: 'INV-1003 Unit price' });
  await user.clear(price);
  await user.type(price, '9.245');
  await user.keyboard('{Enter}');
  expect(screen.getByText('Use at most 2 decimal places')).toBeVisible();
});

it('accepts a price ending in zero on Enter and saves it as a number', async () => {
  const user = userEvent.setup();
  const save = jest.fn<Promise<void>, [Product[]]>().mockResolvedValue(undefined);
  showInventory(save);
  await user.dblClick(within(row('INV-1003')).getByRole('cell', { name: '$9.24' }));
  const price = screen.getByRole('textbox', { name: 'INV-1003 Unit price' });
  await user.clear(price);
  await user.type(price, '9.20');
  await user.keyboard('{Enter}');
  expect(within(row('INV-1003')).getByRole('cell', { name: '$9.20' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Save changes' }));
  await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
  expect(save.mock.calls[0][0][0].unitPrice).toBe(9.2);
});

it('cancels an edit with Escape', async () => {
  const user = userEvent.setup();
  showInventory();
  await user.dblClick(within(row('INV-1003')).getByRole('cell', { name: '$9.24' }));
  await user.keyboard('{Escape}');
  expect(within(row('INV-1003')).getByRole('cell', { name: '$9.24' })).toBeVisible();
  expect(screen.getByText('0 products with unsaved changes')).toBeVisible();
});

it('sends only changed products and clears pending markers after a save', async () => {
  const user = userEvent.setup();
  const save = jest.fn<Promise<void>, [Product[]]>().mockResolvedValue(undefined);
  showInventory(save);
  await editStock(user, 'INV-1003', '2');
  await editStock(user, 'INV-1004', '3');
  await user.click(screen.getByRole('button', { name: 'Save changes' }));
  await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
  expect(save.mock.calls[0][0].map((product: { sku: string }) => product.sku)).toEqual([
    'INV-1003',
    'INV-1004',
  ]);
  expect(await screen.findByText('2 products saved')).toBeVisible();
  expect(screen.getByText('0 products with unsaved changes')).toBeVisible();
});

it('includes a focused valid edit when saving an existing batch', async () => {
  const user = userEvent.setup();
  const save = jest.fn<Promise<void>, [Product[]]>().mockResolvedValue(undefined);
  showInventory(save);
  await editStock(user, 'INV-1003', '2');
  await user.dblClick(within(row('INV-1004')).getByRole('cell', { name: '51' }));
  const stock = screen.getByRole('textbox', { name: 'INV-1004 Stock' });
  await user.clear(stock);
  await user.type(stock, '3');
  await user.click(screen.getByRole('button', { name: 'Save changes' }));
  await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
  expect(save.mock.calls[0][0].map((product: { sku: string }) => product.sku)).toEqual([
    'INV-1003',
    'INV-1004',
  ]);
});

it('keeps every change pending and points out locked products when a batch is rejected', async () => {
  const user = userEvent.setup();
  const save = jest
    .fn<Promise<void>, [Product[]]>()
    .mockRejectedValue(new InventoryLockedError(['INV-1007']));
  showInventory(save);
  await editStock(user, 'INV-1003', '2');
  await editStock(user, 'INV-1007', '8');
  await user.click(screen.getByRole('button', { name: 'Save changes' }));
  expect(
    await screen.findByRole('alert', { name: 'Save blocked by an ongoing count' })
  ).toHaveTextContent('INV-1007 is locked');
  expect(screen.getByText('2 products with unsaved changes')).toBeVisible();
  expect(within(row('INV-1003')).getByText('2')).toBeVisible();
  expect(within(row('INV-1007')).getByText('8')).toBeVisible();
});

it('reveals locked rows after a failed save even if a search and sort hid them', async () => {
  const user = userEvent.setup();
  showInventory(
    jest.fn<Promise<void>, [Product[]]>().mockRejectedValue(new InventoryLockedError(['INV-1007']))
  );
  await editStock(user, 'INV-1007', '8');
  await user.type(screen.getByRole('textbox', { name: 'Find a product' }), 'INV-1003');
  await user.click(screen.getByRole('button', { name: 'Save changes' }));
  expect(
    await screen.findByRole('alert', { name: 'Save blocked by an ongoing count' })
  ).toBeVisible();
  expect(within(row('INV-1007')).getByText('8')).toBeVisible();
  expect(screen.getByRole('textbox', { name: 'Find a product' })).toHaveValue('');
});

it('restores original values only after confirming discard', async () => {
  const user = userEvent.setup();
  showInventory();
  await editStock(user, 'INV-1003', '2');
  await user.click(screen.getByRole('button', { name: 'Discard changes' }));
  await user.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Keep editing' })
  );
  expect(screen.getByText('1 product with unsaved changes')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Discard changes' }));
  await user.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Discard changes' })
  );
  expect(within(row('INV-1003')).getByRole('cell', { name: '34' })).toBeVisible();
  expect(screen.getByText('0 products with unsaved changes')).toBeVisible();
});

it('searches by SKU and filters low-stock products', async () => {
  const user = userEvent.setup();
  showInventory();
  await user.type(screen.getByRole('textbox', { name: 'Find a product' }), 'INV-1003');
  expect(screen.getByText('1 of 20 products')).toBeVisible();
  await user.click(screen.getByRole('checkbox', { name: /Low stock only/ }));
  expect(screen.getByText('0 of 20 products')).toBeVisible();
});

it('sorts by stock when the column heading is activated', async () => {
  const user = userEvent.setup();
  showInventory();
  await user.click(within(screen.getByRole('table')).getByRole('button', { name: 'Stock' }));
  expect(within(screen.getByRole('table')).getAllByRole('row')[1]).toHaveTextContent('INV-1012');
  await user.click(within(screen.getByRole('table')).getByRole('button', { name: 'Stock' }));
  expect(within(screen.getByRole('table')).getAllByRole('row')[1]).toHaveTextContent('INV-1001');
});

it('edits a phone card and preserves a visible low-stock status', async () => {
  usePhoneLayout();
  const user = userEvent.setup();
  showInventory();
  const card = screen.getAllByRole('listitem')[2];
  await user.click(within(card).getByRole('button', { name: 'Edit' }));
  const stock = within(card).getByRole('textbox', { name: 'Stock' });
  await user.clear(stock);
  await user.type(stock, '2');
  await user.click(within(card).getByRole('button', { name: 'Apply edits' }));
  expect(within(card).getByText('Low stock')).toBeVisible();
  expect(screen.getByText('1 product with unsaved changes')).toBeVisible();
});

it('resets an open phone editor when changes are discarded', async () => {
  usePhoneLayout();
  const user = userEvent.setup();
  showInventory();
  const card = screen.getAllByRole('listitem')[2];
  await user.click(within(card).getByRole('button', { name: 'Edit' }));
  const stock = within(card).getByRole('textbox', { name: 'Stock' });
  await user.clear(stock);
  await user.type(stock, '2');
  await user.click(within(card).getByRole('button', { name: 'Apply edits' }));
  await user.click(within(card).getByRole('button', { name: 'Edit' }));
  await user.click(screen.getByRole('button', { name: 'Discard changes' }));
  await user.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Discard changes' })
  );
  expect(within(card).queryByRole('textbox', { name: 'Stock' })).not.toBeInTheDocument();
  expect(within(card).getByText('34')).toBeVisible();
});

it('keeps an open phone draft while saving other applied changes', async () => {
  usePhoneLayout();
  const user = userEvent.setup();
  showInventory(jest.fn<Promise<void>, [Product[]]>().mockResolvedValue(undefined));
  const first = screen.getAllByRole('listitem')[2];
  await user.click(within(first).getByRole('button', { name: 'Edit' }));
  await user.clear(within(first).getByRole('textbox', { name: 'Stock' }));
  await user.type(within(first).getByRole('textbox', { name: 'Stock' }), '2');
  await user.click(within(first).getByRole('button', { name: 'Apply edits' }));
  const second = screen.getAllByRole('listitem')[3];
  await user.click(within(second).getByRole('button', { name: 'Edit' }));
  await user.clear(within(second).getByRole('textbox', { name: 'Stock' }));
  await user.type(within(second).getByRole('textbox', { name: 'Stock' }), '3');
  await user.click(screen.getByRole('button', { name: 'Save changes' }));
  expect(await screen.findByText('1 product saved')).toBeVisible();
  expect(within(second).getByRole('textbox', { name: 'Stock' })).toHaveValue('3');
  await user.click(within(second).getByRole('button', { name: 'Apply edits' }));
  expect(screen.getByText('1 product with unsaved changes')).toBeVisible();
});

it('offers product, stock, and price sorting on phones', async () => {
  usePhoneLayout();
  const user = userEvent.setup();
  showInventory();
  await user.click(screen.getByRole('combobox', { name: 'Sort products' }));
  await user.click(screen.getByRole('option', { name: 'Stock: highest first' }));
  expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('INV-1012');
});
