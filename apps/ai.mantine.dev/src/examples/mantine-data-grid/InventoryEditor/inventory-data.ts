export const WAREHOUSES = [
  'Berlin Central',
  'Hamburg Port',
  'Munich South',
  'Leipzig East',
] as const;

export type Warehouse = (typeof WAREHOUSES)[number];

export interface Product {
  sku: string;
  name: string;
  category: string;
  warehouse: Warehouse;
  stock: number;
  reorderLevel: number;
  unitPrice: number;
  /** ISO date, YYYY-MM-DD */
  lastCounted: string;
}

export type EditableField = 'warehouse' | 'stock' | 'reorderLevel' | 'unitPrice';

export const EDITABLE_FIELDS: EditableField[] = ['warehouse', 'stock', 'reorderLevel', 'unitPrice'];

export function isLowStock(product: Pick<Product, 'stock' | 'reorderLevel'>) {
  return product.stock <= product.reorderLevel;
}

export function hasChanges(product: Product, saved: Product) {
  return EDITABLE_FIELDS.some((field) => product[field] !== saved[field]);
}

const CATALOG: Record<string, { items: string[]; price: [number, number] }> = {
  Fasteners: {
    items: [
      'Hex bolt M8',
      'Wood screw 4x40',
      'Wall anchor 8 mm',
      'Lock nut M10',
      'Washer M6',
      'Rivet 4 mm',
    ],
    price: [0.05, 3],
  },
  Tools: {
    items: [
      'Claw hammer',
      'Torque wrench',
      'Utility knife',
      'Spirit level 60 cm',
      'Hacksaw',
      'Pliers set',
    ],
    price: [8, 120],
  },
  Electrical: {
    items: [
      'Cable 3x1.5 mm²',
      'Wall socket',
      'LED bulb E27',
      'Junction box',
      'Circuit breaker 16 A',
      'Cable ties',
    ],
    price: [1.5, 45],
  },
  Plumbing: {
    items: [
      'PVC pipe 32 mm',
      'Ball valve ½"',
      'Pipe elbow 90°',
      'Teflon tape',
      'Sink trap',
      'Hose clamp',
    ],
    price: [0.8, 60],
  },
  Paint: {
    items: [
      'Wall paint white 10 l',
      'Primer 5 l',
      'Paint roller',
      'Masking tape',
      'Brush set',
      'Wood stain 1 l',
    ],
    price: [3, 90],
  },
  Safety: {
    items: [
      'Work gloves',
      'Safety glasses',
      'Ear defenders',
      'Dust mask FFP2',
      'Hard hat',
      'Hi-vis vest',
    ],
    price: [2, 40],
  },
};

const VARIANTS = ['', ' Pro', ' XL', ' Compact', ' Plus'];

/** Small seeded generator so the data (and the locked SKUs) are the same on every load */
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateProducts(count = 300, seed = 42): Product[] {
  const random = createRandom(seed);
  const pick = <T>(items: readonly T[]) => items[Math.floor(random() * items.length)];
  const categories = Object.keys(CATALOG);

  return Array.from({ length: count }, (_, index) => {
    const category = categories[index % categories.length];
    const { items, price } = CATALOG[category];
    const reorderLevel = 5 + Math.floor(random() * 46);
    const lowStock = random() < 0.15;
    const stock = lowStock
      ? Math.floor(random() * (reorderLevel + 1))
      : reorderLevel + 1 + Math.floor(random() * 400);
    const unitPrice = Math.round((price[0] + random() * (price[1] - price[0])) * 100) / 100;
    const counted = new Date(Date.UTC(2026, 6, 1) + Math.floor(random() * 120) * 86400000);

    return {
      sku: `INV-${String(1001 + index)}`,
      name: `${pick(items)}${pick(VARIANTS)}`,
      category,
      warehouse: pick(WAREHOUSES),
      stock,
      reorderLevel,
      unitPrice: Math.max(unitPrice, 0.01),
      lastCounted: counted.toISOString().slice(0, 10),
    };
  });
}

export const PRODUCTS = generateProducts();

/** Products locked for an ongoing count: the server rejects any save that contains them */
export const LOCKED_SKUS = [PRODUCTS[6].sku, PRODUCTS[17].sku];

export class LockedProductsError extends Error {
  skus: string[];

  constructor(skus: string[]) {
    super(`Locked for an ongoing count: ${skus.join(', ')}`);
    this.name = 'LockedProductsError';
    this.skus = skus;
  }
}

/** Mock API: saves all products or none of them */
export async function saveProducts(products: Product[]): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 600));
  const locked = products
    .filter((product) => LOCKED_SKUS.includes(product.sku))
    .map((product) => product.sku);
  if (locked.length > 0) {
    throw new LockedProductsError(locked);
  }
}
