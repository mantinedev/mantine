import { IconCheck, IconId, IconX } from '@tabler/icons-react';
import {
  Anchor,
  Badge,
  Button,
  Text,
  useMantineTheme,
  useModal,
  VisuallyHidden,
} from '@mantine/core';
import { CONFERENCE, formatNok } from '../../data/event';
import { PERKS, type Ticket, VAT_RATE } from '../../data/tickets';
import { Checkout } from '../Checkout/Checkout';
import type { Order } from '../Checkout/types';
import { SectionHead } from '../SectionHead/SectionHead';
import classes from './Tickets.module.css';

interface TicketsProps {
  tickets: Ticket[];
  onPurchase: (order: Order) => void;
}

function Availability({ ticket }: { ticket: Ticket }) {
  if (ticket.left === 0) {
    return <Badge color="postmark">Sold out</Badge>;
  }
  return <Badge color="aqua">{ticket.left} left</Badge>;
}

export function Tickets({ tickets, onPurchase }: TicketsProps) {
  const theme = useMantineTheme();
  const modal = useModal({ size: 'xl', fullScreenBelow: 'sm', closeOnClickOutside: false });

  const choose = (ticket: Ticket) =>
    modal.open({
      title: 'Checkout',
      children: <Checkout ticket={ticket} onPaid={onPurchase} onDone={modal.close} />,
    });

  return (
    <section className={classes.root} id="tickets" aria-labelledby="tickets-title">
      <SectionHead
        id="tickets-title"
        kicker="Tickets"
        title="Pick a ticket, keep the day"
        description="Every ticket covers the talks in both rooms, lunch and coffee. Prices are shown without the 25% Norwegian VAT, which is added at checkout."
      />

      <div className={classes.list}>
        {tickets.map((ticket) => {
          const soldOut = ticket.left === 0;
          return (
            <article
              key={ticket.id}
              className={classes.wrap}
              data-sold-out={soldOut || undefined}
              aria-labelledby={`ticket-${ticket.id}`}
            >
              <div className={classes.ticket}>
                <div className={classes.main}>
                  <div className={classes.head}>
                    <span className={classes.name} id={`ticket-${ticket.id}`}>
                      {ticket.name}
                    </span>
                    <Availability ticket={ticket} />
                  </div>
                  <div className={classes.desc}>{ticket.description}</div>
                  <ul className={classes.perks} aria-label="Included">
                    {PERKS.map((perk) => {
                      const included = ticket.perks.includes(perk.value);
                      return (
                        <li key={perk.value} data-excluded={!included || undefined}>
                          {included ? (
                            <IconCheck
                              size={16}
                              stroke={2.4}
                              className={classes.check}
                              aria-hidden
                            />
                          ) : (
                            <IconX size={16} stroke={2.4} className={classes.cross} aria-hidden />
                          )}
                          <span>
                            {perk.label}
                            {!included && <VisuallyHidden>, not included</VisuallyHidden>}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  {ticket.note && (
                    <div className={classes.note}>
                      <IconId size={18} stroke={1.8} aria-hidden />
                      {ticket.note}
                    </div>
                  )}
                </div>
                <div className={classes.stub}>
                  <div>
                    <div className={classes.price}>
                      {ticket.price.toLocaleString('nb-NO')}
                      <small>NOK</small>
                    </div>
                    <div className={classes.vat}>
                      excl. VAT · {formatNok(ticket.price * (1 + VAT_RATE))} incl.
                    </div>
                  </div>
                  <Button
                    className={classes.choose}
                    color={`${theme.primaryColor}.7`}
                    disabled={soldOut}
                    onClick={() => choose(ticket)}
                    aria-label={soldOut ? `${ticket.name} is sold out` : `Choose ${ticket.name}`}
                  >
                    {soldOut ? 'Sold out' : 'Choose'}
                  </Button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <Text size="sm" className={classes.footnote}>
        Need an invoice before paying, or tickets for more than ten people? Email{' '}
        <Anchor href={`mailto:${CONFERENCE.email}`}>{CONFERENCE.email}</Anchor>.
      </Text>
    </section>
  );
}
