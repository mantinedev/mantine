import { DatePickerInput } from '@mantine/dates';
import { getSharedPickerInputDemos } from '../_shared';
import {
  getPickerCalendarSettingsDemos,
  getPickerLocaleDemo,
} from '../_shared/picker-calendar.demo';
import { getDayControlPropsDemo } from '../_shared/picker-control-props.demo';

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
} = getSharedPickerInputDemos(DatePickerInput, 'Pick date');

export const locale = getPickerLocaleDemo(DatePickerInput, 'Pick date');
export const controlProps = getDayControlPropsDemo(DatePickerInput, 'Pick date');
export const { defaultLevel, maxLevel, firstDayOfWeek } = getPickerCalendarSettingsDemos(
  DatePickerInput,
  'Pick date'
);

export { clearSectionMode } from './DatePickerInput.demo.clearSectionMode';
export { valueFormat } from './DatePickerInput.demo.valueFormat';
export { disabled } from './DatePickerInput.demo.disabled';
export { presets } from './DatePickerInput.demo.presets';
export { presetsRange } from './DatePickerInput.demo.presetsRange';
export { minMax } from './DatePickerInput.demo.minMax';
export { renderDay } from './DatePickerInput.demo.renderDay';
export { excludeDate } from './DatePickerInput.demo.excludeDate';
export { hideOutsideDates } from './DatePickerInput.demo.hideOutsideDates';
export { hideWeekdays } from './DatePickerInput.demo.hideWeekdays';
export { labelFormat } from './DatePickerInput.demo.labelFormat';
export { listFormat } from './DatePickerInput.demo.listFormat';
export { weekendDays } from './DatePickerInput.demo.weekendDays';
export { withWeekNumbers } from './DatePickerInput.demo.withWeekNumbers';
export { headerControlsOrder } from './DatePickerInput.demo.headerControlsOrder';
export { nativeLevelSelect } from './DatePickerInput.demo.nativeLevelSelect';
export { controller } from './DatePickerInput.demo.controller';
