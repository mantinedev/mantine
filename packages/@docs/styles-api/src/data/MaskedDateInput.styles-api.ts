import type { MaskedDateInputFactory } from '@mantine/dates';
import type { StylesApiData } from '../types';
import { CalendarStylesApi, MonthStylesApi } from './Dates.styles-api';
import { InputStylesApi, InputWrapperStylesApi } from './Input.styles-api';

export const MaskedDateInputStylesApi: StylesApiData<MaskedDateInputFactory> = {
  selectors: {
    ...InputStylesApi.selectors,
    ...InputWrapperStylesApi.selectors,
    ...CalendarStylesApi.selectors,
    fieldsRoot: 'A wrapper element for all field groups',
    fieldsGroup: 'A wrapper element for date/time fields',
    field: 'Day/month/year/hours/minutes/seconds input field',
    fieldSizer:
      'Wraps each field and sizes it to the wider of its placeholder and value, set font styles on it together with field',
    dateSeparator: 'Separator between date fields',
    timeSeparator: 'Separator between time fields',
    dropdown: 'Popover dropdown containing calendar',
    presetsRoot: 'Wrapper around the calendar and presets list',
    presetsList: 'Presets wrapper element',
    presetButton: 'Preset button',
  },
  vars: {},
  modifiers: [...(MonthStylesApi.modifiers as any)],
};
