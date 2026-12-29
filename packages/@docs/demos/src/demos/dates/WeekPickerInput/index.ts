import { WeekPickerInput } from '@mantine/dates';
import { getSharedPickerInputDemos } from '../_shared';
import { getPickerCalendarDemos } from '../_shared/picker-calendar.demo';

export const {
  usage,
  deselect,
  singleRange,
  defaultDate,
  controlledDate,
  numberOfColumns,
  multiple,
  pills,
  range,
  configurator,
  validationStates,
  dropdownType,
  applyOnSubmit,
  icon,
  clearable,
  valueFormatter,
} = getSharedPickerInputDemos(WeekPickerInput, 'Pick week');

export const {
  defaultLevel,
  maxLevel,
  firstDayOfWeek,
  controlProps,
  excludeDate,
  hideOutsideDates,
  hideWeekdays,
  weekendDays,
  labelFormat,
  listFormat,
  renderDay,
  headerControlsOrder,
  locale,
} = getPickerCalendarDemos(WeekPickerInput, 'Pick week');

export { weekValue } from './WeekPickerInput.demo.weekValue';
export { weekControlProps } from './WeekPickerInput.demo.weekControlProps';
export { valueFormat } from './WeekPickerInput.demo.valueFormat';
export { weekNumberFormatter } from './WeekPickerInput.demo.weekNumberFormatter';
export { disabled } from './WeekPickerInput.demo.disabled';
export { minMax } from './WeekPickerInput.demo.minMax';
export { presets } from './WeekPickerInput.demo.presets';
export { presetsRange } from './WeekPickerInput.demo.presetsRange';
export { clearSectionMode } from './WeekPickerInput.demo.clearSectionMode';
export { nativeLevelSelect } from './WeekPickerInput.demo.nativeLevelSelect';
export { controller } from './WeekPickerInput.demo.controller';
