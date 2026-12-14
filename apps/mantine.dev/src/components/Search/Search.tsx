import { useRouter } from 'next/router';
import { MagnifyingGlassIcon } from '@phosphor-icons/react';
import { useHotkeys } from '@mantine/hooks';
import { createSpotlight, Spotlight } from '@mantine/spotlight';
import { MDX_NAV_SEARCH_PAGES } from '@/mdx';
import { getSearchTitle } from './get-search-title';
import { searchFilter } from './search-filter';
import classes from './Search.module.css';

export const [searchStore, searchHandlers] = createSpotlight();

export function Search() {
  const router = useRouter();

  const actions = MDX_NAV_SEARCH_PAGES.filter((page) => !page.hideInSearch).map((page) => ({
    id: page.slug,
    group: page.package?.replace(/^@mantine\//, '').replaceAll('-', ' '),
    label: getSearchTitle(page),
    description:
      page.search || page.description || (page.date ? `Released ${page.date}` : undefined),
    keywords: page.searchTags?.split(',').map((tag) => tag.trim()),
    onClick: () => router.push(page.slug),
  }));

  useHotkeys([['/', () => searchHandlers.open()]]);

  return (
    <Spotlight
      store={searchStore}
      shortcut={['mod + K', 'mod + P']}
      actions={actions}
      classNames={classes}
      scrollAreaProps={{ offsetScrollbars: false }}
      tagsToIgnore={[]}
      filter={searchFilter}
      highlightQuery
      clearQueryOnClose
      radius="md"
      nothingFound="Nothing found..."
      searchProps={{
        leftSection: <MagnifyingGlassIcon size={20} />,
        placeholder: 'Search documentation...',
      }}
    />
  );
}
