import type { SkillId } from '@/skills-data';
import { CALENDAR_EXAMPLES } from './mantine-calendar';
import { COMBOBOX_EXAMPLES } from './mantine-combobox';
import { DATA_GRID_EXAMPLES } from './mantine-data-grid';
import { FORM_EXAMPLES } from './mantine-form';
import { SCHEDULE_EXAMPLES } from './mantine-schedule';
import { THEMING_EXAMPLES } from './mantine-theming';
import { UI_EXAMPLES } from './mantine-ui';
import type { SkillExample } from './types';

export type { SkillExample, SkillExampleCode } from './types';

export const EXAMPLES: Record<SkillId, SkillExample[]> = {
  'mantine-form': FORM_EXAMPLES,
  'mantine-combobox': COMBOBOX_EXAMPLES,
  'mantine-calendar': CALENDAR_EXAMPLES,
  'mantine-schedule': SCHEDULE_EXAMPLES,
  'mantine-data-grid': DATA_GRID_EXAMPLES,
  'mantine-ui': UI_EXAMPLES,
  'mantine-theming': THEMING_EXAMPLES,
};
