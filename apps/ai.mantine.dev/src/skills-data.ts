export type SkillId =
  | 'mantine-form'
  | 'mantine-combobox'
  | 'mantine-calendar'
  | 'mantine-schedule'
  | 'mantine-data-grid'
  | 'mantine-theming';

export interface SkillData {
  /** Skill folder name in the skills repository, used in the url */
  id: SkillId;

  /** Skill name displayed on the page */
  name: string;

  /** One-sentence description from the skill frontmatter */
  description: string;
}

export const SKILLS: SkillData[] = [
  {
    id: 'mantine-form',
    name: 'mantine-form',
    description: 'Build forms using @mantine/form.',
  },
  {
    id: 'mantine-combobox',
    name: 'mantine-combobox',
    description:
      "Build custom dropdown, select, autocomplete and multiselect components using Mantine's Combobox primitives.",
  },
  {
    id: 'mantine-calendar',
    name: 'mantine-calendar',
    description:
      'Build custom calendars and date pickers with @mantine/dates: per-day content and states, your own selection rules, custom periods and display-only calendars.',
  },
  {
    id: 'mantine-schedule',
    name: 'mantine-schedule',
    description:
      'Build calendars, booking and planning interfaces with @mantine/schedule: day, week, month, year and agenda views, resources, drag and drop, recurring events.',
  },
  {
    id: 'mantine-data-grid',
    name: 'mantine-data-grid',
    description:
      'Build data tables with @mantine/data-grid: server-side data, filters, selection and bulk actions, inline editing, grouping, tree data and virtualization.',
  },
  {
    id: 'mantine-theming',
    name: 'mantine-theming',
    description:
      'Create or apply a Mantine theme with themes.mantine.dev: presets, theme editor links, palettes, fonts and shadows, wired into MantineProvider.',
  },
];

export function getSkill(id: string): SkillData | undefined {
  return SKILLS.find((skill) => skill.id === id);
}
