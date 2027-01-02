export const WAREHOUSES = ['North hub', 'South hub', 'East depot', 'West depot'] as const;

export type Warehouse = (typeof WAREHOUSES)[number];

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  warehouse: Warehouse;
  stock: number;
  reorderLevel: number;
  unitPrice: number;
  /** ISO calendar date in `YYYY-MM-DD` format */
  lastCounted: string;
}

export type EditableField = 'warehouse' | 'stock' | 'reorderLevel' | 'unitPrice';

const NAMES = [
  'Canvas storage bin',
  'Steel shelf bracket',
  'Padded mailer',
  'Packing tape',
  'Label roll',
  'Utility knife',
  'Safety gloves',
  'Cable tie kit',
  'Foldable crate',
  'Shipping sleeve',
  'Foam wrap',
  'Pallet strap',
];
const CATEGORIES = ['Storage', 'Hardware', 'Packaging', 'Supplies'];

export const LOCKED_SKUS = ['INV-1007', 'INV-1018'];

export function generateProducts(count = 300): Product[] {
  return Array.from({ length: count }, (_, index) => {
    const sku = `INV-${String(1001 + index).padStart(4, '0')}`;
    const day = String(1 + ((index * 7) % 28)).padStart(2, '0');
    return {
      id: sku,
      sku,
      name: `${NAMES[index % NAMES.length]} ${Math.floor(index / NAMES.length) + 1}`,
      category: CATEGORIES[index % CATEGORIES.length],
      warehouse: WAREHOUSES[(index * 3) % WAREHOUSES.length],
      stock: (index * 17) % 95,
      reorderLevel: 12 + (index % 4) * 8,
      unitPrice: Number((6.5 + ((index * 137) % 5000) / 100).toFixed(2)),
      lastCounted: `2026-10-${day}`,
    };
  });
}

export function isLowStock(product: Product): boolean {
  return product.stock <= product.reorderLevel;
}

export function validateField(field: EditableField, value: unknown): string | null {
  if (field === 'warehouse') {
    return WAREHOUSES.includes(value as Warehouse) ? null : 'Choose a warehouse';
  }

  const number =
    typeof value === 'string' && /^-?\d+(?:\.\d+)?$/.test(value) ? Number(value) : value;
  if (typeof number !== 'number' || !Number.isFinite(number)) {
    return 'Enter a number';
  }

  if (field === 'unitPrice') {
    if (number <= 0) {
      return 'Price must be above $0';
    }
    const places = typeof value === 'string' ? (value.split('.')[1]?.length ?? 0) : 0;
    return places <= 2 && Number(number.toFixed(2)) === number
      ? null
      : 'Use at most 2 decimal places';
  }

  return number >= 0 && Number.isInteger(number) ? null : 'Enter a whole number of 0 or more';
}

export function normalizeProductNumbers(product: Product): Product {
  return {
    ...product,
    stock: Number(product.stock),
    reorderLevel: Number(product.reorderLevel),
    unitPrice: Number(product.unitPrice),
  };
}

export class InventoryLockedError extends Error {
  constructor(public readonly skus: string[]) {
    super('One or more products are locked for an ongoing count');
  }
}

export async function mockSaveProducts(changed: Product[]): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 600));
  const locked = changed
    .filter((product) => LOCKED_SKUS.includes(product.sku))
    .map((item) => item.sku);
  if (locked.length > 0) {
    throw new InventoryLockedError(locked);
  }
}
