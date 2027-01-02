import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { cafeById } from '../../../data/catalog';
import type { Order } from '../../../data/types';
import { formatDate } from '../../../lib/dates';
import { formatKg } from '../../../lib/format';
import { bagLabel, coffeeName, orderKg } from '../../../lib/orders';
import classes from './PrintLabels.module.css';

interface PrintLabelsProps {
  orders: Order[];
  onDone: () => void;
}

/** Shipping labels that only exist on paper: hidden on screen, the only thing printed */
export function PrintLabels({ orders, onDone }: PrintLabelsProps) {
  useEffect(() => {
    if (orders.length === 0) {
      return;
    }
    const handleAfterPrint = () => onDone();
    window.addEventListener('afterprint', handleAfterPrint);
    const frame = requestAnimationFrame(() => window.print());
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, [orders, onDone]);

  if (orders.length === 0) {
    return null;
  }

  return createPortal(
    <div data-print-labels className={classes.sheet}>
      {orders.map((order) => {
        const cafe = cafeById.get(order.cafeId);
        return (
          <article key={order.id} className={classes.label}>
            <div className={classes.top}>
              <strong>Grindstone Coffee Roasters</strong>
              <span>{order.number}</span>
            </div>
            <div className={classes.to}>
              <div className={classes.cafe}>{cafe?.name}</div>
              <div>FAO {cafe?.contact}</div>
              <div>{cafe?.city}</div>
            </div>
            <ul className={classes.items}>
              {order.items.map((item) => (
                <li key={item.id}>
                  {item.quantity} × {bagLabel(item.bagSize)} {coffeeName(item.coffeeId)}
                </li>
              ))}
            </ul>
            <div className={classes.bottom}>
              <span>Ships {formatDate(order.shipDate)}</span>
              <span>{formatKg(orderKg(order))}</span>
            </div>
          </article>
        );
      })}
    </div>,
    document.body
  );
}
