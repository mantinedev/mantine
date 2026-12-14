import dayjs, { type Dayjs } from 'dayjs';
import { isSunday, toDateString, today as getToday, weekStart } from '../lib/dates';
import { coffeeName, itemKg } from '../lib/orders';
import { CAFES, COFFEES, coffeeById } from './catalog';
import type {
  AppNotification,
  BagSize,
  Order,
  OrderItem,
  OrderStatus,
  RoastBatch,
  RoastedDay,
  RoasteryData,
  RoasteryId,
  StatusChange,
} from './types';

const STAFF: Record<
  RoasteryId,
  { roasters: string[]; dispatch: string[]; sales: string[]; numberBase: number }
> = {
  leeds: {
    roasters: ['Tom Briggs', 'Aisha Khan', 'Ravi Patel'],
    dispatch: ['Dan Fletcher', 'Zoe Hill'],
    sales: ['Alex Morgan', 'Priya Shah', 'Café portal'],
    numberBase: 24100,
  },
  bristol: {
    roasters: ['Megan Doyle', 'Luis Ortega', 'Kate Summers'],
    dispatch: ['Owen Price', 'Lily Shaw'],
    sales: ['Alex Morgan', 'Jamie Lee', 'Café portal'],
    numberBase: 51300,
  },
};

const NOTES = [
  'Deliver before 8am, side door on Mill Lane.',
  'Grind 250 g bags for filter, please.',
  'Café closed on Monday, ship for Tuesday arrival.',
  'Include tasting cards for the new menu.',
  'Standing weekly order.',
  'Call ahead, the loading bay is shared.',
  'Use the recyclable 5 kg bags.',
  'Invoice to head office, not the café.',
];

function createRandom(seed: number) {
  let state = seed;
  const next = () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) => min + Math.floor(next() * (max - min + 1));
  const pick = <T>(list: T[]) => list[Math.floor(next() * list.length)];
  return { next, int, pick };
}

type Random = ReturnType<typeof createRandom>;

function pickStatus(offset: number, random: Random): OrderStatus {
  const roll = random.next();
  if (offset < 0) {
    return roll < 0.9 ? 'shipped' : 'cancelled';
  }
  if (offset === 0) {
    return roll < 0.4 ? 'shipped' : roll < 0.8 ? 'packed' : 'roasting';
  }
  if (offset === 1) {
    return roll < 0.5 ? 'packed' : roll < 0.85 ? 'roasting' : 'new';
  }
  if (offset <= 3) {
    return roll < 0.1 ? 'packed' : roll < 0.4 ? 'roasting' : 'new';
  }
  return 'new';
}

function createItems(random: Random, orderId: string): OrderItem[] {
  const count = random.int(1, 4);
  const coffees = [...COFFEES].sort(() => random.next() - 0.5).slice(0, count);
  return coffees.map((coffee, index) => {
    const roll = random.next();
    const bagSize: BagSize = roll < 0.25 ? '250g' : roll < 0.75 ? '1kg' : '5kg';
    const quantity =
      bagSize === '250g'
        ? random.int(1, 4) * 6
        : bagSize === '1kg'
          ? random.int(2, 10)
          : random.int(1, 4);
    return { id: `${orderId}-i${index}`, coffeeId: coffee.id, bagSize, quantity };
  });
}

/** Keeps every change after the previous one and never in the future */
function clampTimes(
  changes: { status: OrderStatus; at: Dayjs; by: string }[],
  now: Dayjs
): StatusChange[] {
  let previous: Dayjs | null = null;
  return changes.map((change) => {
    let at = change.at;
    if (at.isAfter(now)) {
      at = previous ? previous.add(now.diff(previous) / 2, 'ms') : now.subtract(1, 'hour');
    }
    if (previous && !at.isAfter(previous)) {
      at = previous.add(20, 'minute');
    }
    previous = at;
    return { status: change.status, at: at.toISOString(), by: change.by };
  });
}

function createHistory(
  status: OrderStatus,
  shipDate: Dayjs,
  random: Random,
  roastery: RoasteryId,
  now: Dayjs
) {
  const staff = STAFF[roastery];
  let created = shipDate
    .subtract(random.int(2, 6), 'day')
    .hour(random.int(8, 17))
    .minute(random.int(0, 59));
  if (created.isAfter(now)) {
    created = now.subtract(random.int(12, 60 * 48), 'minute');
  }
  const changes: { status: OrderStatus; at: Dayjs; by: string }[] = [
    { status: 'new', at: created, by: random.pick(staff.sales) },
  ];

  if (status === 'cancelled') {
    changes.push({
      status: 'cancelled',
      at: created.add(random.int(2, 30), 'hour'),
      by: random.pick(staff.sales.slice(0, 2)),
    });
    return clampTimes(changes, now);
  }

  const flow: OrderStatus[] = ['roasting', 'packed', 'shipped'];
  const steps = flow.slice(0, flow.indexOf(status) + 1);
  const roaster = random.pick(staff.roasters);
  const moments: Record<string, Dayjs> = {
    roasting: shipDate.subtract(1, 'day').hour(7).minute(random.int(10, 50)),
    packed: shipDate.subtract(1, 'day').hour(random.int(13, 16)).minute(random.int(0, 59)),
    shipped: shipDate.hour(random.int(10, 12)).minute(random.int(0, 59)),
  };
  steps.forEach((step) => {
    changes.push({
      status: step,
      at: moments[step],
      by: step === 'shipped' ? random.pick(staff.dispatch) : roaster,
    });
  });
  return clampTimes(changes, now);
}

function createOrders(roastery: RoasteryId, random: Random, now: Dayjs): Order[] {
  const day = now.startOf('day');
  const ownCafes = roastery === 'leeds' ? CAFES.slice(0, 15) : CAFES.slice(15);
  const drafts = Array.from({ length: 60 }, (_, index) => {
    let offset = random.int(-21, 7);
    if (isSunday(day.add(offset, 'day'))) {
      offset += offset >= 7 ? -1 : 1;
    }
    const shipDate = day.add(offset, 'day');
    const id = `${roastery}-${index}`;
    const status = pickStatus(offset, random);
    return {
      id,
      cafeId: (random.next() < 0.9 ? random.pick(ownCafes) : random.pick(CAFES)).id,
      items: createItems(random, id),
      status,
      shipDate: toDateString(shipDate),
      notes: random.next() < 0.4 ? random.pick(NOTES) : '',
      history: createHistory(status, shipDate, random, roastery, now),
    };
  });

  // An order cancelled this morning, for the notifications list
  const upcoming = drafts.find(
    (order) => order.status === 'new' && dayjs(order.shipDate).isAfter(day.add(2, 'day'))
  );
  if (upcoming) {
    upcoming.status = 'cancelled';
    upcoming.history = [
      ...upcoming.history,
      {
        status: 'cancelled',
        at: now.subtract(random.int(40, 90), 'minute').toISOString(),
        by: 'Café portal',
      },
    ];
  }

  return drafts
    .sort((a, b) => a.history[0].at.localeCompare(b.history[0].at))
    .map((order, index) => ({ ...order, number: `GS-${STAFF[roastery].numberBase + index}` }));
}

function createRoastPlan(orders: Order[], roastery: RoasteryId, random: Random): RoastBatch[] {
  const kgByCoffee = new Map<string, number>();
  orders
    .filter((order) => order.status === 'new' || order.status === 'roasting')
    .forEach((order) =>
      order.items.forEach((item) =>
        kgByCoffee.set(item.coffeeId, (kgByCoffee.get(item.coffeeId) ?? 0) + itemKg(item))
      )
    );

  const roasters = STAFF[roastery].roasters;
  return [...kgByCoffee.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([coffeeId, kg], index) => {
      const targetKg = Math.ceil(kg);
      const roastedKg =
        index < 2
          ? targetKg
          : index < 4
            ? Math.round(targetKg * (0.3 + random.next() * 0.5) * 2) / 2
            : 0;
      return {
        id: `${roastery}-b${index}`,
        coffeeId,
        targetKg,
        roastedKg,
        roaster: roasters[index % roasters.length],
      };
    })
    .sort((a, b) =>
      coffeeById.get(a.coffeeId)!.name.localeCompare(coffeeById.get(b.coffeeId)!.name)
    );
}

function createRoastedThisWeek(plan: RoastBatch[], random: Random, day: Dayjs): RoastedDay[] {
  const monday = weekStart(day);
  return Array.from({ length: 7 }, (_, index) => {
    const date = monday.add(index, 'day');
    if (date.isAfter(day, 'day')) {
      return { date: toDateString(date), kg: 0 };
    }
    if (date.isSame(day, 'day')) {
      return {
        date: toDateString(date),
        kg: plan.reduce((sum, batch) => sum + batch.roastedKg, 0),
      };
    }
    return {
      date: toDateString(date),
      kg: isSunday(date) ? random.int(10, 30) : random.int(70, 150),
    };
  });
}

function createNotifications(orders: Order[], plan: RoastBatch[], now: Dayjs): AppNotification[] {
  const notifications: AppNotification[] = orders
    .filter((order) => order.status === 'new')
    .sort((a, b) => b.history[0].at.localeCompare(a.history[0].at))
    .slice(0, 3)
    .map((order, index) => ({
      id: `n-new-${order.id}`,
      kind: 'new-order',
      title: `New order ${order.number}`,
      message: `${CAFES.find((cafe) => cafe.id === order.cafeId)?.name} · ships ${dayjs(order.shipDate).format('ddd D MMM')}`,
      at: order.history[0].at,
      read: index > 1,
      orderId: order.id,
    }));

  const cancelled = orders
    .filter((order) => order.status === 'cancelled')
    .sort((a, b) => b.history.at(-1)!.at.localeCompare(a.history.at(-1)!.at))[0];
  if (cancelled) {
    notifications.push({
      id: `n-cancel-${cancelled.id}`,
      kind: 'cancelled-order',
      title: `Order ${cancelled.number} cancelled`,
      message: `${CAFES.find((cafe) => cafe.id === cancelled.cafeId)?.name} cancelled through the café portal`,
      at: cancelled.history.at(-1)!.at,
      read: false,
      orderId: cancelled.id,
    });
  }

  const finished = plan.find((batch) => batch.roastedKg >= batch.targetKg);
  if (finished) {
    notifications.push({
      id: `n-batch-${finished.id}`,
      kind: 'batch-finished',
      title: 'Batch finished',
      message: `${coffeeName(finished.coffeeId)}, ${finished.targetKg} kg roasted by ${finished.roaster}`,
      at: now.subtract(25, 'minute').toISOString(),
      read: true,
    });
  }

  return notifications.sort((a, b) => b.at.localeCompare(a.at));
}

export function createRoasteryData(roastery: RoasteryId): RoasteryData {
  const random = createRandom(roastery === 'leeds' ? 7 : 19);
  const now = dayjs();
  const orders = createOrders(roastery, random, now);
  const roastPlan = createRoastPlan(orders, roastery, random);
  return {
    orders,
    roastPlan,
    roastedThisWeek: createRoastedThisWeek(roastPlan, random, getToday()),
    notifications: createNotifications(orders, roastPlan, now),
  };
}
