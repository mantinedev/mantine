import { useCallback, useMemo, useState } from 'react';
import type { RowSelectionState, SortingState } from '@tanstack/react-table';
import {
  Alert,
  Badge,
  Button,
  Checkbox,
  Group,
  NumberInput,
  Select,
  Stack,
  Text,
  TextInput,
  useModal,
} from '@mantine/core';
import {
  DataGrid,
  type DataGridColumnDef,
  type DataGridEditComponentProps,
  useDataGrid,
} from '@mantine/data-grid';
import { useMediaQuery } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import {
  generateProducts,
  InventoryLockedError,
  isLowStock,
  mockSaveProducts,
  normalizeProductNumbers,
  type EditableField,
  type Product,
  validateField,
  WAREHOUSES,
} from './inventory-data';
import classes from './InventoryEditor.module.css';

const INITIAL_PRODUCTS = generateProducts();
const FIELDS: EditableField[] = ['warehouse', 'stock', 'reorderLevel', 'unitPrice'];
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const GRID_CLASS_NAMES = { td: classes.gridCell };
const NUMBER_EDITOR_CLASS_NAMES = { input: classes.numberEditorInput };
const SORT_OPTIONS = [
  { value: 'default', label: 'SKU order' },
  { value: 'name:asc', label: 'Product name: A–Z' },
  { value: 'name:desc', label: 'Product name: Z–A' },
  { value: 'stock:asc', label: 'Stock: lowest first' },
  { value: 'stock:desc', label: 'Stock: highest first' },
  { value: 'unitPrice:asc', label: 'Unit price: lowest first' },
  { value: 'unitPrice:desc', label: 'Unit price: highest first' },
];

function NumberEditor({ value, onChange, error, cell }: DataGridEditComponentProps<Product>) {
  return (
    <NumberInput
      variant="unstyled"
      hideControls
      placeholder={cell.column.id === 'unitPrice' ? '0.00' : '0'}
      aria-label={`${cell.row.original.sku} ${cell.column.columnDef.header}`}
      value={value as number | string}
      onChange={onChange}
      prefix={cell.column.id === 'unitPrice' ? '$' : undefined}
      error={error}
      disabled={cell.row.getIsSaving()}
      className={classes.editor}
      classNames={NUMBER_EDITOR_CLASS_NAMES}
    />
  );
}

function WarehouseEditor({ value, onChange, error, cell }: DataGridEditComponentProps<Product>) {
  return (
    <Select
      variant="unstyled"
      aria-label={`${cell.row.original.sku} warehouse`}
      placeholder="Warehouse"
      data={[...WAREHOUSES]}
      allowDeselect={false}
      value={value as string}
      onChange={onChange}
      error={error}
      disabled={cell.row.getIsSaving()}
    />
  );
}

const columns: DataGridColumnDef<Product>[] = [
  { accessorKey: 'sku', header: 'SKU', size: 108, minSize: 98, meta: { disableEditing: true } },
  {
    accessorKey: 'name',
    header: 'Product',
    size: 260,
    minSize: 210,
    enableSorting: true,
    meta: { disableEditing: true },
    cell: ({ row, getValue }) => (
      <Group gap={8} wrap="nowrap" className={classes.nameCell}>
        <div className={classes.productName}>
          <Text size="sm" truncate>
            {getValue<string>()}
          </Text>
          {(row.original.sku === 'INV-1007' || row.original.sku === 'INV-1018') && (
            <Text size="xs" className={classes.countNote}>
              Counting
            </Text>
          )}
        </div>
        {isLowStock(row.original) && (
          <Badge size="sm" variant="dot" color="orange" tt="none" className={classes.lowStockBadge}>
            Low stock
          </Badge>
        )}
      </Group>
    ),
  },
  { accessorKey: 'category', header: 'Category', size: 118, meta: { disableEditing: true } },
  {
    accessorKey: 'warehouse',
    header: 'Warehouse',
    size: 135,
    meta: {
      editComponent: WarehouseEditor,
      validate: (value) => validateField('warehouse', value),
    },
  },
  {
    accessorKey: 'stock',
    header: 'Stock',
    size: 110,
    minSize: 85,
    enableSorting: true,
    meta: {
      align: 'end',
      editComponent: NumberEditor,
      validate: (value) => validateField('stock', value),
    },
  },
  {
    accessorKey: 'reorderLevel',
    header: 'Reorder at',
    size: 120,
    minSize: 112,
    meta: {
      align: 'end',
      editComponent: NumberEditor,
      validate: (value) => validateField('reorderLevel', value),
    },
  },
  {
    accessorKey: 'unitPrice',
    header: 'Unit price',
    size: 118,
    minSize: 110,
    enableSorting: true,
    meta: {
      align: 'end',
      editComponent: NumberEditor,
      validate: (value) => validateField('unitPrice', value),
    },
    cell: ({ getValue }) => money.format(getValue<number>()),
  },
  {
    accessorKey: 'lastCounted',
    header: 'Last counted',
    size: 125,
    meta: { disableEditing: true },
  },
];

export interface InventoryEditorProps {
  initialProducts?: Product[];
  saveProducts?: (changed: Product[]) => Promise<void>;
}

export function InventoryEditor({
  initialProducts = INITIAL_PRODUCTS,
  saveProducts = mockSaveProducts,
}: InventoryEditorProps) {
  const [baseline, setBaseline] = useState(initialProducts);
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState('');
  const [lowOnly, setLowOnly] = useState(false);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [sorting, setSorting] = useState<SortingState>([]);
  const [lockedSkus, setLockedSkus] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [resetVersion, setResetVersion] = useState(0);
  const mobile = useMediaQuery('(max-width: 48em)');
  const modal = useModal({ closeOnClickOutside: false });

  const originalBySku = useMemo(
    () => new Map(baseline.map((item) => [item.sku, item])),
    [baseline]
  );
  const changedCells = useMemo(() => {
    const cells = new Set<string>();
    products.forEach((product) => {
      const original = originalBySku.get(product.sku);
      FIELDS.forEach((field) => {
        if (original && product[field] !== original[field]) {
          cells.add(`${product.sku}:${field}`);
        }
      });
    });
    return cells;
  }, [products, originalBySku]);
  const pending = useMemo(
    () =>
      products.filter((item) => FIELDS.some((field) => changedCells.has(`${item.sku}:${field}`))),
    [products, changedCells]
  );
  const visible = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return products.filter(
      (item) =>
        (!lowOnly || isLowStock(item)) &&
        (!term ||
          item.sku.toLocaleLowerCase().includes(term) ||
          item.name.toLocaleLowerCase().includes(term))
    );
  }, [products, search, lowOnly]);

  const getCellStatus = useCallback(
    ({ row, columnId }: { row: { original: Product }; columnId: string }) => {
      if (
        lockedSkus.includes(row.original.sku) &&
        changedCells.has(`${row.original.sku}:${columnId}`)
      ) {
        return 'invalid';
      }
      return changedCells.has(`${row.original.sku}:${columnId}`) ? 'dirty' : undefined;
    },
    [changedCells, lockedSkus]
  );

  const store = useDataGrid({
    data: visible,
    columns,
    getRowId: (row) => row.sku,
    editingMode: 'cell',
    editTrigger: 'doubleClick',
    withColumnResizing: true,
    withColumnPinning: true,
    columnPinning: { start: mobile ? [] : ['sku', 'name'], end: [] },
    withRowSelection: true,
    rowSelection,
    onRowSelectionChange: setRowSelection,
    sorting,
    onSortingChange: setSorting,
    enableMultiSort: false,
    pageSize: 20,
    autoResetPageIndex: false,
    getCellStatus,
    onEditSave: ({ newRow }) => {
      setProducts((current) =>
        current.map((item) => (item.sku === newRow.sku ? normalizeProductNumbers(newRow) : item))
      );
      setLockedSkus((current) => current.filter((sku) => sku !== newRow.sku));
    },
  });

  const updateMobile = useCallback((next: Product) => {
    setProducts((current) => current.map((item) => (item.sku === next.sku ? next : item)));
    setLockedSkus((current) => current.filter((sku) => sku !== next.sku));
  }, []);

  async function saveChanges() {
    if (pending.length === 0 || saving) {
      return;
    }
    setSaving(true);
    setLockedSkus([]);
    try {
      await saveProducts(pending);
      setBaseline(products);
      notifications.show({
        title: 'Changes saved',
        message: `${pending.length} ${pending.length === 1 ? 'product' : 'products'} saved`,
      });
    } catch (error) {
      if (error instanceof InventoryLockedError) {
        setLockedSkus(error.skus);
        setSearch('');
        setLowOnly(false);
        setSorting([]);
        store.table.setPageIndex(0);
        notifications.show({
          color: 'red',
          title: 'Save blocked',
          message: 'Resolve locked products and try again',
        });
      } else {
        notifications.show({
          color: 'red',
          title: 'Could not save',
          message: 'Your changes are still pending. Try again.',
        });
      }
    } finally {
      setSaving(false);
    }
  }

  function confirmDiscard() {
    modal.open({
      title: 'Discard changes?',
      children: (
        <Stack gap="md">
          <Text size="sm">
            Restore the original values for {pending.length}{' '}
            {pending.length === 1 ? 'product' : 'products'}? This cannot be undone.
          </Text>
          <Group justify="flex-end">
            <Button variant="default" onClick={modal.close}>
              Keep editing
            </Button>
            <Button
              color="red"
              onClick={() => {
                setProducts(baseline);
                setLockedSkus([]);
                setResetVersion((current) => current + 1);
                store.table.cancelEditing();
                modal.close();
              }}
            >
              Discard changes
            </Button>
          </Group>
        </Stack>
      ),
    });
  }

  const lowCount = products.filter(isLowStock).length;

  return (
    <Stack gap="md" className={classes.root}>
      <div className={classes.toolbar}>
        <TextInput
          label="Find a product"
          placeholder="Search SKU or product name"
          value={search}
          onChange={(event) => {
            setSearch(event.currentTarget.value);
            store.table.setPageIndex(0);
          }}
          className={classes.search}
        />
        <Checkbox
          label={`Low stock only (${lowCount})`}
          checked={lowOnly}
          onChange={(event) => {
            setLowOnly(event.currentTarget.checked);
            store.table.setPageIndex(0);
          }}
          className={classes.filter}
        />
        {mobile && (
          <Select
            label="Sort products"
            placeholder="Sort products"
            data={SORT_OPTIONS}
            allowDeselect={false}
            value={sorting[0] ? `${sorting[0].id}:${sorting[0].desc ? 'desc' : 'asc'}` : 'default'}
            onChange={(value) => {
              const [field, direction] = (value ?? 'default').split(':');
              setSorting(field === 'default' ? [] : [{ id: field, desc: direction === 'desc' }]);
              store.table.setPageIndex(0);
            }}
          />
        )}
        <Text size="sm" className={classes.summary}>
          {visible.length} of {products.length} products
        </Text>
      </div>

      <div className={classes.actionRow}>
        <div className={classes.actionDescription}>
          <Text size="sm">
            {pending.length} {pending.length === 1 ? 'product' : 'products'} with unsaved changes
          </Text>
          {pending.length > 0 && (
            <Text size="xs">Leaving this page will not save your changes.</Text>
          )}
        </div>
        <Group gap="xs" className={classes.actions}>
          <Button
            variant="default"
            onClick={confirmDiscard}
            disabled={pending.length === 0 || saving}
          >
            Discard changes
          </Button>
          <Button onClick={saveChanges} loading={saving} disabled={pending.length === 0}>
            Save changes
          </Button>
        </Group>
      </div>

      {lockedSkus.length > 0 && (
        <Alert color="red" title="Save blocked by an ongoing count" role="alert">
          {lockedSkus.join(', ')} {lockedSkus.length === 1 ? 'is' : 'are'} locked. All changes are
          still pending; restore the locked values or try again when the count finishes.
        </Alert>
      )}

      <Text size="xs" className={classes.hint}>
        {mobile
          ? 'Open a card to edit stock, reorder level, price or warehouse.'
          : 'Double-click a stock, reorder, price or warehouse cell to edit. Enter or click away applies it; Escape cancels.'}
      </Text>

      <DataGrid
        store={store}
        classNames={GRID_CLASS_NAMES}
        highlightOnHover
        tabularNums
        listView={mobile ? 'cards' : undefined}
        renderListItem={({ row }) => (
          <MobileProductCard
            key={`${row.original.sku}:${resetVersion}`}
            product={row.original}
            pending={FIELDS.some((field) => changedCells.has(`${row.original.sku}:${field}`))}
            locked={lockedSkus.includes(row.original.sku)}
            onCommit={updateMobile}
          />
        )}
        emptyState={
          <Text size="sm" p="md">
            No products match. Try another SKU or clear the low-stock filter.
          </Text>
        }
      >
        <DataGrid.Footer />
      </DataGrid>
    </Stack>
  );
}

function MobileProductCard({
  product,
  pending,
  locked,
  onCommit,
}: {
  product: Product;
  pending: boolean;
  locked: boolean;
  onCommit: (next: Product) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Product>(product);
  const [attempted, setAttempted] = useState(false);
  const errors = Object.fromEntries(
    FIELDS.map((field) => [field, validateField(field, draft[field])])
  );
  const invalid = FIELDS.some((field) => errors[field]);

  function apply() {
    setAttempted(true);
    if (invalid) {
      return;
    }
    onCommit(normalizeProductNumbers(draft));
    setEditing(false);
    setAttempted(false);
  }

  return (
    <div className={classes.card}>
      <Group justify="space-between" align="flex-start" wrap="nowrap">
        <div className={classes.cardIdentity}>
          <Text size="xs">
            {product.sku} · {product.category}
          </Text>
          <Text size="sm">{product.name}</Text>
        </div>
        <Button
          size="xs"
          variant="default"
          onClick={() => {
            setDraft(product);
            setAttempted(false);
            setEditing((current) => !current);
          }}
        >
          {editing ? 'Cancel' : 'Edit'}
        </Button>
      </Group>
      {(pending || locked || isLowStock(product)) && (
        <Group gap={6} mt="xs">
          {isLowStock(product) && (
            <Badge variant="dot" color="orange" size="sm" tt="none">
              Low stock
            </Badge>
          )}
          {pending && (
            <Badge variant="default" size="sm">
              Unsaved
            </Badge>
          )}
          {locked && (
            <Badge variant="dot" color="red" size="sm">
              Locked
            </Badge>
          )}
        </Group>
      )}
      {editing ? (
        <Stack gap="xs" mt="sm">
          <Select
            label="Warehouse"
            placeholder="Warehouse"
            data={[...WAREHOUSES]}
            value={draft.warehouse}
            allowDeselect={false}
            onChange={(value) =>
              setDraft((current) => ({ ...current, warehouse: value as Product['warehouse'] }))
            }
          />
          {(['stock', 'reorderLevel', 'unitPrice'] as const).map((field) => (
            <NumberInput
              key={field}
              hideControls
              label={{ stock: 'Stock', reorderLevel: 'Reorder at', unitPrice: 'Unit price' }[field]}
              placeholder={field === 'unitPrice' ? '0.00' : '0'}
              prefix={field === 'unitPrice' ? '$' : undefined}
              value={draft[field]}
              onChange={(value) => setDraft((current) => ({ ...current, [field]: value }))}
              error={attempted ? errors[field] : undefined}
            />
          ))}
          <Group justify="flex-end">
            <Button size="sm" onClick={apply}>
              Apply edits
            </Button>
          </Group>
        </Stack>
      ) : (
        <div className={classes.cardDetails}>
          <span className={classes.cardDetail}>
            Stock <span className={classes.cardValue}>{product.stock}</span>
          </span>
          <span className={classes.cardDetail}>
            Reorder at <span className={classes.cardValue}>{product.reorderLevel}</span>
          </span>
          <span className={classes.cardDetail}>
            Unit price <span className={classes.cardValue}>{money.format(product.unitPrice)}</span>
          </span>
          <span className={classes.cardDetail}>
            Warehouse <span className={classes.cardValue}>{product.warehouse}</span>
          </span>
        </div>
      )}
    </div>
  );
}
