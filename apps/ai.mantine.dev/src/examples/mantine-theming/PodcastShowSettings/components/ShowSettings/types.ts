import type { UseFormReturnType } from '@mantine/form';
import type { Member, ShowSettings } from '../../lib/mock-data';

export interface CategoryRow {
  id: string;
  category: string | null;
  subcategory: string | null;
}

export interface SettingsValues {
  details: {
    title: string;
    author: string;
    description: string;
    language: string | null;
    explicit: boolean;
    ownerEmail: string;
    copyright: string;
  };
  cover: {
    url: string;
    fileName: string | null;
  };
  categories: CategoryRow[];
  website: {
    domain: string;
  };
  team: {
    members: Member[];
  };
}

export type SettingsFormType = UseFormReturnType<SettingsValues>;

export type SectionKey =
  | 'details'
  | 'cover'
  | 'categories'
  | 'distribution'
  | 'website'
  | 'team'
  | 'danger';

export const SECTIONS: { id: SectionKey; label: string }[] = [
  { id: 'details', label: 'Show details' },
  { id: 'cover', label: 'Cover art' },
  { id: 'categories', label: 'Categories' },
  { id: 'distribution', label: 'Distribution' },
  { id: 'website', label: 'Website' },
  { id: 'team', label: 'Team' },
  { id: 'danger', label: 'Danger zone' },
];

export const sectionId = (key: SectionKey) => `settings-${key}`;

export const createCategoryRow = (
  category: string | null = null,
  subcategory: string | null = null
): CategoryRow => ({ id: Math.random().toString(36).slice(2), category, subcategory });

export function toValues(settings: ShowSettings): SettingsValues {
  return {
    details: {
      title: settings.title,
      author: settings.author,
      description: settings.description,
      language: settings.language,
      explicit: settings.explicit,
      ownerEmail: settings.ownerEmail,
      copyright: settings.copyright,
    },
    cover: { url: settings.cover, fileName: null },
    categories: settings.categories.map((item, index) => ({
      id: `saved-${index}`,
      category: item.category,
      subcategory: item.subcategory,
    })),
    website: { domain: settings.domain?.name ?? '' },
    team: { members: settings.members },
  };
}

export function applyValues(
  settings: ShowSettings,
  values: SettingsValues,
  now: number
): ShowSettings {
  const domainName = values.website.domain.trim().toLowerCase();
  const domainChanged = domainName !== (settings.domain?.name ?? '');

  return {
    ...settings,
    ...values.details,
    language: values.details.language ?? settings.language,
    cover: values.cover.url,
    categories: values.categories.map(({ category, subcategory }) => ({
      category: category!,
      subcategory,
    })),
    domain: !domainName
      ? null
      : domainChanged
        ? { name: domainName, status: 'pending', since: new Date(now), lastChecked: new Date(now) }
        : settings.domain,
    members: values.team.members,
  };
}
