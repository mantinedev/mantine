import {
  addDays,
  atTime,
  daysAgo,
  formatLongDay,
  formatShortDate,
  getTripStart,
  minutesAgo,
} from './dates';
import type { Conversation, Flight, Hotel, ItineraryDay, Message, SuggestedPrompt } from './types';

export const CURRENT_CONVERSATION_ID = 'lisbon';

export const tripStart = getTripStart();
export const tripEnd = addDays(tripStart, 4);
const tripRange = `${formatShortDate(tripStart)}–${formatShortDate(tripEnd)}`;

export const user = {
  name: 'Maya Lindqvist',
  email: 'maya.lindqvist@example.com',
  plan: 'Atlas Plus',
};

export const conversations: Conversation[] = [
  {
    id: CURRENT_CONVERSATION_ID,
    title: 'Lisbon for two in late May',
    updatedAt: minutesAgo(4),
    pinned: false,
  },
  {
    id: 'packing',
    title: 'Carry-on packing list for 5 days',
    updatedAt: minutesAgo(95),
    pinned: false,
  },
  {
    id: 'japan',
    title: 'Japan in cherry blossom season',
    updatedAt: daysAgo(5, 19, 40),
    pinned: true,
  },
  {
    id: 'visa',
    title: 'Do I need a visa for Morocco?',
    updatedAt: daysAgo(1, 21, 12),
    pinned: false,
  },
  {
    id: 'porto',
    title: 'Porto day trip from Lisbon by train',
    updatedAt: daysAgo(1, 9, 30),
    pinned: false,
  },
  {
    id: 'dolomites',
    title: 'Hiking huts in the Dolomites',
    updatedAt: daysAgo(3, 18, 5),
    pinned: false,
  },
  {
    id: 'amsterdam',
    title: 'Weekend in Amsterdam on a budget',
    updatedAt: daysAgo(4, 11, 20),
    pinned: false,
  },
  { id: 'lyon', title: 'Best food markets in Lyon', updatedAt: daysAgo(6, 16, 45), pinned: false },
  {
    id: 'iceland',
    title: 'Iceland ring road in 8 days',
    updatedAt: daysAgo(14, 20, 0),
    pinned: true,
  },
  {
    id: 'miles',
    title: 'How to use airline miles for upgrades',
    updatedAt: daysAgo(23, 10, 15),
    pinned: false,
  },
  {
    id: 'croatia',
    title: 'Island hopping in Croatia',
    updatedAt: daysAgo(41, 13, 0),
    pinned: false,
  },
  { id: 'nyc', title: 'New York with a toddler', updatedAt: daysAgo(67, 8, 50), pinned: false },
];

export const suggestedPrompts: SuggestedPrompt[] = [
  {
    id: 'rome',
    icon: 'city',
    title: 'A long weekend in Rome',
    prompt: 'Plan a long weekend in Rome for two with a budget of €900, including flights.',
  },
  {
    id: 'beach',
    icon: 'beach',
    title: 'A quiet beach week',
    prompt: 'Find me a quiet beach week in Europe in September, warm water and few crowds.',
  },
  {
    id: 'rail',
    icon: 'train',
    title: 'Ten days by train',
    prompt: 'Build a 10-day rail itinerary through Switzerland and northern Italy.',
  },
  {
    id: 'family',
    icon: 'family',
    title: 'Spring break with kids',
    prompt: 'Where can we go in March with two kids aged 6 and 9, short flight from London?',
  },
];

const day1 = tripStart;

export const flightOptions: Flight[] = [
  {
    id: 'tp1351',
    airline: 'TAP Air Portugal',
    flightNumber: 'TP 1351',
    from: 'LHR',
    to: 'LIS',
    departAt: atTime(day1, 7, 40),
    arriveAt: atTime(day1, 10, 25),
    stops: 0,
    price: 168,
  },
  {
    id: 'ba500',
    airline: 'British Airways',
    flightNumber: 'BA 500',
    from: 'LHR',
    to: 'LIS',
    departAt: atTime(day1, 11, 15),
    arriveAt: atTime(day1, 14, 0),
    stops: 0,
    price: 214,
  },
  {
    id: 'ib3167',
    airline: 'Iberia',
    flightNumber: 'IB 3167',
    from: 'LHR',
    to: 'LIS',
    departAt: atTime(day1, 6, 5),
    arriveAt: atTime(day1, 11, 50),
    stops: 1,
    stopover: 'MAD',
    price: 121,
  },
];

const unsplash = (id: string) =>
  `https://images.unsplash.com/${id}?w=640&h=400&fit=crop&q=70&auto=format`;

export const hotelOptions: Hotel[] = [
  {
    id: 'casa-chiado',
    name: 'Casa do Chiado',
    neighborhood: 'Chiado',
    photo: unsplash('photo-1590490360182-c33d57733427'),
    rating: 4.8,
    reviews: 1240,
    pricePerNight: 165,
  },
  {
    id: 'baixa-house',
    name: 'Baixa House Lofts',
    neighborhood: 'Baixa',
    photo: unsplash('photo-1618773928121-c32242e63f39'),
    rating: 4.6,
    reviews: 860,
    pricePerNight: 138,
  },
  {
    id: 'jardim-real',
    name: 'Jardim Real Guesthouse',
    neighborhood: 'Príncipe Real',
    photo: unsplash('photo-1582719478250-c89cae4dc85b'),
    rating: 4.7,
    reviews: 512,
    pricePerNight: 149,
  },
];

export const tramPhoto =
  'https://images.unsplash.com/photo-1585208798174-6cedd86e019a?w=800&q=70&auto=format';

export const currentMessages: Message[] = [
  {
    id: 'm1',
    role: 'user',
    createdAt: minutesAgo(46),
    content: `Hi! My partner and I want to spend 5 days in Lisbon at the end of May (${tripRange}). We're flying from London. Where do we start?`,
  },
  {
    id: 'm2',
    role: 'assistant',
    createdAt: minutesAgo(45),
    content: `Lovely choice: late May is one of the best times for Lisbon. Days are warm (around 24°C), the jacaranda trees are in bloom and the summer crowds haven't arrived yet.

Five days is a comfortable length. Here's how I'd shape it:

1. **Three days in the city**: the old quarters, the riverside and the viewpoints
2. **One day trip** to Sintra or the Cascais coast
3. **One slower day** for Belém, a long lunch and anything you want to repeat

To plan the rest, tell me a bit more:

- What do you enjoy most: food, museums, nightlife, walking?
- Roughly what budget per night for the hotel?
- Any must-sees already on your list?`,
  },
  {
    id: 'm3',
    role: 'user',
    createdAt: minutesAgo(38),
    content:
      'We love food, viewpoints and long walks. Around €150 a night for the hotel. A friend sent me this photo and said we have to ride this tram, can we fit it in?',
    attachments: [
      { id: 'a1', name: 'tram-28.jpg', kind: 'image', size: 1_840_000, url: tramPhoto },
    ],
  },
  {
    id: 'm4',
    role: 'assistant',
    createdAt: minutesAgo(37),
    content: `That's the famous **Tram 28**: it rattles from Martim Moniz up through Graça and Alfama, then down to Baixa and Chiado. Ride it early in the morning (before 9:00) from the Martim Moniz end to get a seat; by midday the queue can take an hour. A 24-hour [Carris/Metro pass](https://www.carris.pt/en/) covers it.

Since you'll walk a lot, where you stay matters. Here are the three neighborhoods I'd consider:

| Neighborhood | Feel | Good for | Hills | Hotel per night |
| --- | --- | --- | --- | --- |
| Alfama | Old, maze-like, fado bars | Atmosphere, viewpoints | Steep | €110–170 |
| Chiado | Elegant, cafés, bookshops | Walking everywhere, food | Moderate | €140–200 |
| Príncipe Real | Leafy, quiet, design shops | Calm evenings, brunch | Gentle | €130–190 |

For food and walking, **Chiado** is the most central: Baixa, Bairro Alto and the river are all ten minutes on foot, and the [Time Out Market](https://www.timeoutmarket.com/lisboa/en/) is a short tram ride away.`,
  },
  {
    id: 'm5',
    role: 'user',
    createdAt: minutesAgo(30),
    content: `Chiado it is. Can you find flights from London on ${formatLongDay(tripStart)}? Morning would be ideal.`,
  },
  {
    id: 'm6',
    role: 'assistant',
    createdAt: minutesAgo(29),
    content: `I searched morning departures from London to Lisbon on ${formatLongDay(tripStart)}. Prices are per person, one way, with a cabin bag:`,
    tool: { kind: 'flights', items: flightOptions },
  },
  {
    id: 'm7',
    role: 'user',
    createdAt: minutesAgo(22),
    content:
      'The TAP one is perfect, it gets us there before lunch. Now hotels in Chiado or nearby?',
  },
  {
    id: 'm8',
    role: 'assistant',
    createdAt: minutesAgo(21),
    content: `Here are three well-reviewed places within your budget, all within a 10-minute walk of Praça Luís de Camões. Prices are per night for a double room:`,
    tool: { kind: 'hotels', items: hotelOptions, nights: 4 },
  },
  {
    id: 'm9',
    role: 'user',
    createdAt: minutesAgo(12),
    content: 'Can you sketch the days for us? Please include Sintra and a fado evening.',
  },
  {
    id: 'm10',
    role: 'assistant',
    createdAt: minutesAgo(4),
    content: `Here's a first draft. I've put it in the itinerary panel, where you can drag items to reorder them:

1. **${formatLongDay(tripStart)}, arrival**: check in, lunch in Chiado, sunset at Miradouro de Santa Catarina
2. **Day 2, Alfama**: Tram 28 early, São Jorge Castle, a fado dinner at [Clube de Fado](https://www.clube-de-fado.com/)
3. **Day 3, Sintra**: Pena Palace and Quinta da Regaleira; book [Pena tickets](https://www.parquesdesintra.pt/en/) online, slots sell out
4. **Day 4, Belém**: the tower, the monastery and the original *pastéis de Belém*
5. **Day 5, departure**: LX Factory brunch and one last viewpoint

A few tips:

- Wear shoes with grip: the limestone pavements are slippery
- Book the fado dinner a week ahead for Friday and Saturday
- The estimated total so far is in the panel; it doesn't include the hotel until you choose one`,
  },
];

const tripDay = (offset: number) => addDays(tripStart, offset);

export const initialItinerary: ItineraryDay[] = [
  {
    id: 'd1',
    date: tripDay(0),
    title: 'Arrival and Chiado',
    items: [
      {
        id: 'i-flight',
        slot: 'morning',
        title: 'Flight TP 1351 London → Lisbon',
        detail: '07:40–10:25, TAP Air Portugal',
        cost: 336,
        source: { kind: 'flight', id: 'tp1351' },
      },
      {
        id: 'i2',
        slot: 'afternoon',
        title: 'Lunch at Taberna da Rua das Flores',
        detail: 'No reservations, arrive by 12:30',
        cost: 60,
      },
      {
        id: 'i3',
        slot: 'evening',
        title: 'Sunset at Miradouro de Santa Catarina',
        detail: 'Bring a drink from the kiosk',
      },
    ],
  },
  {
    id: 'd2',
    date: tripDay(1),
    title: 'Alfama and the castle',
    items: [
      {
        id: 'i4',
        slot: 'morning',
        title: 'Tram 28 from Martim Moniz',
        detail: 'Board before 9:00',
        cost: 13,
      },
      { id: 'i5', slot: 'afternoon', title: 'São Jorge Castle', cost: 30 },
      {
        id: 'i6',
        slot: 'evening',
        title: 'Fado dinner at Clube de Fado',
        detail: 'Book a week ahead',
        cost: 120,
      },
    ],
  },
  {
    id: 'd3',
    date: tripDay(2),
    title: 'Day trip to Sintra',
    items: [
      {
        id: 'i7',
        slot: 'morning',
        title: 'Train from Rossio to Sintra',
        detail: '40 min, every 20 min',
        cost: 10,
      },
      { id: 'i8', slot: 'afternoon', title: 'Pena Palace and Quinta da Regaleira', cost: 64 },
      { id: 'i9', slot: 'evening', title: 'Dinner in Bairro Alto', cost: 70 },
    ],
  },
  {
    id: 'd4',
    date: tripDay(3),
    title: 'Belém by the river',
    items: [
      { id: 'i10', slot: 'morning', title: 'Jerónimos Monastery', cost: 36 },
      { id: 'i11', slot: 'afternoon', title: 'Pastéis de Belém and Belém Tower', cost: 24 },
      { id: 'i12', slot: 'evening', title: 'Sunset cruise on the Tagus', cost: 70 },
    ],
  },
  {
    id: 'd5',
    date: tripDay(4),
    title: 'Last day and departure',
    items: [
      { id: 'i13', slot: 'morning', title: 'Brunch at LX Factory', cost: 40 },
      { id: 'i14', slot: 'afternoon', title: 'Miradouro da Senhora do Monte' },
      {
        id: 'i15',
        slot: 'evening',
        title: 'Flight home',
        detail: 'Leave for the airport by 18:00',
      },
    ],
  },
];

/** A short exchange for the conversations that are not the Lisbon trip. */
export function getStubMessages(conversation: Conversation): Message[] {
  const asked = new Date(conversation.updatedAt.getTime() - 2 * 60 * 1000);
  return [
    { id: `${conversation.id}-u`, role: 'user', createdAt: asked, content: conversation.title },
    {
      id: `${conversation.id}-a`,
      role: 'assistant',
      createdAt: conversation.updatedAt,
      content: `Happy to help with **${conversation.title.toLowerCase()}**. Tell me your dates, who's travelling and a rough budget, and I'll put together options you can compare.`,
    },
  ];
}
