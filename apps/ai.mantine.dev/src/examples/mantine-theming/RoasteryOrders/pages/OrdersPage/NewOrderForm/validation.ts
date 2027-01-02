import dayjs from 'dayjs';
import { formRootRule, hasLength, isNotEmpty, type FormValidateInput } from '@mantine/form';
import { randomId } from '@mantine/hooks';
import { isSunday, today } from '../../../lib/dates';
import { itemKg, itemTotal } from '../../../lib/orders';
import type { NewOrderValues, OrderItemValues } from './types';

export const createItem = (): OrderItemValues => ({
  id: randomId(),
  coffeeId: null,
  bagSize: null,
  quantity: '',
});

export const INITIAL_VALUES: NewOrderValues = {
  cafeId: null,
  shipDate: null,
  items: [createItem()],
  notes: '',
};

export const isShipDateExcluded = (date: string) =>
  isSunday(date) || dayjs(date).isBefore(today(), 'day');

export const NEW_ORDER_RULES: FormValidateInput<NewOrderValues> = {
  cafeId: isNotEmpty('Choose the café'),
  shipDate: (value) => {
    if (!value) {
      return 'Pick a ship date';
    }
    if (dayjs(value).isBefore(today(), 'day')) {
      return 'The ship date cannot be in the past';
    }
    if (isSunday(value)) {
      return 'We do not ship on Sundays';
    }
    return null;
  },
  items: {
    [formRootRule]: (items) => (items.length === 0 ? 'Add at least one item' : null),
    coffeeId: isNotEmpty('Choose a coffee'),
    bagSize: isNotEmpty('Choose a bag size'),
    quantity: (value) => (Number(value) >= 1 ? null : 'Enter a quantity'),
  },
  notes: hasLength({ max: 500 }, 'Notes must be 500 characters or fewer'),
};

/** A row counts towards the totals once its coffee, bag size and quantity are set */
const isComplete = (item: OrderItemValues) =>
  !!item.coffeeId && !!item.bagSize && Number(item.quantity) > 0;

export const lineTotal = (item: OrderItemValues) =>
  isComplete(item)
    ? itemTotal({
        coffeeId: item.coffeeId!,
        bagSize: item.bagSize!,
        quantity: Number(item.quantity),
      })
    : null;

export const lineKg = (item: OrderItemValues) =>
  item.bagSize && Number(item.quantity) > 0
    ? itemKg({ bagSize: item.bagSize, quantity: Number(item.quantity) })
    : 0;
