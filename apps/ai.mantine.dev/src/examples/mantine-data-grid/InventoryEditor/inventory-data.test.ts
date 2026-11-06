import {
  generateProducts,
  InventoryLockedError,
  mockSaveProducts,
  validateField,
} from './inventory-data';

it('generates a deterministic catalog of 300 products', () => {
  const first = generateProducts();
  expect(first).toHaveLength(300);
  expect(new Set(first.map((product) => product.sku)).size).toBe(300);
  expect(generateProducts()).toEqual(first);
});

it('rejects negative and fractional stock and prices with more than two decimals', () => {
  expect(validateField('stock', -1)).toMatch(/whole number/);
  expect(validateField('reorderLevel', 1.5)).toMatch(/whole number/);
  expect(validateField('unitPrice', 0)).toMatch(/above/);
  expect(validateField('unitPrice', 2.345)).toMatch(/2 decimal/);
  expect(validateField('unitPrice', 2.34)).toBeNull();
  expect(validateField('unitPrice', '9.20')).toBeNull();
  expect(validateField('unitPrice', '9.200')).toMatch(/2 decimal/);
});

it('rejects a batch containing a locked SKU without partially saving', async () => {
  await expect(mockSaveProducts([generateProducts(8)[2], generateProducts(8)[6]])).rejects.toEqual(
    new InventoryLockedError(['INV-1007'])
  );
});
