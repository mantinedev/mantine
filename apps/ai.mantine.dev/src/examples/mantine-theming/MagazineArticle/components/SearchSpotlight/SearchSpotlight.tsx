import { IconArticle, IconHash, IconSearch } from '@tabler/icons-react';
import { Spotlight, type SpotlightActionGroupData } from '@mantine/spotlight';
import { contents, currentIssueArticles } from '../../data/article';
import { issue, relatedArticles } from '../../data/issue';

const ICON_PROPS = { size: 18, stroke: 1.75 };

function scrollToHeading(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  window.history.replaceState(null, '', `#${id}`);
}

const actions: SpotlightActionGroupData[] = [
  {
    group: 'In this article',
    actions: contents.map((heading) => ({
      id: `heading-${heading.id}`,
      label: heading.text,
      leftSection: <IconHash {...ICON_PROPS} />,
      dimmedSections: false,
      onClick: () => scrollToHeading(heading.id),
    })),
  },
  {
    group: `Issue ${issue.number} · ${issue.theme}`,
    actions: currentIssueArticles.map((item) => ({
      id: `issue-${item.id}`,
      label: item.title,
      description: `${item.section} · ${item.author} · ${item.readingMinutes} min`,
      keywords: [item.author, item.section, item.dek],
      leftSection: <IconArticle {...ICON_PROPS} />,
      dimmedSections: false,
    })),
  },
  {
    group: 'Earlier issues',
    actions: relatedArticles.map((item) => ({
      id: `related-${item.id}`,
      label: item.title,
      description: `${item.section} · Issue ${item.issueNumber}, ${item.season}`,
      keywords: [item.section],
      leftSection: <IconArticle {...ICON_PROPS} />,
      dimmedSections: false,
    })),
  },
];

export function SearchSpotlight() {
  return (
    <Spotlight
      actions={actions}
      nothingFound="Nothing in this issue matches your search"
      limit={12}
      searchProps={{
        leftSection: <IconSearch size={20} stroke={1.75} />,
        placeholder: 'Search articles, authors and sections',
        'aria-label': 'Search Margins',
      }}
    />
  );
}
