import type { UseFormReturnType } from '@mantine/form';
import type { BagSize } from '../../../data/types';

export interface OrderItemValues {
  id: string;
  coffeeId: string | null;
  bagSize: BagSize | null;
  quantity: number | string;
}

export interface NewOrderValues {
  cafeId: string | null;
  shipDate: string | null;
  items: OrderItemValues[];
  notes: string;
}

export type NewOrderFormType = UseFormReturnType<NewOrderValues>;
