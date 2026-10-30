import { render, screen, userEvent, waitFor, within } from '@test-utils';
import { Notifications, notifications } from '@mantine/notifications';
import { LockedProductsError, Product } from './inventory-data';
import { InventoryEditor } from './InventoryEditor';

const HAMMER: Product = {
  sku: 'INV-1001',
  name: 'Claw hammer',
  category: 'Tools',
  warehouse: 'Berlin Central',
  stock: 40,
  reorderLevel: 10,
  unitPrice: 12.5,
  lastCounted: '2026-09-14',
};

const VALVE: Product = {
  sku: 'INV-1002',
  name: 'Ball valve',
  category: 'Plumbing',
  warehouse: 'Hamburg Port',
  stock: 3,
  reorderLevel: 5,
  unitPrice: 4.2,
  lastCounted: '2026-08-02',
};

const TAPE: Product = {
  sku: 'INV-1003',
  name: 'Masking tape',
  category: 'Paint',
  warehouse: 'Munich South',
  stock: 100,
  reorderLevel: 20,
  unitPrice: 2.99,
  lastCounted: '2026-07-21',
};

const PRODUCTS = [HAMMER, VALVE, TAPE];

function renderEditor(
  saveProducts = jest.fn<Promise<void>, [Product[]]>().mockResolvedValue(undefined)
) {
  render(
    <>
      <Notifications />
      <InventoryEditor initialProducts={PRODUCTS} saveProducts={saveProducts} />
    </>
  );
  return { saveProducts };
}

function getRow(sku: string) {
  const row = screen.getAllByRole('row').find((element) => within(element).queryByText(sku));
  if (!row) {
    throw new Error(`No row for ${sku}`);
  }
  return row;
}

function queryRow(sku: string) {
  return screen.queryAllByRole('row').find((element) => within(element).queryByText(sku));
}

function getCell(sku: string, columnId: string) {
  // Cells have no accessible column name, the grid marks them with their column id
  const cell = getRow(sku).querySelector<HTMLElement>(`[data-column-id="${columnId}"]`);
  if (!cell) {
    throw new Error(`No ${columnId} cell for ${sku}`);
  }
  return cell;
}

function bodySkus() {
  return screen
    .getAllByRole('row')
    .map((row) => row.querySelector('td[data-column-id="sku"]')?.textContent)
    .filter(Boolean);
}

async function startEditing(
  user: ReturnType<typeof userEvent.setup>,
  sku: string,
  columnId: string,
  label: string
) {
  await user.dblClick(getCell(sku, columnId));
  return screen.findByRole('textbox', { name: `${label} of ${sku}` });
}

async function editNumber(
  user: ReturnType<typeof userEvent.setup>,
  sku: string,
  columnId: string,
  label: string,
  value: string
) {
  const input = await startEditing(user, sku, columnId, label);
  await user.clear(input);
  await user.type(input, `${value}{Enter}`);
}

function getActionBar() {
  return screen.getByRole('group', { name: 'Unsaved changes actions' });
}

afterEach(() => {
  notifications.clean();
});

describe('table', () => {
  it('keeps SKU and name pinned to the left', () => {
    renderEditor();
    expect(getCell(HAMMER.sku, 'sku')).toHaveAttribute('data-pinned', 'start');
    expect(getCell(HAMMER.sku, 'name')).toHaveAttribute('data-pinned', 'start');
    expect(getCell(HAMMER.sku, 'warehouse')).not.toHaveAttribute('data-pinned');
  });

  it('right-aligns stock, reorder level and unit price', () => {
    renderEditor();
    for (const columnId of ['stock', 'reorderLevel', 'unitPrice']) {
      expect(getCell(HAMMER.sku, columnId)).toHaveAttribute('data-align', 'end');
    }
  });

  it('formats the unit price and the last counted date', () => {
    renderEditor();
    expect(getCell(HAMMER.sku, 'unitPrice')).toHaveTextContent('$12.50');
    expect(getCell(HAMMER.sku, 'lastCounted')).toHaveTextContent('Sep 14, 2026');
  });

  it('does not open an editor for SKU, name and last counted date', async () => {
    const user = userEvent.setup();
    renderEditor();
    for (const columnId of ['sku', 'name', 'lastCounted']) {
      await user.dblClick(getCell(HAMMER.sku, columnId));
      expect(within(getRow(HAMMER.sku)).queryByRole('textbox')).not.toBeInTheDocument();
    }
  });

  it('sorts products by stock', async () => {
    const user = userEvent.setup();
    renderEditor();
    await user.click(screen.getByRole('button', { name: 'Stock' }));
    expect(bodySkus()).toEqual([VALVE.sku, HAMMER.sku, TAPE.sku]);
  });

  it('sorts products by name', async () => {
    const user = userEvent.setup();
    renderEditor();
    await user.click(screen.getByRole('button', { name: 'Name' }));
    expect(bodySkus()).toEqual([VALVE.sku, HAMMER.sku, TAPE.sku]);
  });

  it('sorts products by unit price', async () => {
    const user = userEvent.setup();
    renderEditor();
    await user.click(screen.getByRole('button', { name: 'Unit price' }));
    expect(bodySkus()).toEqual([TAPE.sku, VALVE.sku, HAMMER.sku]);
  });
});

describe('search and low stock filter', () => {
  it('finds a product by SKU', async () => {
    const user = userEvent.setup();
    renderEditor();
    await user.type(screen.getByPlaceholderText('Search by SKU or name'), '1003');
    expect(bodySkus()).toEqual([TAPE.sku]);
  });

  it('finds a product by name', async () => {
    const user = userEvent.setup();
    renderEditor();
    await user.type(screen.getByPlaceholderText('Search by SKU or name'), 'hammer');
    expect(bodySkus()).toEqual([HAMMER.sku]);
  });

  it('does not match other columns', async () => {
    const user = userEvent.setup();
    renderEditor();
    await user.type(screen.getByPlaceholderText('Search by SKU or name'), 'Plumbing');
    expect(bodySkus()).toEqual([]);
  });

  it('marks products whose stock is at or below the reorder level', () => {
    renderEditor();
    expect(within(getRow(VALVE.sku)).getByText('Low stock')).toBeInTheDocument();
    expect(within(getRow(HAMMER.sku)).queryByText('Low stock')).not.toBeInTheDocument();
  });

  it('marks a product as low stock when its stock is lowered to the reorder level', async () => {
    const user = userEvent.setup();
    renderEditor();
    await editNumber(user, HAMMER.sku, 'stock', 'Stock', '10');
    expect(within(getRow(HAMMER.sku)).getByText('Low stock')).toBeInTheDocument();
  });

  it('keeps the low stock mark visible while the stock cell is edited', async () => {
    const user = userEvent.setup();
    renderEditor();
    await startEditing(user, VALVE.sku, 'stock', 'Stock');
    expect(within(getRow(VALVE.sku)).getByText('Low stock')).toBeInTheDocument();
  });

  it('shows only low stock products when the filter is on', async () => {
    const user = userEvent.setup();
    renderEditor();
    await user.click(screen.getByRole('switch', { name: 'Low stock only' }));
    expect(bodySkus()).toEqual([VALVE.sku]);
  });

  it('hides a product from the low stock filter once its stock is raised', async () => {
    const user = userEvent.setup();
    renderEditor();
    await user.click(screen.getByRole('switch', { name: 'Low stock only' }));
    await editNumber(user, VALVE.sku, 'stock', 'Stock', '20');
    expect(queryRow(VALVE.sku)).toBeUndefined();
  });
});

describe('editing', () => {
  it('commits a stock edit with Enter', async () => {
    const user = userEvent.setup();
    renderEditor();
    await editNumber(user, HAMMER.sku, 'stock', 'Stock', '25');
    expect(
      screen.queryByRole('textbox', { name: `Stock of ${HAMMER.sku}` })
    ).not.toBeInTheDocument();
    expect(getCell(HAMMER.sku, 'stock')).toHaveTextContent('25');
  });

  it('commits an edit when the cell loses focus', async () => {
    const user = userEvent.setup();
    renderEditor();
    const input = await startEditing(user, HAMMER.sku, 'reorderLevel', 'Reorder level');
    await user.clear(input);
    await user.type(input, '15');
    await user.click(screen.getByPlaceholderText('Search by SKU or name'));
    expect(getCell(HAMMER.sku, 'reorderLevel')).toHaveTextContent('15');
  });

  it('cancels an edit with Escape', async () => {
    const user = userEvent.setup();
    renderEditor();
    const input = await startEditing(user, HAMMER.sku, 'stock', 'Stock');
    await user.clear(input);
    await user.type(input, '7{Escape}');
    expect(getCell(HAMMER.sku, 'stock')).toHaveTextContent('40');
  });

  it('commits a unit price with two decimals', async () => {
    const user = userEvent.setup();
    renderEditor();
    await editNumber(user, HAMMER.sku, 'unitPrice', 'Unit price', '13.75');
    expect(getCell(HAMMER.sku, 'unitPrice')).toHaveTextContent('$13.75');
  });

  it('changes the warehouse with a select', async () => {
    const user = userEvent.setup();
    renderEditor();
    await user.dblClick(getCell(HAMMER.sku, 'warehouse'));
    await user.click(await screen.findByRole('option', { name: 'Leipzig East' }));
    expect(getCell(HAMMER.sku, 'warehouse')).toHaveTextContent('Leipzig East');
  });

  it('shows an error at the cell when the stock is empty', async () => {
    const user = userEvent.setup();
    renderEditor();
    await editNumber(user, HAMMER.sku, 'stock', 'Stock', '');
    expect(screen.getByText('Enter the stock')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: `Stock of ${HAMMER.sku}` })).toBeInTheDocument();
  });

  it('shows an error at the cell when the unit price is 0', async () => {
    const user = userEvent.setup();
    renderEditor();
    await editNumber(user, HAMMER.sku, 'unitPrice', 'Unit price', '0');
    expect(screen.getByText('Unit price must be above 0')).toBeInTheDocument();
  });

  it('does not accept a negative stock', async () => {
    const user = userEvent.setup();
    renderEditor();
    await editNumber(user, HAMMER.sku, 'stock', 'Stock', '-5');
    expect(getCell(HAMMER.sku, 'stock')).toHaveTextContent('5');
    expect(getCell(HAMMER.sku, 'stock')).not.toHaveTextContent('-');
  });

  it('keeps the saved value when an invalid edit is cancelled', async () => {
    const user = userEvent.setup();
    renderEditor();
    await editNumber(user, HAMMER.sku, 'unitPrice', 'Unit price', '0');
    await user.keyboard('{Escape}');
    expect(getCell(HAMMER.sku, 'unitPrice')).toHaveTextContent('$12.50');
  });
});

describe('unsaved changes', () => {
  it('marks a changed cell', async () => {
    const user = userEvent.setup();
    renderEditor();
    await editNumber(user, HAMMER.sku, 'stock', 'Stock', '25');
    expect(getCell(HAMMER.sku, 'stock')).toHaveAttribute('data-dirty');
    expect(getCell(HAMMER.sku, 'unitPrice')).not.toHaveAttribute('data-dirty');
  });

  it('removes the mark when the original value is restored', async () => {
    const user = userEvent.setup();
    renderEditor();
    await editNumber(user, HAMMER.sku, 'stock', 'Stock', '25');
    await editNumber(user, HAMMER.sku, 'stock', 'Stock', '40');
    expect(getCell(HAMMER.sku, 'stock')).not.toHaveAttribute('data-dirty');
  });

  it('counts products, not cells, with unsaved changes', async () => {
    const user = userEvent.setup();
    renderEditor();
    await editNumber(user, HAMMER.sku, 'stock', 'Stock', '25');
    await editNumber(user, HAMMER.sku, 'unitPrice', 'Unit price', '11');
    await editNumber(user, VALVE.sku, 'stock', 'Stock', '8');
    expect(within(getActionBar()).getByText('2 products with unsaved changes')).toBeInTheDocument();
  });

  it('shows no save actions without changes', () => {
    renderEditor();
    expect(screen.queryByRole('button', { name: 'Save changes' })).not.toBeInTheDocument();
  });

  it('warns next to the save button that leaving the page discards the changes', async () => {
    const user = userEvent.setup();
    renderEditor();
    await editNumber(user, HAMMER.sku, 'stock', 'Stock', '25');
    expect(within(getActionBar()).getByText('Leaving this page discards them')).toBeInTheDocument();
  });
});

describe('saving', () => {
  it('sends only the changed products', async () => {
    const user = userEvent.setup();
    const { saveProducts } = renderEditor();
    await editNumber(user, HAMMER.sku, 'stock', 'Stock', '25');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(saveProducts).toHaveBeenCalledWith([{ ...HAMMER, stock: 25 }]);
  });

  it('shows a notification with the number of saved products', async () => {
    const user = userEvent.setup();
    renderEditor();
    await editNumber(user, HAMMER.sku, 'stock', 'Stock', '25');
    await editNumber(user, TAPE.sku, 'unitPrice', 'Unit price', '3.49');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(await screen.findByText('2 products saved')).toBeInTheDocument();
  });

  it('clears the change marks after saving', async () => {
    const user = userEvent.setup();
    renderEditor();
    await editNumber(user, HAMMER.sku, 'stock', 'Stock', '25');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(getCell(HAMMER.sku, 'stock')).not.toHaveAttribute('data-dirty'));
    expect(getCell(HAMMER.sku, 'stock')).toHaveTextContent('25');
  });

  describe('rejected because of locked products', () => {
    const rejectTape = () =>
      jest.fn<Promise<void>, [Product[]]>().mockRejectedValue(new LockedProductsError([TAPE.sku]));

    async function editAndSave(user: ReturnType<typeof userEvent.setup>) {
      await editNumber(user, HAMMER.sku, 'stock', 'Stock', '25');
      await editNumber(user, TAPE.sku, 'stock', 'Stock', '90');
      await user.click(screen.getByRole('button', { name: 'Save changes' }));
      await screen.findByText('Nothing was saved');
    }

    it('points out the locked product in the table', async () => {
      const user = userEvent.setup();
      renderEditor(rejectTape());
      await editAndSave(user);
      expect(
        within(getRow(TAPE.sku)).getByRole('img', { name: 'Locked for an ongoing count' })
      ).toBeInTheDocument();
      expect(
        within(getRow(HAMMER.sku)).queryByRole('img', { name: 'Locked for an ongoing count' })
      ).not.toBeInTheDocument();
    });

    it('marks the changed cells of the locked product as invalid', async () => {
      const user = userEvent.setup();
      renderEditor(rejectTape());
      await editAndSave(user);
      expect(getCell(TAPE.sku, 'stock')).toHaveAttribute('data-invalid');
    });

    it('keeps the other changes pending', async () => {
      const user = userEvent.setup();
      renderEditor(rejectTape());
      await editAndSave(user);
      expect(
        within(getActionBar()).getByText('2 products with unsaved changes')
      ).toBeInTheDocument();
      expect(getCell(HAMMER.sku, 'stock')).toHaveAttribute('data-dirty');
    });

    it('shows no saved notification', async () => {
      const user = userEvent.setup();
      renderEditor(rejectTape());
      await editAndSave(user);
      expect(screen.queryByText('Changes saved')).not.toBeInTheDocument();
    });
  });
});

describe('discarding', () => {
  async function editAndDiscard(user: ReturnType<typeof userEvent.setup>) {
    await editNumber(user, HAMMER.sku, 'stock', 'Stock', '25');
    await user.click(screen.getByRole('button', { name: 'Discard changes' }));
    return screen.getByRole('dialog');
  }

  it('restores the original values after confirmation', async () => {
    const user = userEvent.setup();
    renderEditor();
    const dialog = await editAndDiscard(user);
    await user.click(within(dialog).getByRole('button', { name: 'Discard changes' }));
    expect(getCell(HAMMER.sku, 'stock')).toHaveTextContent('40');
    expect(getCell(HAMMER.sku, 'stock')).not.toHaveAttribute('data-dirty');
  });

  it('keeps the changes when the confirmation is cancelled', async () => {
    const user = userEvent.setup();
    renderEditor();
    const dialog = await editAndDiscard(user);
    await user.click(within(dialog).getByRole('button', { name: 'Keep editing' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(getCell(HAMMER.sku, 'stock')).toHaveTextContent('25');
  });
});
