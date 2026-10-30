import {
  generateProducts,
  isLowStock,
  LOCKED_SKUS,
  LockedProductsError,
  PRODUCTS,
  saveProducts,
  WAREHOUSES,
} from './inventory-data';

afterEach(() => {
  jest.useRealTimers();
});

describe('generated products', () => {
  it('generates 300 products with unique SKUs', () => {
    expect(PRODUCTS).toHaveLength(300);
    expect(new Set(PRODUCTS.map((product) => product.sku)).size).toBe(300);
  });

  it('generates the same products on every load', () => {
    expect(generateProducts()).toEqual(PRODUCTS);
  });

  it('assigns every product to one of the four warehouses', () => {
    expect(PRODUCTS.every((product) => WAREHOUSES.includes(product.warehouse))).toBe(true);
  });

  it('generates valid stock, reorder levels and prices', () => {
    for (const product of PRODUCTS) {
      expect(Number.isInteger(product.stock) && product.stock >= 0).toBe(true);
      expect(Number.isInteger(product.reorderLevel) && product.reorderLevel >= 0).toBe(true);
      expect(product.unitPrice).toBeGreaterThan(0);
      expect(Math.round(product.unitPrice * 100) / 100).toBe(product.unitPrice);
    }
  });

  it('includes low stock products', () => {
    expect(PRODUCTS.some(isLowStock)).toBe(true);
  });

  it('locks two of the generated products', () => {
    expect(LOCKED_SKUS).toHaveLength(2);
    expect(LOCKED_SKUS.every((sku) => PRODUCTS.some((product) => product.sku === sku))).toBe(true);
  });
});

describe('saveProducts', () => {
  const unlocked = PRODUCTS.filter((product) => !LOCKED_SKUS.includes(product.sku));
  const locked = PRODUCTS.find((product) => product.sku === LOCKED_SKUS[0])!;

  it('resolves after 600 ms', async () => {
    jest.useFakeTimers();
    const onSaved = jest.fn();
    const result = saveProducts(unlocked.slice(0, 3)).then(onSaved);

    await jest.advanceTimersByTimeAsync(599);
    expect(onSaved).not.toHaveBeenCalled();
    await jest.advanceTimersByTimeAsync(1);
    await result;
    expect(onSaved).toHaveBeenCalled();
  });

  it('rejects with the locked SKUs it receives', async () => {
    jest.useFakeTimers();
    const result = saveProducts([unlocked[0], locked]).catch((error: unknown) => error);
    await jest.advanceTimersByTimeAsync(600);
    expect(await result).toEqual(new LockedProductsError([locked.sku]));
  });
});
