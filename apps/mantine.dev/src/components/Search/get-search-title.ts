import type { Frontmatter } from '@/types';

export function getSearchTitle(page: Frontmatter) {
  const prefix = page.searchPrefix || (page.package === '@mantine/data-grid' && 'DataGrid');
  return prefix && !page.title.startsWith(prefix) ? `${prefix}: ${page.title}` : page.title;
}
