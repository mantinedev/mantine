export const catalog = Array.from({ length: 20 }, (_, group) => ({
  value: `category-${group}`,
  label: `Category ${group + 1}`,
  children: Array.from({ length: 100 }, (_, item) => ({
    value: `product-${group}-${item}`,
    label: `Product ${group * 100 + item + 1}`,
  })),
}));

export const catalogFile = {
  fileName: 'data.ts',
  language: 'tsx',
  code: `
export const catalog = Array.from({ length: 20 }, (_, group) => ({
  value: \`category-\${group}\`,
  label: \`Category \${group + 1}\`,
  children: Array.from({ length: 100 }, (_, item) => ({
    value: \`product-\${group}-\${item}\`,
    label: \`Product \${group * 100 + item + 1}\`,
  })),
}));
`,
};
