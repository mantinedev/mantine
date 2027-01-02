import dayjs from 'dayjs';
import { createContext, use, useMemo, useRef, useState, type ReactNode } from 'react';
import { CURRENT_USER } from '../data/catalog';
import { createRoasteryData } from '../data/generate';
import type { Order, OrderItem, OrderStatus, RoasteryData, RoasteryId } from '../data/types';
import { isSunday, toDateString, today } from '../lib/dates';

export interface NewOrderInput {
  cafeId: string;
  shipDate: string;
  items: Omit<OrderItem, 'id'>[];
  notes: string;
}

interface RoasteryActions {
  setRoastery: (roastery: RoasteryId) => void;
  setStatus: (orderIds: string[], status: OrderStatus) => void;
  addOrder: (input: NewOrderInput) => Order;
  duplicateOrder: (orderId: string) => Order | null;
  markNotificationsRead: (ids?: string[]) => void;
}

interface RoasteryState {
  roastery: RoasteryId;
  data: RoasteryData;
}

const RoasteryStateContext = createContext<RoasteryState | null>(null);
const RoasteryActionsContext = createContext<RoasteryActions | null>(null);

const initialData = (): Record<RoasteryId, RoasteryData> => ({
  leeds: createRoasteryData('leeds'),
  bristol: createRoasteryData('bristol'),
});

const nextNumber = (orders: Order[]) => {
  const max = Math.max(...orders.map((order) => Number(order.number.replace('GS-', ''))));
  return `GS-${max + 1}`;
};

const firstShipDayAfterToday = () => {
  const tomorrow = today().add(1, 'day');
  return toDateString(isSunday(tomorrow) ? tomorrow.add(1, 'day') : tomorrow);
};

export function RoasteryProvider({ children }: { children: ReactNode }) {
  const [roastery, setRoastery] = useState<RoasteryId>('leeds');
  const [dataByRoastery, setDataByRoastery] = useState(initialData);

  // Actions read and write through refs so they stay stable and can return what they created
  const roasteryRef = useRef(roastery);
  const dataRef = useRef(dataByRoastery);

  const actions = useMemo<RoasteryActions>(() => {
    const update = (updater: (data: RoasteryData) => RoasteryData) => {
      const key = roasteryRef.current;
      dataRef.current = { ...dataRef.current, [key]: updater(dataRef.current[key]) };
      setDataByRoastery(dataRef.current);
    };
    const currentData = () => dataRef.current[roasteryRef.current];

    const createOrder = (data: RoasteryData, input: NewOrderInput): Order => {
      const id = `${roasteryRef.current}-${crypto.randomUUID()}`;
      return {
        id,
        number: nextNumber(data.orders),
        cafeId: input.cafeId,
        items: input.items.map((item, index) => ({ ...item, id: `${id}-i${index}` })),
        status: 'new',
        shipDate: input.shipDate,
        notes: input.notes,
        history: [{ status: 'new', at: dayjs().toISOString(), by: CURRENT_USER.name }],
      };
    };

    return {
      setRoastery: (value) => {
        roasteryRef.current = value;
        setRoastery(value);
      },
      setStatus: (orderIds, status) => {
        const at = dayjs().toISOString();
        update((data) => ({
          ...data,
          orders: data.orders.map((order) =>
            orderIds.includes(order.id) && order.status !== status
              ? {
                  ...order,
                  status,
                  history: [...order.history, { status, at, by: CURRENT_USER.name }],
                }
              : order
          ),
        }));
      },
      addOrder: (input) => {
        const created = createOrder(currentData(), input);
        update((data) => ({ ...data, orders: [...data.orders, created] }));
        return created;
      },
      duplicateOrder: (orderId) => {
        const source = currentData().orders.find((order) => order.id === orderId);
        if (!source) {
          return null;
        }
        const created = createOrder(currentData(), {
          cafeId: source.cafeId,
          shipDate: firstShipDayAfterToday(),
          items: source.items.map(({ coffeeId, bagSize, quantity }) => ({
            coffeeId,
            bagSize,
            quantity,
          })),
          notes: source.notes,
        });
        update((data) => ({ ...data, orders: [...data.orders, created] }));
        return created;
      },
      markNotificationsRead: (ids) => {
        update((data) => ({
          ...data,
          notifications: data.notifications.map((item) =>
            !ids || ids.includes(item.id) ? { ...item, read: true } : item
          ),
        }));
      },
    };
  }, []);

  const state = useMemo(
    () => ({ roastery, data: dataByRoastery[roastery] }),
    [roastery, dataByRoastery]
  );

  return (
    <RoasteryActionsContext value={actions}>
      <RoasteryStateContext value={state}>{children}</RoasteryStateContext>
    </RoasteryActionsContext>
  );
}

export function useRoastery() {
  const context = use(RoasteryStateContext);
  if (!context) {
    throw new Error('useRoastery must be used inside RoasteryProvider');
  }
  return context;
}

export function useRoasteryActions() {
  const context = use(RoasteryActionsContext);
  if (!context) {
    throw new Error('useRoasteryActions must be used inside RoasteryProvider');
  }
  return context;
}
