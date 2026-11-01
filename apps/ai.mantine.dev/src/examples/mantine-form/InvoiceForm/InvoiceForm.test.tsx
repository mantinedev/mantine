import { act, render, screen, userEvent, waitFor } from '@test-utils';
import { Notifications, notifications } from '@mantine/notifications';
import { InvoiceForm } from './InvoiceForm';

function setup() {
  const onSubmit = jest.fn();
  const user = userEvent.setup();
  render(
    <>
      <Notifications />
      <InvoiceForm onSubmit={onSubmit} />
    </>
  );
  return { user, onSubmit };
}

async function select(user: ReturnType<typeof userEvent.setup>, label: string, option: string) {
  await user.click(screen.getByRole('combobox', { name: label }));
  await user.click(screen.getByRole('option', { name: option }));
}

beforeEach(() => {
  jest.useFakeTimers({
    now: new Date(2026, 10, 1, 12),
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
    ],
  });
});

afterEach(() => {
  act(() => notifications.clean());
  jest.restoreAllMocks();
  jest.useRealTimers();
});

it('starts with the next number, one item and due date 30 days after issue', () => {
  setup();
  expect(screen.getByText('Description').tagName).toBe('DIV');
  expect(screen.getByRole('textbox', { name: 'Invoice number' })).toHaveValue('INV-0042');
  expect(screen.getByRole('textbox', { name: 'Item 1 description' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Remove item 1' })).toBeDisabled();
  expect(screen.getByRole('spinbutton', { name: 'Due date day' })).toHaveValue('01');
});

it('focuses the client and explains missing fields on issue', async () => {
  const { user } = setup();
  await user.click(screen.getByRole('button', { name: 'Issue invoice' }));
  expect(screen.getByText('There is a problem')).toBeInTheDocument();
  expect(screen.getAllByText('Choose a client').length).toBeGreaterThan(0);
  await waitFor(() => expect(screen.getByRole('combobox', { name: 'Client' })).toHaveFocus());
});

it('reveals the saved client billing address', async () => {
  const { user } = setup();
  await select(user, 'Client', 'Acme Studio');
  expect(screen.getByText(/14 Bridge Street/)).toBeInTheDocument();
});

it('duplicates a line below the original and keeps the minimum row', async () => {
  const { user } = setup();
  await user.type(screen.getByRole('textbox', { name: 'Item 1 description' }), 'Design review');
  await user.click(screen.getByRole('button', { name: 'Duplicate item 1' }));
  expect(screen.getByRole('textbox', { name: 'Item 2 description' })).toHaveValue('Design review');
  await user.click(screen.getByRole('button', { name: 'Remove item 1' }));
  expect(screen.getByRole('button', { name: 'Remove item 1' })).toBeDisabled();
});

it('reveals a custom tax rate inside its item', async () => {
  const { user } = setup();
  await select(user, 'Item 1 tax rate', 'Custom');
  expect(screen.getByRole('textbox', { name: 'Item 1 custom tax rate' })).toBeInTheDocument();
});

it('updates live totals for quantity and unit price', async () => {
  const { user } = setup();
  await user.type(screen.getByRole('textbox', { name: 'Item 1 unit price' }), '50');
  expect(screen.getByLabelText('Item 1 amount')).toHaveTextContent('$50.00');
});

it('rounds stored prices and adjustments when switching to yen', async () => {
  const { user, onSubmit } = setup();
  await user.type(screen.getByRole('textbox', { name: 'Item 1 unit price' }), '1.50');
  await user.clear(screen.getByRole('textbox', { name: 'Item 1 quantity' }));
  await user.type(screen.getByRole('textbox', { name: 'Item 1 quantity' }), '3');
  await user.type(screen.getByRole('textbox', { name: 'Shipping' }), '1.50');
  await select(user, 'Discount', 'Fixed amount');
  await user.type(screen.getByRole('textbox', { name: 'Discount value' }), '1.50');
  await select(user, 'Currency', 'JPY');
  expect(screen.getByRole('textbox', { name: 'Item 1 unit price' })).toHaveValue('¥2');
  expect(screen.getByLabelText('Item 1 amount')).toHaveTextContent('¥6');
  await select(user, 'Client', 'Acme Studio');
  await user.click(screen.getByRole('button', { name: 'Save as draft' }));
  expect(onSubmit).toHaveBeenCalledWith(
    expect.objectContaining({
      items: [expect.objectContaining({ unitPrice: 2, amount: 6 })],
      shipping: 2,
      discountValue: 2,
    })
  );
});

it('saves a draft despite incomplete line items', async () => {
  const { user, onSubmit } = setup();
  await select(user, 'Client', 'Acme Studio');
  await user.click(screen.getByRole('button', { name: 'Save as draft' }));
  expect(onSubmit).toHaveBeenCalledWith(
    expect.objectContaining({ status: 'draft', invoiceNumber: 'INV-0042' })
  );
  expect(screen.getByText('Invoice JSON')).toBeInTheDocument();
});

it('issues a valid invoice in minor units without clearing the form', async () => {
  const { user, onSubmit } = setup();
  await select(user, 'Client', 'Acme Studio');
  await user.type(screen.getByRole('textbox', { name: 'Item 1 description' }), 'Audit');
  await user.type(screen.getByRole('textbox', { name: 'Item 1 unit price' }), '125');
  await user.click(screen.getByRole('checkbox', { name: 'Card' }));
  await user.click(screen.getByRole('button', { name: 'Issue invoice' }));
  expect(onSubmit).toHaveBeenCalledWith(
    expect.objectContaining({
      status: 'issued',
      items: [expect.objectContaining({ unitPrice: 12500, amount: 12500 })],
    })
  );
  expect(screen.getByRole('textbox', { name: 'Item 1 description' })).toHaveValue('Audit');
});

it('shows a warning but permits an invoice with zero total', async () => {
  const { user, onSubmit } = setup();
  await select(user, 'Client', 'Acme Studio');
  await user.type(screen.getByRole('textbox', { name: 'Item 1 description' }), 'Complimentary');
  await user.type(screen.getByRole('textbox', { name: 'Item 1 unit price' }), '0');
  await user.click(screen.getByRole('checkbox', { name: 'Card' }));
  expect(screen.getByText(/Total due is zero or negative/)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Issue invoice' }));
  expect(onSubmit).toHaveBeenCalledWith(
    expect.objectContaining({ totals: expect.objectContaining({ total: 0 }) })
  );
});

it('sets the due date when payment terms change', async () => {
  const { user } = setup();
  await select(user, 'Payment terms', 'Net 15');
  expect(screen.getByRole('spinbutton', { name: 'Due date day' })).toHaveValue('16');
  expect(screen.getByRole('spinbutton', { name: 'Due date month' })).toHaveValue('11');
});

it('restores the previously entered custom term when selected again', async () => {
  const { user } = setup();
  await select(user, 'Payment terms', 'Custom');
  await user.type(screen.getByRole('textbox', { name: 'Custom payment days' }), '10');
  expect(screen.getByRole('spinbutton', { name: 'Due date day' })).toHaveValue('11');
  await select(user, 'Payment terms', 'Net 15');
  expect(screen.getByRole('spinbutton', { name: 'Due date day' })).toHaveValue('16');
  await select(user, 'Payment terms', 'Custom');
  expect(screen.getByRole('textbox', { name: 'Custom payment days' })).toHaveValue('10');
  expect(screen.getByRole('spinbutton', { name: 'Due date day' })).toHaveValue('11');
});

it('moves the linked due date after clearing and re-entering the issue date', async () => {
  const { user } = setup();
  const issueDay = screen.getByRole('spinbutton', { name: 'Issue date day' });
  await user.clear(issueDay);
  expect(screen.getByRole('spinbutton', { name: 'Due date day' })).toHaveValue('01');
  await user.type(issueDay, '05');
  expect(screen.getByRole('spinbutton', { name: 'Due date day' })).toHaveValue('05');
  expect(screen.getByRole('spinbutton', { name: 'Due date month' })).toHaveValue('12');
});

it('reorders line items with the keyboard and retains their descriptions', async () => {
  const { user } = setup();
  await user.type(screen.getByRole('textbox', { name: 'Item 1 description' }), 'First');
  await user.click(screen.getByRole('button', { name: 'Add line item' }));
  await user.type(screen.getByRole('textbox', { name: 'Item 2 description' }), 'Second');
  const rect = jest
    .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
    .mockImplementation(function (this: HTMLElement) {
      const handle = this.querySelector?.('[aria-label^="Reorder item"]');
      if (this.style.position === 'relative' && handle) {
        const index = Number(handle.getAttribute('aria-label')?.at(-1));
        return DOMRect.fromRect({ x: 0, y: index * 100, width: 600, height: 80 });
      }
      return DOMRect.fromRect({ x: 0, y: 0, width: 600, height: 40 });
    });
  try {
    screen.getByRole('button', { name: 'Reorder item 1' }).focus();
    await user.keyboard('{Enter}');
    await act(async () => {});
    await user.keyboard('{ArrowDown}');
    await act(async () => {});
    await user.keyboard('{Enter}');
    await waitFor(() =>
      expect(screen.getByRole('textbox', { name: 'Item 1 description' })).toHaveValue('Second')
    );
    expect(screen.getByRole('textbox', { name: 'Item 2 description' })).toHaveValue('First');
  } finally {
    rect.mockRestore();
  }
});
