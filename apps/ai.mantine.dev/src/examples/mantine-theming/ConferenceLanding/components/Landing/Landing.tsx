import { useState } from 'react';
import { TICKETS } from '../../data/tickets';
import { ScheduleFocusProvider } from '../../lib/schedule-focus';
import type { Order } from '../Checkout/types';
import { Faq } from '../Faq/Faq';
import { Footer } from '../Footer/Footer';
import { Header } from '../Header/Header';
import { Hero } from '../Hero/Hero';
import { Newsletter } from '../Newsletter/Newsletter';
import { Schedule } from '../Schedule/Schedule';
import { Speakers } from '../Speakers/Speakers';
import { Sponsors } from '../Sponsors/Sponsors';
import { Tickets } from '../Tickets/Tickets';
import { Venue } from '../Venue/Venue';
import classes from './Landing.module.css';

export function Landing() {
  const [tickets, setTickets] = useState(TICKETS);

  const handlePurchase = (order: Order) =>
    setTickets((current) =>
      current.map((ticket) =>
        ticket.id === order.ticket.id
          ? { ...ticket, left: Math.max(ticket.left - order.quantity, 0) }
          : ticket
      )
    );

  return (
    <ScheduleFocusProvider>
      <div className={classes.root}>
        <Header />
        <main>
          <Hero />
          <Speakers />
          <Schedule />
          <Tickets tickets={tickets} onPurchase={handlePurchase} />
          <Sponsors />
          <Venue />
          <Faq />
          <Newsletter />
        </main>
        <Footer />
      </div>
    </ScheduleFocusProvider>
  );
}
