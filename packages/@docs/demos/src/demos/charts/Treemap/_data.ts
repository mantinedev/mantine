export const data = [
  { name: 'Charts', value: 240, color: 'blue.7' },
  { name: 'Editor', value: 180, color: 'blue.7' },
  { name: 'React DOM', value: 130, color: 'blue.7' },
  { name: 'Application', value: 100, color: 'blue.7' },
  { name: 'Router', value: 60, color: 'blue.7' },
  { name: 'Date utilities', value: 40, color: 'blue.7' },
  { name: 'Validation', value: 30, color: 'blue.7' },
  { name: 'Icons', value: 20, color: 'blue.7' },
];

export const nestedData = [
  {
    name: 'dashboard.js',
    color: 'blue.7',
    children: [
      { name: 'Charts', value: 240 },
      { name: 'Application', value: 100 },
    ],
  },
  {
    name: 'vendor.js',
    color: 'teal.7',
    children: [
      { name: 'React DOM', value: 130 },
      { name: 'Router', value: 60 },
      { name: 'Date utilities', value: 40 },
      { name: 'Validation', value: 30 },
    ],
  },
  {
    name: 'editor.js',
    color: 'orange.8',
    children: [
      { name: 'Editor', value: 180 },
      { name: 'Icons', value: 20 },
    ],
  },
];

export const salesData = [
  { name: 'T-shirts', value: 36000, color: 'blue.7' },
  { name: 'Hoodies', value: 24000, color: 'blue.7' },
  { name: 'Sneakers', value: 22000, color: 'teal.7' },
  { name: 'Boots', value: 8000, color: 'teal.7' },
  { name: 'Bags', value: 6000, color: 'orange.8' },
  { name: 'Hats', value: 4000, color: 'orange.8' },
];

export const colorData = data.map((item, index) => ({
  ...item,
  color: ['blue.7', '#0c8599', 'rgb(230, 119, 0)', 'var(--mantine-color-grape-8)'][index % 4],
}));

export const contrastData = data.map((item, index) => ({
  ...item,
  color: index % 2 === 0 ? 'blue.2' : 'blue.8',
}));

export const lightData = data.map((item) => ({ ...item, color: 'blue.1' }));

export const dataCode = `export const data = ${JSON.stringify(data, null, 2)};`;
export const nestedDataCode = `export const data = ${JSON.stringify(nestedData, null, 2)};`;
export const salesDataCode = `export const data = ${JSON.stringify(salesData, null, 2)};`;
export const colorDataCode = `export const data = ${JSON.stringify(colorData, null, 2)};`;
export const contrastDataCode = `export const data = ${JSON.stringify(contrastData, null, 2)};`;
export const lightDataCode = `export const data = ${JSON.stringify(lightData, null, 2)};`;
