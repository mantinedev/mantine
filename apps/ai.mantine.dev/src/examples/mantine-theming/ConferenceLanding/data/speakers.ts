export type Topic =
  | 'css'
  | 'performance'
  | 'accessibility'
  | 'react'
  | 'tooling'
  | 'design-systems';
export type Level = 'beginner' | 'intermediate' | 'advanced';

export const TOPICS: { value: Topic; label: string }[] = [
  { value: 'css', label: 'CSS' },
  { value: 'performance', label: 'Performance' },
  { value: 'accessibility', label: 'Accessibility' },
  { value: 'react', label: 'React' },
  { value: 'tooling', label: 'Tooling' },
  { value: 'design-systems', label: 'Design systems' },
];

export const TOPIC_LABELS = Object.fromEntries(
  TOPICS.map((topic) => [topic.value, topic.label])
) as Record<Topic, string>;

export const LEVELS: Record<Level, { label: string; color: string }> = {
  beginner: { label: 'Beginner', color: 'green' },
  intermediate: { label: 'Intermediate', color: 'blue' },
  advanced: { label: 'Advanced', color: 'red' },
};

export interface Talk {
  title: string;
  abstract: string;
  level: Level;
  topics: Topic[];
}

export interface Speaker {
  id: string;
  name: string;
  role: string;
  company: string;
  city: string;
  bio: string;
  photo: string | null;
  links: { github?: string; bluesky?: string; website?: string };
  talk: Talk;
}

const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=480&h=600&fit=crop&crop=faces&auto=format&q=75`;

export const SPEAKERS: Speaker[] = [
  {
    id: 'ingrid-solberg',
    name: 'Ingrid Solberg',
    role: 'Principal engineer',
    company: 'Northpay',
    city: 'Oslo',
    bio: 'Ingrid leads the web platform group behind a payment app used by millions of Nordics every day. She has spent fifteen years making big frontends small again and still reviews every bundle size regression herself.',
    photo: photo('1494790108377-be9c29b29330'),
    links: {
      github: 'https://github.com/ingridsolberg',
      bluesky: 'https://bsky.app/profile/ingrid.bsky.social',
      website: 'https://ingridsolberg.example',
    },
    talk: {
      title: 'The web we ship in 2030',
      abstract:
        'Where is the platform heading, and what should a frontend team stop building by hand? A tour of the browser features landing over the next few years, from scoped styles to view transitions across documents, and the habits we can retire once they arrive.',
      level: 'beginner',
      topics: ['css', 'performance'],
    },
  },
  {
    id: 'mateo-alvarez',
    name: 'Mateo Álvarez',
    role: 'Staff engineer',
    company: 'Cartwheel',
    city: 'Barcelona',
    bio: 'Mateo works on the storefront rendering pipeline at Cartwheel and contributes to React Server Components tooling. Before that he built trading dashboards where a dropped frame cost real money.',
    photo: photo('1507003211169-0a1dd7228f2d'),
    links: {
      github: 'https://github.com/mateoalvarez',
      bluesky: 'https://bsky.app/profile/mateo.bsky.social',
    },
    talk: {
      title: 'Streaming server components without the waterfall',
      abstract:
        'Server components promise less JavaScript, but a careless data layer turns them into a request waterfall. We will profile a real storefront, find the slow boundaries and restructure them so the first byte and the largest paint both arrive sooner.',
      level: 'advanced',
      topics: ['react', 'performance'],
    },
  },
  {
    id: 'amara-okafor',
    name: 'Amara Okafor',
    role: 'Accessibility lead',
    company: 'Broadsheet Media',
    city: 'London',
    bio: 'Amara audits and fixes interfaces used by tens of millions of people, and trains product teams to catch issues before they ship. She writes the accessibility guidelines her newsroom’s designers actually read.',
    photo: photo('1438761681033-6461ffad8d80'),
    links: {
      github: 'https://github.com/amaraokafor',
      website: 'https://amaraokafor.example',
    },
    talk: {
      title: 'Screen readers are not the whole story',
      abstract:
        'Most accessibility work stops at a screen reader check. This talk covers the people we forget: switch users, voice control, magnification and cognitive load, with live demos of each and the small markup changes that help all of them.',
      level: 'beginner',
      topics: ['accessibility'],
    },
  },
  {
    id: 'jonas-berg',
    name: 'Jonas Berg',
    role: 'Design systems engineer',
    company: 'Tonearm',
    city: 'Stockholm',
    bio: 'Jonas maintains the component library used by every Tonearm web surface. He cares about tokens, naming and the boring governance work that keeps a design system alive past its second year.',
    photo: photo('1472099645785-5658abf4ff4e'),
    links: {
      github: 'https://github.com/jonasberg',
      bluesky: 'https://bsky.app/profile/jonasberg.bsky.social',
      website: 'https://jonasberg.example',
    },
    talk: {
      title: 'Tokens that survive a rebrand',
      abstract:
        'A rebrand is the real test of a design system. We walk through how Tonearm restructured its tokens into three tiers, migrated two hundred components without a freeze, and what we would name differently next time.',
      level: 'intermediate',
      topics: ['design-systems', 'css'],
    },
  },
  {
    id: 'priya-raman',
    name: 'Priya Raman',
    role: 'Performance engineer',
    company: 'Kleskassen',
    city: 'Berlin',
    bio: 'Priya runs the web performance guild at Kleskassen and owns the real-user monitoring that tells two hundred engineers when they made the site slower. She speaks fluent flame chart.',
    photo: photo('1544005313-94ddf0286df2'),
    links: {
      github: 'https://github.com/priyaraman',
      bluesky: 'https://bsky.app/profile/priya.bsky.social',
    },
    talk: {
      title: 'INP in the wild: fixing the slowest tap on the page',
      abstract:
        'Interaction to Next Paint punishes the one handler you forgot about. Using field data from a large e-commerce site, we find long tasks, yield to the main thread at the right moments and measure what each change was worth.',
      level: 'advanced',
      topics: ['performance'],
    },
  },
  {
    id: 'erik-lindqvist',
    name: 'Erik Lindqvist',
    role: 'Frontend architect',
    company: 'Torget',
    city: 'Oslo',
    bio: 'Erik has rebuilt the build pipeline of Norway’s largest marketplace three times and is determined that the third time is the last. He maintains a handful of open source Vite plugins.',
    photo: photo('1500648767791-00dcc994a43e'),
    links: {
      github: 'https://github.com/eriklindqvist',
      website: 'https://eriklindqvist.example',
    },
    talk: {
      title: 'A monorepo that builds in under a minute',
      abstract:
        'Forty apps, three hundred packages and a CI bill nobody wanted to look at. We cover task graphs, remote caching, and the dependency rules that took our full build from eighteen minutes to fifty seconds.',
      level: 'intermediate',
      topics: ['tooling'],
    },
  },
  {
    id: 'sofia-marchetti',
    name: 'Sofia Marchetti',
    role: 'CSS specialist',
    company: 'Independent',
    city: 'Milan',
    bio: 'Sofia consults for teams who want to delete their CSS-in-JS runtime. She writes a weekly newsletter on new CSS features and has opinions about the cascade that she will happily share.',
    photo: photo('1534528741775-53994a69daeb'),
    links: {
      github: 'https://github.com/sofiamarchetti',
      bluesky: 'https://bsky.app/profile/sofia.bsky.social',
      website: 'https://sofiamarchetti.example',
    },
    talk: {
      title: 'Container queries in production',
      abstract:
        'Components that adapt to their container, not the viewport, change how we design layouts. Real examples from three client projects: where container queries replaced JavaScript, where they surprised us and how to roll them out safely.',
      level: 'intermediate',
      topics: ['css', 'design-systems'],
    },
  },
  {
    id: 'kwame-mensah',
    name: 'Kwame Mensah',
    role: 'Senior engineer',
    company: 'Edgewise',
    city: 'Amsterdam',
    bio: 'Kwame works on developer tooling at Edgewise and spends too much time reading compiler output. He previously built the type-checking pipeline of a large open source framework.',
    photo: photo('1506794778202-cad84cf45f1d'),
    links: {
      github: 'https://github.com/kwamemensah',
      bluesky: 'https://bsky.app/profile/kwame.bsky.social',
    },
    talk: {
      title: 'What the React Compiler does to your code',
      abstract:
        'Memoization is now automatic, but what exactly does the compiler produce? We read its output together, see which patterns it cannot optimise and learn how to write components it understands.',
      level: 'advanced',
      topics: ['react', 'tooling'],
    },
  },
  {
    id: 'hanna-virtanen',
    name: 'Hanna Virtanen',
    role: 'Engineering manager',
    company: 'Matbud',
    city: 'Helsinki',
    bio: 'Hanna manages the consumer web team at Matbud and spent the last year making checkout usable with a keyboard alone. She believes accessibility is a team habit, not a ticket.',
    photo: photo('1531123897727-8f129e1688ce'),
    links: {
      github: 'https://github.com/hannavirtanen',
      website: 'https://hannavirtanen.example',
    },
    talk: {
      title: 'Accessible forms that people finish',
      abstract:
        'Error messages that make sense, focus that lands in the right place and labels that survive translation. Lessons from rebuilding a food delivery checkout and the conversion numbers that followed.',
      level: 'beginner',
      topics: ['accessibility', 'react'],
    },
  },
  {
    id: 'lars-haugen',
    name: 'Lars Haugen',
    role: 'Creative developer',
    company: 'Stavkirke Studio',
    city: 'Bergen',
    bio: 'Lars builds interactive stories for Norwegian newspapers and museums, mostly with SVG and too much CSS animation. He teaches motion design at Bergen School of Architecture.',
    photo: photo('1519085360753-af0119f7cbe7'),
    links: {
      github: 'https://github.com/larshaugen',
      bluesky: 'https://bsky.app/profile/lars.bsky.social',
    },
    talk: {
      title: 'Motion that respects the reader',
      abstract:
        'Scroll-driven animation is now pure CSS, which makes it easy to overdo. How to design motion that explains rather than decorates, honour reduced-motion preferences and keep it all at sixty frames per second.',
      level: 'intermediate',
      topics: ['css', 'accessibility'],
    },
  },
  {
    id: 'yuki-tanaka',
    name: 'Yuki Tanaka',
    role: 'Tech lead',
    company: 'Kumo Labs',
    city: 'Tokyo',
    bio: 'Yuki leads the web client team at Kumo Labs and maintains a popular testing library. She is interested in how teams test interfaces without testing implementation details.',
    photo: null,
    links: {
      github: 'https://github.com/yukitanaka',
      bluesky: 'https://bsky.app/profile/yuki.bsky.social',
    },
    talk: {
      title: 'Testing a design system without screenshots of everything',
      abstract:
        'Visual regression suites grow until nobody reads the diffs. A layered strategy for component libraries: accessibility checks, interaction tests and a small, curated set of visual snapshots that actually catch bugs.',
      level: 'intermediate',
      topics: ['design-systems', 'tooling'],
    },
  },
  {
    id: 'oskar-nilsen',
    name: 'Oskar Nilsen',
    role: 'Co-founder',
    company: 'Fjordbyte',
    city: 'Trondheim',
    bio: 'Oskar co-founded a small studio that builds offline-first apps for the offshore industry, where the network is a rumour. He has strong feelings about service workers and stronger ones about coffee.',
    photo: null,
    links: {
      github: 'https://github.com/oskarnilsen',
      website: 'https://fjordbyte.example',
    },
    talk: {
      title: 'Offline first, from a boat in the North Sea',
      abstract:
        'Our users work on vessels with a satellite link that drops for hours. The closing keynote: what building for the worst network taught us about caching, sync conflicts and honest loading states, and why every app should be designed this way.',
      level: 'beginner',
      topics: ['performance', 'react'],
    },
  },
];

export const SPEAKERS_BY_ID = Object.fromEntries(
  SPEAKERS.map((speaker) => [speaker.id, speaker])
) as Record<string, Speaker>;
