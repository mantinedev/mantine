const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const revenueData = MONTHS.map((month, index) => ({
  month,
  subscriptions: Math.round(18000 + index * 1900 + Math.sin(index / 1.6) * 3200),
  services: Math.round(9000 + index * 700 + Math.cos(index / 1.3) * 2600),
  marketplace: Math.round(4200 + index * 520 + Math.sin(index / 2.1) * 1400),
}));

export const ordersData = MONTHS.slice(0, 8).map((month, index) => ({
  month,
  Web: Math.round(820 + index * 60 + Math.sin(index) * 140),
  Mobile: Math.round(560 + index * 75 + Math.cos(index) * 110),
  Retail: Math.round(300 + index * 20 + Math.sin(index / 2) * 70),
}));

export const regionsData = [
  { name: 'Europe', value: 182, share: '44%', color: 'blue.6' },
  { name: 'North America', value: 124, share: '30%', color: 'cyan.5' },
  { name: 'Asia', value: 71, share: '17%', color: 'violet.5' },
  { name: 'Other', value: 35, share: '9%', color: 'gray.4' },
];

export const statsData = [
  {
    label: 'Revenue',
    value: '$412,890',
    diff: 12.4,
    color: 'blue',
    points: [8, 12, 10, 14, 13, 17, 16, 21, 24],
  },
  {
    label: 'Orders',
    value: '9,214',
    diff: 8.1,
    color: 'teal',
    points: [5, 7, 6, 9, 8, 11, 10, 12, 13],
  },
  {
    label: 'Conversion',
    value: '3.82%',
    diff: -1.3,
    color: 'orange',
    points: [12, 11, 13, 10, 11, 9, 10, 9, 8],
  },
  {
    label: 'Avg. order',
    value: '$44.80',
    diff: 4.6,
    color: 'violet',
    points: [6, 6, 7, 8, 7, 9, 9, 10, 11],
  },
];

export const candlestickData = Array.from({ length: 28 }, (_, index) => {
  const base = 120 + index * 1.6 + Math.sin(index / 2.2) * 9;
  const open = base + Math.sin(index * 1.7) * 3;
  const close = base + Math.cos(index * 1.3) * 4;
  return {
    date: `Oct ${index + 1}`,
    open,
    close,
    high: Math.max(open, close) + 2 + (index % 3),
    low: Math.min(open, close) - 2 - (index % 4),
  };
});

export const sankeyData = {
  nodes: [
    { name: 'Visit' },
    { name: 'Direct-Favourite' },
    { name: 'Page-Click' },
    { name: 'Detail-Favourite' },
    { name: 'Lost' },
  ],
  links: [
    { source: 0, target: 1, value: 3728.3 },
    { source: 0, target: 2, value: 354170 },
    { source: 2, target: 3, value: 62429 },
    { source: 2, target: 4, value: 291741 },
  ],
};

export const sunburstData = [
  { name: 'Analytics', value: 100, color: 'pink.6' },
  {
    name: 'DevOps',
    color: 'grape.6',
    children: [
      { name: 'Docker', value: 80 },
      { name: 'Kubernetes', value: 50 },
    ],
  },
  {
    name: 'Backend',
    color: 'teal.6',
    children: [
      { name: 'Node', value: 150 },
      {
        name: 'Python',
        children: [
          { name: 'Django', value: 110 },
          { name: 'FastAPI', value: 60 },
        ],
      },
      { name: 'Go', value: 50 },
    ],
  },
  {
    name: 'Frontend',
    color: 'blue.6',
    children: [
      {
        name: 'React',
        children: [
          {
            name: 'Frameworks',
            children: [
              { name: 'Next.js', value: 150 },
              { name: 'Remix', value: 40 },
            ],
          },
          { name: 'CRA', value: 20 },
        ],
      },
      { name: 'Vue', value: 90 },
      { name: 'Svelte', value: 30 },
    ],
  },
];
