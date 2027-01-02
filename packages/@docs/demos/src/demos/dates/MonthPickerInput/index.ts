import { MonthPickerInput } from '@mantine/dates';
import { getSharedPickerInputDemos } from '../_shared';
import { getPickerDecadeDemo, getPickerLocaleDemo } from '../_shared/picker-calendar.demo';
import { getMonthControlPropsDemo } from '../_shared/picker-control-props.demo';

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
} = getSharedPickerInputDemos(MonthPickerInput, 'Pick month');

export const defaultLevel = getPickerDecadeDemo(MonthPickerInput, 'Pick month');
export const controlProps = getMonthControlPropsDemo(MonthPickerInput, 'Pick month');
export const locale = getPickerLocaleDemo(MonthPickerInput, 'Pick month');

export { clearSectionMode } from './MonthPickerInput.demo.clearSectionMode';
export { valueFormat } from './MonthPickerInput.demo.valueFormat';
export { disabled } from './MonthPickerInput.demo.disabled';
export { minMax } from './MonthPickerInput.demo.minMax';
export { labelFormat } from './MonthPickerInput.demo.labelFormat';
export { listFormat } from './MonthPickerInput.demo.listFormat';
export { maxLevel } from './MonthPickerInput.demo.maxLevel';
export { presets } from './MonthPickerInput.demo.presets';
export { presetsRange } from './MonthPickerInput.demo.presetsRange';
export { nativeLevelSelect } from './MonthPickerInput.demo.nativeLevelSelect';
export { controller } from './MonthPickerInput.demo.controller';
