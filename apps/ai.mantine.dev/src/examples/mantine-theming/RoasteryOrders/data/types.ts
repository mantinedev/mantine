export type RoasteryId = 'leeds' | 'bristol';
export type RoastLevel = 'Light' | 'Medium' | 'Medium-dark' | 'Dark';
export type BagSize = '250g' | '1kg' | '5kg';
export type OrderStatus = 'new' | 'roasting' | 'packed' | 'shipped' | 'cancelled';

export interface Coffee {
  id: string;
  name: string;
  origin: string;
  roastLevel: RoastLevel;
  pricePerKg: number;
}

export interface Cafe {
  id: string;
  name: string;
  city: string;
  contact: string;
  email: string;
}

export interface OrderItem {
  id: string;
  coffeeId: string;
  bagSize: BagSize;
  quantity: number;
}

export interface StatusChange {
  status: OrderStatus;
  /** ISO date-time */
  at: string;
  by: string;
}

export interface Order {
  id: string;
  number: string;
  cafeId: string;
  items: OrderItem[];
  status: OrderStatus;
  /** YYYY-MM-DD */
  shipDate: string;
  notes: string;
  history: StatusChange[];
}

export interface RoastBatch {
  id: string;
  coffeeId: string;
  targetKg: number;
  roastedKg: number;
  roaster: string;
}

export type NotificationKind = 'new-order' | 'cancelled-order' | 'batch-finished';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  message: string;
  /** ISO date-time */
  at: string;
  read: boolean;
  orderId?: string;
}

export interface RoastedDay {
  /** YYYY-MM-DD */
  date: string;
  kg: number;
}

export interface RoasteryData {
  orders: Order[];
  roastPlan: RoastBatch[];
  roastedThisWeek: RoastedDay[];
  notifications: AppNotification[];
}
