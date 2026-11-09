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

export interface OtherSkillData {
  /** Skill folder name in the skills repository */
  id: string;

  /** One or two sentences displayed on the home page */
  description: string;
}

export const SKILLS_REPOSITORY = 'https://github.com/mantinedev/skills';

export function getInstallCommand(id?: string) {
  return id ? `npx skills add mantinedev/skills --skill ${id}` : 'npx skills add mantinedev/skills';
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

/** Skills without examples on the site */
export const OTHER_SKILLS: OtherSkillData[] = [
  {
    id: 'mantine-ui',
    description:
      'Visual and component decisions: which component fits the data, button variants, text hierarchy, surfaces and spacing. Task skills load it for everything around the logic.',
  },
  {
    id: 'mantine-testing',
    description:
      'Component tests with React Testing Library in jsdom: render setup, every Mantine input, modals, notifications and forms. Task skills load it when tests are part of the job.',
  },
  {
    id: 'mantine-custom-components',
    description:
      'Custom components that work like Mantine ones: factory functions, Styles API, CSS variables and theme defaults.',
  },
];

export function getSkill(id: string): SkillData | undefined {
  return SKILLS.find((skill) => skill.id === id);
}
