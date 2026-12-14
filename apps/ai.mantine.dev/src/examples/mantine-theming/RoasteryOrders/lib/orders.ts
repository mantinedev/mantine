import { BAG_SIZES, cafeById, coffeeById } from '../data/catalog';
import type { BagSize, Order, OrderItem, OrderStatus } from '../data/types';

const bagBySize = new Map(BAG_SIZES.map((bag) => [bag.value, bag]));

export const bagKg = (size: BagSize) => bagBySize.get(size)?.kg ?? 0;
export const bagLabel = (size: BagSize) => bagBySize.get(size)?.label ?? size;

export const unitPrice = (coffeeId: string, size: BagSize) => {
  const coffee = coffeeById.get(coffeeId);
  const bag = bagBySize.get(size);
  if (!coffee || !bag) {
    return 0;
  }
  return Math.round(coffee.pricePerKg * bag.kg * bag.priceFactor * 100) / 100;
};

export const itemKg = (item: Pick<OrderItem, 'bagSize' | 'quantity'>) =>
  bagKg(item.bagSize) * item.quantity;
export const itemTotal = (item: Pick<OrderItem, 'coffeeId' | 'bagSize' | 'quantity'>) =>
  unitPrice(item.coffeeId, item.bagSize) * item.quantity;

export const orderKg = (order: Pick<Order, 'items'>) =>
  order.items.reduce((sum, item) => sum + itemKg(item), 0);
export const orderTotal = (order: Pick<Order, 'items'>) =>
  order.items.reduce((sum, item) => sum + itemTotal(item), 0);

export const coffeeName = (coffeeId: string) => coffeeById.get(coffeeId)?.name ?? 'Unknown coffee';
export const cafeName = (cafeId: string) => cafeById.get(cafeId)?.name ?? 'Unknown café';

export const itemLabel = (item: OrderItem) =>
  `${coffeeName(item.coffeeId)} ${bagLabel(item.bagSize)} × ${item.quantity}`;

export const itemsSummary = (order: Order) => {
  const [first, ...rest] = order.items;
  if (!first) {
    return 'No items';
  }
  return rest.length > 0 ? `${itemLabel(first)} +${rest.length} more` : itemLabel(first);
};

export const OPEN_STATUSES: OrderStatus[] = ['new', 'roasting', 'packed'];
export const isOpen = (status: OrderStatus) => OPEN_STATUSES.includes(status);

export const NEXT_STEP: Partial<Record<OrderStatus, { status: OrderStatus; label: string }>> = {
  new: { status: 'roasting', label: 'Start roasting' },
  roasting: { status: 'packed', label: 'Mark as packed' },
  packed: { status: 'shipped', label: 'Mark as shipped' },
};

/** Status of an order at a moment in the past, read from its history */
export const statusAt = (order: Order, moment: string): OrderStatus | null => {
  let status: OrderStatus | null = null;
  for (const change of order.history) {
    if (change.at > moment) {
      break;
    }
    status = change.status;
  }
  return status;
};
