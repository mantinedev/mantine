export const data = [
  {
    name: 'Projects',
    color: 'blue.7',
    children: [
      { name: 'client-app', value: 30 },
      { name: 'website', value: 12 },
      { name: 'experiments', value: 6 },
    ],
  },
  {
    name: 'Photos',
    color: 'teal.7',
    children: [
      { name: 'travel', value: 20 },
      { name: 'family', value: 12 },
    ],
  },
  {
    name: 'Downloads',
    color: 'orange.7',
    children: [
      { name: 'installers', value: 14 },
      { name: 'archives', value: 6 },
    ],
  },
];

export const salesData = [
  {
    name: 'Clothing',
    color: 'blue.7',
    children: [
      { name: 'T-shirts', value: 36000 },
      { name: 'Hoodies', value: 24000 },
    ],
  },
  {
    name: 'Footwear',
    color: 'teal.7',
    children: [
      { name: 'Sneakers', value: 22000 },
      { name: 'Boots', value: 8000 },
    ],
  },
  {
    name: 'Accessories',
    color: 'orange.7',
    children: [
      { name: 'Bags', value: 6000 },
      { name: 'Hats', value: 4000 },
    ],
  },
];

export const nestedData = [
  {
    name: 'Projects',
    color: 'blue.7',
    children: [
      {
        name: 'client-app',
        children: [
          { name: 'client-app/node_modules', value: 24 },
          { name: 'client-app/src', value: 2 },
          { name: 'client-app/public', value: 4 },
        ],
      },
      {
        name: 'website',
        children: [
          { name: 'website/node_modules', value: 8 },
          { name: 'website/src', value: 1 },
          { name: 'website/public', value: 3 },
        ],
      },
      { name: 'experiments', value: 6 },
    ],
  },
  data[1],
  data[2],
];

export const colorData = data.map((folder) => ({
  ...folder,
  color: folder.name === 'Downloads' ? '#e8590c' : folder.color,
  children: folder.children.map((child) =>
    child.name === 'client-app' ? { ...child, color: 'cyan.7' } : child
  ),
}));

export const contrastData = salesData.map((category, index) => ({
  ...category,
  color: ['blue.2', 'teal.8', 'orange.2'][index],
  children: category.children.map((product) =>
    product.name === 'T-shirts' ? { ...product, color: 'blue.8' } : product
  ),
}));

export const dataCode = `export const data = ${JSON.stringify(data, null, 2)};`;
export const salesDataCode = `export const data = ${JSON.stringify(salesData, null, 2)};`;
export const nestedDataCode = `export const data = ${JSON.stringify(nestedData, null, 2)};`;
export const colorDataCode = `export const data = ${JSON.stringify(colorData, null, 2)};`;
export const contrastDataCode = `export const data = ${JSON.stringify(contrastData, null, 2)};`;
