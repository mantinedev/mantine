import { CONFERENCE } from './event';

export type SponsorTier = 'gold' | 'silver' | 'community';

export interface Sponsor {
  name: string;
  tagline: string;
  tier: SponsorTier;
  url: string;
}

export const SPONSOR_TIERS: { value: SponsorTier; label: string; description: string }[] = [
  { value: 'gold', label: 'Gold', description: 'They make the day possible.' },
  { value: 'silver', label: 'Silver', description: 'Coffee, lunch and the recordings.' },
  {
    value: 'community',
    label: 'Community',
    description: 'Meetups and groups that spread the word.',
  },
];

export const SPONSORS: Sponsor[] = [
  {
    name: 'Northpay',
    tagline: 'Payments for the Nordics',
    tier: 'gold',
    url: 'https://northpay.example',
  },
  { name: 'Torget', tagline: 'Norway’s marketplace', tier: 'gold', url: 'https://torget.example' },
  {
    name: 'Edgewise',
    tagline: 'Deploy to the edge',
    tier: 'gold',
    url: 'https://edgewise.example',
  },
  {
    name: 'Kleskassen',
    tagline: 'Fashion online',
    tier: 'silver',
    url: 'https://kleskassen.example',
  },
  { name: 'Matbud', tagline: 'Food delivery', tier: 'silver', url: 'https://matbud.example' },
  { name: 'Tonearm', tagline: 'Music streaming', tier: 'silver', url: 'https://tonearm.example' },
  {
    name: 'Fjordbyte',
    tagline: 'Offline-first apps',
    tier: 'silver',
    url: 'https://fjordbyte.example',
  },
  { name: 'Oslo JS', tagline: 'Monthly meetup', tier: 'community', url: 'https://oslojs.example' },
  { name: 'CSS Bergen', tagline: 'Meetup', tier: 'community', url: 'https://cssbergen.example' },
  {
    name: 'Women in Tech Oslo',
    tagline: 'Network',
    tier: 'community',
    url: 'https://witoslo.example',
  },
];

export const SPONSOR_EMAIL = 'sponsors@northbound.example';

export const FAQ = [
  {
    question: 'Who is Northbound for?',
    answer:
      'Frontend engineers of every level who build for the web: the talks are marked beginner, intermediate or advanced, and both rooms run all day so there is always something at your level.',
  },
  {
    question: 'Are the talks in English?',
    answer:
      'Yes, every talk, lightning talk and keynote is in English, and all talks have live captions on the screens.',
  },
  {
    question: 'Will the talks be recorded?',
    answer:
      'Yes. Every talk in both rooms is recorded and sent to ticket holders with recordings within two weeks. They are published for everyone three months later.',
  },
  {
    question: 'Can I get a refund or transfer my ticket?',
    answer:
      'Tickets can be refunded until 30 days before the conference. After that you can transfer your ticket to a colleague for free: email us their name and we will update the badge.',
  },
  {
    question: 'Do you offer an invoice for my company?',
    answer:
      'Yes. Add your company name and VAT number at checkout and we send a PDF invoice with Norwegian VAT to the first attendee’s email. EHF invoices are available on request.',
  },
  {
    question: 'What about food and allergies?',
    answer:
      'Breakfast, lunch, coffee and snacks are included. All food is vegetarian by default, with vegan and gluten-free options. Tell us about allergies after checkout and the kitchen will plan for you.',
  },
  {
    question: 'Is the venue accessible?',
    answer:
      'Bryggehallen has step-free access from the street, a lift to every floor, accessible toilets, an induction loop in the Main hall and a quiet room. Tell us if you need anything else.',
  },
  {
    question: 'Can I bring my child?',
    answer:
      'Babies in carriers are welcome in the talks. For older children we can arrange childcare at the venue: email us at least a month before the day.',
  },
];

export const VENUE = {
  name: 'Bryggehallen',
  description:
    'A former harbour warehouse on the waterfront in Bjørvika, rebuilt as a venue with a glass roof, two halls and a deck over the fjord. The Opera House is next door.',
  address: ['Bryggehallen', 'Operakaia 12', '0150 Oslo, Norway'],
  mapUrl: 'https://www.openstreetmap.org/search?query=Bj%C3%B8rvika%2C%20Oslo',
  directions: [
    {
      from: 'From Oslo Airport',
      duration: 'About 30 minutes',
      steps: [
        'Take the Airport Express Train (Flytoget) or a regional train to Oslo Central Station, 19–23 minutes.',
        'Walk 7 minutes from the station towards the Opera House, see below.',
        'A taxi takes about 40 minutes and costs around 800 NOK.',
      ],
    },
    {
      from: 'From Oslo Central Station',
      duration: '7 minutes on foot',
      steps: [
        'Leave the station by the south exit towards the Opera House.',
        'Cross the footbridge over the tracks and walk along Operakaia towards the water.',
        'Bryggehallen is the long brick building after the Opera House, entrance from the harbour side.',
      ],
    },
  ],
};

export const HOTELS = [
  {
    name: 'Hotel Operakaia',
    walk: '2 minutes on foot',
    offer: '15% off, breakfast included',
    code: 'NB27-OPERA',
  },
  {
    name: 'Bjørvika Harbour Hotel',
    walk: '5 minutes on foot',
    offer: '20% off Friday and Saturday',
    code: 'NB27-HARBOUR',
  },
  {
    name: 'Grønland Lodge',
    walk: '12 minutes on foot',
    offer: '25% off, budget rooms',
    code: 'NB27-LODGE',
  },
];

export const CONTACTS = [
  { label: 'General questions', email: CONFERENCE.email },
  { label: 'Sponsoring', email: SPONSOR_EMAIL },
  { label: 'Code of conduct reports', email: 'safety@northbound.example' },
];

export const PREVIOUS_EDITIONS = [
  { year: CONFERENCE.year - 1, note: '420 attendees, Bryggehallen' },
  { year: CONFERENCE.year - 2, note: '310 attendees, Kulturkirken Jakob' },
  { year: CONFERENCE.year - 3, note: 'The first one, 180 attendees' },
];
