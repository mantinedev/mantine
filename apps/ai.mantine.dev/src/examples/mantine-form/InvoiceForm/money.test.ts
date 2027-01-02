import { makeInitialValues } from './data';
import { calculate, formatMoney, toPayload } from './money';

it('calculates item amounts, distributed discount, tax per rate and shipping tax', () => {
  const values = makeInitialValues(new Date(2026, 10, 1));
  values.items = [
    {
      id: 'a',
      description: 'Design',
      quantity: 2,
      unit: 'hours',
      unitPrice: 100,
      taxRate: '19',
      customTaxRate: '',
    },
    {
      id: 'b',
      description: 'License',
      quantity: 1,
      unit: 'flat',
      unitPrice: 100,
      taxRate: '7',
      customTaxRate: '',
    },
  ];
  values.discountType = 'percentage';
  values.discountValue = 10;
  values.shipping = 20;
  expect(calculate(values)).toEqual({
    subtotal: 30000,
    discount: 3000,
    tax: [
      { rate: 19, amount: 3800 },
      { rate: 7, amount: 630 },
    ],
    shipping: 2000,
    total: 33430,
    amounts: [20000, 10000],
  });
});

it('saves yen without fractional minor units', () => {
  const values = makeInitialValues(new Date(2026, 10, 1));
  values.currency = 'JPY';
  values.items[0].unitPrice = 1001;
  values.discountType = 'fixed';
  values.discountValue = 1;
  expect(formatMoney(1001, 'JPY')).toBe('¥1,001');
  expect(toPayload(values, 'issued').items[0]).toMatchObject({ unitPrice: 1001, amount: 1001 });
  expect(toPayload(values, 'issued').discountValue).toBe(1);
});

it('reconciles discount rounding across items before calculating tax', () => {
  const values = makeInitialValues(new Date(2026, 10, 1));
  values.currency = 'JPY';
  values.items = [0, 1, 2].map((index) => ({
    id: `item-${index}`,
    description: `Item ${index}`,
    quantity: 1,
    unit: 'pieces',
    unitPrice: 1,
    taxRate: 'custom',
    customTaxRate: 100,
  }));
  values.discountType = 'fixed';
  values.discountValue = 2;
  expect(calculate(values)).toMatchObject({
    subtotal: 3,
    discount: 2,
    tax: [{ rate: 100, amount: 1 }],
    total: 2,
  });
});

it('does not produce a tax credit when a fixed discount exceeds the subtotal', () => {
  const values = makeInitialValues(new Date(2026, 10, 1));
  values.items[0].unitPrice = 100;
  values.items[0].taxRate = '19';
  values.discountType = 'fixed';
  values.discountValue = 150;
  expect(calculate(values)).toMatchObject({
    subtotal: 10000,
    discount: 15000,
    tax: [{ rate: 19, amount: 0 }],
    total: -5000,
  });
});
