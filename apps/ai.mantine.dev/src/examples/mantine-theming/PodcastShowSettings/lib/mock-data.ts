export type Role = 'owner' | 'admin' | 'editor';

export interface Show {
  id: string;
  title: string;
  cover: string;
  episodeCount: number;
}

export interface Episode {
  id: string;
  showId: string;
  number: number;
  title: string;
  publishedAt: Date;
  durationMinutes: number;
}

export type PlatformId = 'apple' | 'spotify' | 'youtube' | 'amazon' | 'pocketcasts';

export type Distribution =
  | { platform: PlatformId; status: 'connected'; since: Date; listingUrl: string }
  | { platform: PlatformId; status: 'pending'; since: Date }
  | { platform: PlatformId; status: 'not-connected' };

export interface Member {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  role: Role;
  lastActive: Date;
}

export interface Invitation {
  id: string;
  email: string;
  role: Exclude<Role, 'owner'>;
  sentAt: Date;
}

export interface DnsRecord {
  type: 'CNAME' | 'TXT';
  host: string;
  value: string;
}

export interface CustomDomain {
  name: string;
  status: 'pending' | 'verified';
  since: Date;
  lastChecked: Date;
}

export interface ShowSettings {
  showId: string;
  title: string;
  author: string;
  description: string;
  cover: string;
  categories: { category: string; subcategory: string | null }[];
  language: string;
  explicit: boolean;
  ownerEmail: string;
  copyright: string;
  rssUrl: string;
  published: boolean;
  distribution: Distribution[];
  domain: CustomDomain | null;
  members: Member[];
  invitations: Invitation[];
}

export const CURRENT_USER_ID = 'maya';

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;
const MINUTE = 60 * 1000;

const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?w=600&h=600&fit=crop`;
const avatar = (n: number) =>
  `https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/avatars/avatar-${n}.png`;

export const SHOWS: Show[] = [
  {
    id: 'low-tide-stories',
    title: 'Low Tide Stories',
    cover: unsplash('1505142468610-359e7d316be0'),
    episodeCount: 86,
  },
  {
    id: 'the-night-ferry',
    title: 'The Night Ferry',
    cover: unsplash('1519681393784-d120267933ba'),
    episodeCount: 42,
  },
  {
    id: 'harbor-notes',
    title: 'Harbor Notes',
    cover: unsplash('1500530855697-b586d89ba3ee'),
    episodeCount: 12,
  },
];

const EPISODE_TITLES: Record<string, string[]> = {
  'low-tide-stories': [
    'The lighthouse keeper’s last logbook',
    'What the mudflats remember',
    'Salt, rope and a borrowed boat',
    'The village that moved inland',
    'Night swimmers of Saint Ives',
    'A tide table from 1953',
  ],
  'the-night-ferry': [
    'Crossing at 2 a.m.',
    'The deckhand who never slept',
    'Fog over the strait',
    'Passengers without tickets',
    'The radio operator’s daughter',
  ],
  'harbor-notes': [
    'Rebuilding the old pier',
    'Fish market at dawn',
    'Sail makers of the north quay',
    'Harbor seals and the new marina',
  ],
};

export function createEpisodes(now: number): Episode[] {
  return SHOWS.flatMap((show) =>
    EPISODE_TITLES[show.id].map((title, index) => ({
      id: `${show.id}-${show.episodeCount - index}`,
      showId: show.id,
      number: show.episodeCount - index,
      title,
      publishedAt: new Date(now - (index * 7 + 2) * DAY),
      durationMinutes: 28 + ((index * 13) % 25),
    }))
  );
}

function lowTideStories(now: number): ShowSettings {
  return {
    showId: 'low-tide-stories',
    title: 'Low Tide Stories',
    author: 'Maya Okafor',
    description:
      'Every week, Maya Okafor walks a stretch of coastline at low tide and follows a story the sea left behind: a shipwreck, a drowned village, a family of fishermen, a lighthouse logbook. Field recordings, interviews and archive tape from the edges of the map.',
    cover: SHOWS[0].cover,
    categories: [
      { category: 'Society & Culture', subcategory: 'Documentary' },
      { category: 'History', subcategory: null },
    ],
    language: 'en',
    explicit: false,
    ownerEmail: 'maya@lowtidestories.com',
    copyright: '© 2026 Low Tide Media',
    rssUrl: 'https://feeds.tidecast.fm/low-tide-stories/rss.xml',
    published: true,
    distribution: [
      {
        platform: 'apple',
        status: 'connected',
        since: new Date(now - 412 * DAY),
        listingUrl: 'https://podcasts.apple.com/podcast/low-tide-stories/id1648213907',
      },
      {
        platform: 'spotify',
        status: 'connected',
        since: new Date(now - 405 * DAY),
        listingUrl: 'https://open.spotify.com/show/4kTq9dXwR2mPzLb7aVcN1e',
      },
      { platform: 'youtube', status: 'pending', since: new Date(now - 3 * DAY) },
      { platform: 'amazon', status: 'not-connected' },
      {
        platform: 'pocketcasts',
        status: 'connected',
        since: new Date(now - 380 * DAY),
        listingUrl: 'https://pca.st/podcast/low-tide-stories',
      },
    ],
    domain: {
      name: 'listen.lowtidestories.com',
      status: 'pending',
      since: new Date(now - 1 * DAY - 5 * HOUR),
      lastChecked: new Date(now - 42 * MINUTE),
    },
    members: [
      {
        id: CURRENT_USER_ID,
        name: 'Maya Okafor',
        email: 'maya@lowtidestories.com',
        avatar: avatar(2),
        role: 'owner',
        lastActive: new Date(now - 2 * MINUTE),
      },
      {
        id: 'jonas',
        name: 'Jonas Lindqvist',
        email: 'jonas@lowtidestories.com',
        avatar: avatar(7),
        role: 'admin',
        lastActive: new Date(now - 3 * HOUR),
      },
      {
        id: 'priya',
        name: 'Priya Raman',
        email: 'priya.raman@fieldsound.studio',
        avatar: avatar(4),
        role: 'editor',
        lastActive: new Date(now - 2 * DAY),
      },
      {
        id: 'tom',
        name: 'Tom Achterberg',
        email: 'tom@achterberg.audio',
        avatar: null,
        role: 'editor',
        lastActive: new Date(now - 16 * DAY),
      },
    ],
    invitations: [
      {
        id: 'inv-1',
        email: 'lena.fischer@wavelength.fm',
        role: 'editor',
        sentAt: new Date(now - 2 * DAY - 4 * HOUR),
      },
    ],
  };
}

function otherShow(now: number, show: Show, author: string, email: string): ShowSettings {
  const base = lowTideStories(now);
  return {
    ...base,
    showId: show.id,
    title: show.title,
    author,
    description: `${show.title} is a Tidecast original about the people who work on the water.`,
    cover: show.cover,
    categories: [{ category: 'Society & Culture', subcategory: 'Places & Travel' }],
    ownerEmail: email,
    copyright: `© 2026 ${author}`,
    rssUrl: `https://feeds.tidecast.fm/${show.id}/rss.xml`,
    distribution: base.distribution.map((item) =>
      item.platform === 'apple' || item.platform === 'spotify'
        ? item
        : { platform: item.platform, status: 'not-connected' }
    ),
    domain: null,
    members: base.members.slice(0, 2),
    invitations: [],
  };
}

export function createShowSettings(now: number): Record<string, ShowSettings> {
  return {
    'low-tide-stories': lowTideStories(now),
    'the-night-ferry': otherShow(now, SHOWS[1], 'Maya Okafor', 'maya@nightferry.fm'),
    'harbor-notes': otherShow(now, SHOWS[2], 'Maya Okafor', 'maya@harbornotes.org'),
  };
}

export function getDnsRecords(domain: string, showId: string): DnsRecord[] {
  return [
    { type: 'CNAME', host: domain, value: 'custom.tidecast.fm' },
    {
      type: 'TXT',
      host: `_tidecast.${domain}`,
      value: `tidecast-verify=${showId.replace(/-/g, '').slice(0, 6)}-8f3a91c2d7e4`,
    },
  ];
}

export const createInvitation = (email: string, role: Invitation['role']): Invitation => ({
  id: `inv-${Date.now()}`,
  email,
  role,
  sentAt: new Date(),
});
