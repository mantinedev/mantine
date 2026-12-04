import { useState } from 'react';
import type { Ticket } from '../../data/tickets';
import { CheckoutForm } from './CheckoutForm/CheckoutForm';
import { Confirmation } from './Confirmation/Confirmation';
import type { Order } from './types';

interface CheckoutProps {
  ticket: Ticket;
  onPaid: (order: Order) => void;
  onDone: () => void;
}

export function Checkout({ ticket, onPaid, onDone }: CheckoutProps) {
  const [order, setOrder] = useState<Order | null>(null);

  if (order) {
    return <Confirmation order={order} onDone={onDone} />;
  }

  return (
    <CheckoutForm
      ticket={ticket}
      onPaid={(paid) => {
        setOrder(paid);
        onPaid(paid);
      }}
    />
  );
}
