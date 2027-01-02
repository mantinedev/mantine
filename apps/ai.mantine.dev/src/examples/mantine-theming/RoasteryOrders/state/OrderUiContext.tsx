import { createContext, use, useMemo, useState, type ReactNode } from 'react';
import { DrawerOutlet, ModalOutlet, useDrawer, useModal } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import type { Order } from '../data/types';
import { CancelOrderConfirm } from '../pages/OrdersPage/CancelOrderConfirm';
import { NewOrderForm } from '../pages/OrdersPage/NewOrderForm/NewOrderForm';
import { OrderDetails } from '../pages/OrdersPage/OrderDetails/OrderDetails';
import { PrintLabels } from '../pages/OrdersPage/PrintLabels/PrintLabels';
import { useRoasteryActions } from './RoasteryContext';

interface OrderUi {
  openOrder: (order: Order) => void;
  confirmCancel: (order: Order) => void;
  openNewOrder: () => void;
  duplicateOrder: (order: Order) => void;
  printLabels: (orders: Order[]) => void;
}

const OrderUiContext = createContext<OrderUi | null>(null);

export function OrderUiProvider({ children }: { children: ReactNode }) {
  const actions = useRoasteryActions();
  const [labels, setLabels] = useState<Order[]>([]);
  const { open: openDrawer } = useDrawer({ position: 'right', size: 480, fullScreenBelow: 'xs' });
  const { open: openConfirm, close: closeConfirm } = useModal({ size: 'sm' });
  const { open: openFormModal, close: closeFormModal } = useModal({
    size: 'xl',
    fullScreenBelow: 'sm',
    closeOnClickOutside: false,
  });

  const value = useMemo<OrderUi>(() => {
    const openOrder = (order: Order) =>
      openDrawer({
        title: `Order ${order.number}`,
        children: <OrderDetails orderId={order.id} />,
      });

    return {
      openOrder,
      confirmCancel: (order) =>
        openConfirm({
          title: `Cancel order ${order.number}?`,
          children: (
            <CancelOrderConfirm
              order={order}
              onCancel={closeConfirm}
              onConfirm={() => {
                actions.setStatus([order.id], 'cancelled');
                closeConfirm();
                notifications.show({
                  title: 'Order cancelled',
                  message: `${order.number} will not be roasted or shipped`,
                });
              }}
            />
          ),
        }),
      openNewOrder: () =>
        openFormModal({
          title: 'New order',
          children: (
            <NewOrderForm
              onSave={(input) => {
                const order = actions.addOrder(input);
                closeFormModal();
                notifications.show({
                  title: `Order ${order.number} created`,
                  message: 'Added to the orders as New',
                });
              }}
            />
          ),
        }),
      duplicateOrder: (order) => {
        const copy = actions.duplicateOrder(order.id);
        if (copy) {
          notifications.show({
            title: `Order ${copy.number} created`,
            message: `Copy of ${order.number}, ships on the next shipping day`,
          });
        }
      },
      printLabels: (orders) => setLabels(orders),
    };
  }, [actions, openDrawer, openConfirm, closeConfirm, openFormModal, closeFormModal]);

  return (
    <OrderUiContext value={value}>
      {children}
      {/* Overlays render here, inside the app's context providers */}
      <DrawerOutlet />
      <ModalOutlet />
      <PrintLabels orders={labels} onDone={() => setLabels([])} />
    </OrderUiContext>
  );
}

export function useOrderUi() {
  const context = use(OrderUiContext);
  if (!context) {
    throw new Error('useOrderUi must be used inside OrderUiProvider');
  }
  return context;
}
