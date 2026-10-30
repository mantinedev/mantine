import dayjs from 'dayjs';
import { useMemo, useRef, useState } from 'react';
import { IconAlertTriangle } from '@tabler/icons-react';
import { ActionBar, Alert, Button, Group, Switch, Text, useModal } from '@mantine/core';
import { DataGrid, DataGridColumnDef, useDataGrid } from '@mantine/data-grid';
import { notifications } from '@mantine/notifications';
import {
  EDITABLE_FIELDS,
  EditableField,
  hasChanges,
  isLowStock,
  LockedProductsError,
  Product,
  PRODUCTS,
  saveProducts as defaultSaveProducts,
} from './inventory-data';
import {
  LockedSkusContext,
  NameCell,
  PriceEditor,
  SkuCell,
  unitPriceError,
  WarehouseEditor,
  WholeNumberEditor,
  wholeNumberError,
} from './InventoryCells';
import classes from './InventoryEditor.module.css';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const integer = new Intl.NumberFormat('en-US');

const columns: DataGridColumnDef<Product>[] = [
  {
    accessorKey: 'sku',
    header: 'SKU',
    size: 130,
    minSize: 100,
    enableGlobalFilter: true,
    meta: { disableEditing: true },
    cell: ({ row }) => <SkuCell product={row.original} />,
  },
  {
    accessorKey: 'name',
    header: 'Name',
    size: 300,
    minSize: 160,
    enableSorting: true,
    enableGlobalFilter: true,
    meta: { disableEditing: true },
    cell: ({ row }) => <NameCell product={row.original} />,
  },
  { accessorKey: 'category', header: 'Category', size: 140, meta: { disableEditing: true } },
  {
    accessorKey: 'warehouse',
    header: 'Warehouse',
    size: 180,
    meta: { editComponent: (props) => <WarehouseEditor {...props} /> },
  },
  {
    accessorKey: 'stock',
    header: 'Stock',
    size: 120,
    enableSorting: true,
    sortDescFirst: false,
    cell: ({ getValue }) => integer.format(getValue<number>()),
    meta: {
      align: 'end',
      editComponent: (props) => <WholeNumberEditor {...props} />,
      validate: wholeNumberError('stock'),
    },
  },
  {
    accessorKey: 'reorderLevel',
    header: 'Reorder level',
    size: 140,
    cell: ({ getValue }) => integer.format(getValue<number>()),
    meta: {
      align: 'end',
      editComponent: (props) => <WholeNumberEditor {...props} />,
      validate: wholeNumberError('reorder level'),
    },
  },
  {
    accessorKey: 'unitPrice',
    header: 'Unit price',
    size: 130,
    enableSorting: true,
    sortDescFirst: false,
    cell: ({ getValue }) => currency.format(getValue<number>()),
    meta: {
      align: 'end',
      editComponent: (props) => <PriceEditor {...props} />,
      validate: unitPriceError,
    },
  },
  {
    accessorKey: 'lastCounted',
    header: 'Last counted',
    size: 150,
    cell: ({ getValue }) => dayjs(getValue<string>()).format('MMM D, YYYY'),
    meta: { disableEditing: true },
  },
  {
    // Never shown: holds the "Low stock only" filter
    id: 'lowStock',
    accessorFn: (product) => isLowStock(product),
    filterFn: 'equals',
    enableHiding: false,
    meta: { disableEditing: true, disableExport: true },
  },
];

interface InventoryState {
  products: Product[];
  saved: Record<string, Product>;
}

function createState(products: Product[]): InventoryState {
  return { products, saved: Object.fromEntries(products.map((product) => [product.sku, product])) };
}

function pluralize(count: number, word: string) {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

function DiscardConfirmation({
  count,
  onConfirm,
  onCancel,
}: {
  count: number;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <>
      <Text size="sm">
        Changes to {pluralize(count, 'product')} will be lost. The table returns to the last saved
        values.
      </Text>
      <Group justify="flex-end" mt="lg">
        <Button variant="default" onClick={onCancel}>
          Keep editing
        </Button>
        <Button color="red" onClick={onConfirm}>
          Discard changes
        </Button>
      </Group>
    </>
  );
}

export interface InventoryEditorProps {
  initialProducts?: Product[];
  saveProducts?: (products: Product[]) => Promise<void>;
}

export function InventoryEditor({
  initialProducts = PRODUCTS,
  saveProducts = defaultSaveProducts,
}: InventoryEditorProps) {
  const [inventory, setInventory] = useState(() => createState(initialProducts));
  const [lockedSkus, setLockedSkus] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const modal = useModal();

  const changedProducts = useMemo(
    () => inventory.products.filter((product) => hasChanges(product, inventory.saved[product.sku])),
    [inventory]
  );
  const changedCount = changedProducts.length;

  // The bar keeps its last text while it fades out after a save or a discard
  const lastChangedCount = useRef(changedCount);
  if (changedCount > 0) {
    lastChangedCount.current = changedCount;
  }

  const store = useDataGrid({
    data: inventory.products,
    columns,
    getRowId: (product) => product.sku,
    editingMode: 'cell',
    onEditSave: ({ newRow }) => {
      setInventory((current) => ({
        ...current,
        products: current.products.map((product) =>
          product.sku === newRow.sku ? newRow : product
        ),
      }));
    },
    getCellStatus: ({ row, columnId }) => {
      const saved = inventory.saved[row.id];
      const field = columnId as EditableField;
      if (!saved || !EDITABLE_FIELDS.includes(field) || row.original[field] === saved[field]) {
        return undefined;
      }
      return lockedSkus.includes(row.id) ? 'invalid' : 'dirty';
    },
    withGlobalFilter: true,
    withColumnResizing: true,
    columnResizeMode: 'onChange',
    withColumnPinning: true,
    withColumnVisibility: true,
    pageSize: 25,
    autoResetPageIndex: false,
    tableOptions: {
      defaultColumn: { enableGlobalFilter: false },
      initialState: {
        columnPinning: { start: ['sku', 'name'], end: [] },
        columnVisibility: { lowStock: false },
      },
    },
  });

  const lowStockOnly = store.getColumnFilterValue('lowStock') === true;

  const handleSave = async () => {
    const batch = changedProducts;
    setSaving(true);
    try {
      await saveProducts(batch);
      setInventory((current) => ({
        ...current,
        saved: {
          ...current.saved,
          ...Object.fromEntries(batch.map((product) => [product.sku, product])),
        },
      }));
      setLockedSkus([]);
      notifications.show({
        title: 'Changes saved',
        message: `${pluralize(batch.length, 'product')} saved`,
      });
    } catch (error) {
      if (error instanceof LockedProductsError) {
        setLockedSkus(error.skus);
      } else {
        notifications.show({
          color: 'red',
          title: 'Could not save changes',
          message: 'Nothing was saved, try again in a moment',
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const discardChanges = () => {
    store.table.cancelEditing();
    setInventory((current) => ({
      ...current,
      products: current.products.map((product) => current.saved[product.sku]),
    }));
    setLockedSkus([]);
    modal.close();
  };

  const confirmDiscard = () => {
    modal.open({
      title: 'Discard changes',
      children: (
        <DiscardConfirmation
          count={changedCount}
          onConfirm={discardChanges}
          onCancel={modal.close}
        />
      ),
    });
  };

  return (
    <LockedSkusContext value={lockedSkus}>
      {lockedSkus.length > 0 && (
        <Alert color="red" title="Nothing was saved" mb="md">
          {lockedSkus.join(', ')} {lockedSkus.length === 1 ? 'is' : 'are'} locked for an ongoing
          count and marked in the table. Undo their changes or save again after the count; your
          other changes are still pending.
        </Alert>
      )}

      <DataGrid
        store={store}
        highlightOnHover
        emptyState={({ isFiltered }) =>
          isFiltered ? 'No products match the search or filter' : 'No products in the inventory'
        }
      >
        <DataGrid.Toolbar>
          <DataGrid.GlobalFilter placeholder="Search by SKU or name" />
          <Switch
            label="Low stock only"
            size={store.getControlSize()}
            checked={lowStockOnly}
            onChange={(event) =>
              store.setColumnFilter('lowStock', event.currentTarget.checked || undefined)
            }
          />
          <div className={classes.spacer} />
          <DataGrid.RowCount />
        </DataGrid.Toolbar>
        <DataGrid.Footer pageSizeOptions={[25, 50, 100]} />
      </DataGrid>

      <ActionBar
        opened={changedCount > 0}
        shadow="md"
        aria-label="Unsaved changes actions"
        announcement={`${pluralize(lastChangedCount.current, 'product')} with unsaved changes`}
      >
        <div className={classes.barText}>
          <Text size="sm" fw={500}>
            {pluralize(lastChangedCount.current, 'product')} with unsaved changes
          </Text>
          <Text size="xs" className={classes.leaveWarning}>
            <IconAlertTriangle size={14} className={classes.lowStockIcon} />
            Leaving this page discards them
          </Text>
        </div>
        <ActionBar.Divider />
        <Button variant="default" size="compact-sm" disabled={saving} onClick={confirmDiscard}>
          Discard changes
        </Button>
        <Button size="compact-sm" loading={saving} onClick={handleSave}>
          Save changes
        </Button>
      </ActionBar>
    </LockedSkusContext>
  );
}
