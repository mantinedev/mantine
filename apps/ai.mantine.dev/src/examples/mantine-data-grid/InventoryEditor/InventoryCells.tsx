import { createContext, use } from 'react';
import { IconAlertTriangle, IconLock } from '@tabler/icons-react';
import { Badge, NumberInput, Select, Text, Tooltip } from '@mantine/core';
import { DataGridEditComponentProps, getColumnLabel } from '@mantine/data-grid';
import { isLowStock, Product, WAREHOUSES } from './inventory-data';
import classes from './InventoryEditor.module.css';

export const LockedSkusContext = createContext<string[]>([]);

export function SkuCell({ product }: { product: Product }) {
  const locked = use(LockedSkusContext).includes(product.sku);

  return (
    <div className={classes.cellLine}>
      <Text size="sm" truncate>
        {product.sku}
      </Text>
      {locked && (
        <Tooltip label="Locked for an ongoing count">
          <IconLock
            size={16}
            role="img"
            aria-label="Locked for an ongoing count"
            className={classes.lockIcon}
          />
        </Tooltip>
      )}
    </div>
  );
}

export function NameCell({ product }: { product: Product }) {
  return (
    <div className={classes.cellLine}>
      <Text size="sm" truncate className={classes.grow}>
        {product.name}
      </Text>
      {isLowStock(product) && (
        <Badge
          variant="default"
          size="sm"
          className={classes.lowStockBadge}
          leftSection={<IconAlertTriangle size={12} className={classes.lowStockIcon} />}
        >
          Low stock
        </Badge>
      )}
    </div>
  );
}

// Column meta types the editor props without the row type
type EditorProps = DataGridEditComponentProps;

interface NumberEditorProps extends EditorProps {
  decimalScale: number;
  prefix?: string;
}

// NumberInput reports values with trailing zeros ("11.00") as strings
function toNumber(value: number | string) {
  if (typeof value === 'number') {
    return value;
  }
  const parsed = value.trim() === '' ? NaN : Number(value);
  return Number.isNaN(parsed) ? null : parsed;
}

function NumberEditor({ value, onChange, error, cell, decimalScale, prefix }: NumberEditorProps) {
  const label = getColumnLabel(cell.column);

  return (
    <Tooltip
      label={error}
      opened={error !== undefined}
      disabled={error === undefined}
      position="bottom-start"
    >
      <NumberInput
        variant="unstyled"
        size="sm"
        classNames={{ input: classes.numberEditor }}
        value={typeof value === 'number' ? value : ''}
        onChange={(next) => onChange(toNumber(next))}
        hideControls
        allowNegative={false}
        allowDecimal={decimalScale > 0}
        decimalScale={decimalScale}
        fixedDecimalScale={decimalScale > 0}
        prefix={prefix}
        thousandSeparator=","
        placeholder={label}
        aria-label={`${label} of ${cell.row.original.sku}`}
        error={error !== undefined}
        disabled={cell.row.getIsSaving()}
      />
    </Tooltip>
  );
}

export function WholeNumberEditor(props: EditorProps) {
  return <NumberEditor {...props} decimalScale={0} />;
}

export function PriceEditor(props: EditorProps) {
  return <NumberEditor {...props} decimalScale={2} prefix="$" />;
}

export function WarehouseEditor({ value, onChange, onSave, cell }: EditorProps) {
  return (
    <Select
      variant="unstyled"
      data={WAREHOUSES}
      value={value as string}
      allowDeselect={false}
      defaultDropdownOpened
      placeholder="Warehouse"
      aria-label={`Warehouse of ${cell.row.original.sku}`}
      onChange={(next) => {
        if (next) {
          onChange(next);
          onSave();
        }
      }}
    />
  );
}

export function wholeNumberError(label: string) {
  return (value: unknown) => {
    if (typeof value !== 'number') {
      return `Enter the ${label}`;
    }
    if (!Number.isInteger(value) || value < 0) {
      return `${label[0].toUpperCase()}${label.slice(1)} must be a whole number of 0 or more`;
    }
    return null;
  };
}

export function unitPriceError(value: unknown) {
  if (typeof value !== 'number') {
    return 'Enter the unit price';
  }
  if (value <= 0) {
    return 'Unit price must be above 0';
  }
  if (Math.abs(Math.round(value * 100) - value * 100) > 1e-6) {
    return 'Unit price can have at most 2 decimals';
  }
  return null;
}
