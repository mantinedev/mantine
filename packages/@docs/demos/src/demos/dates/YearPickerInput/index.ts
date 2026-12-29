import { YearPickerInput } from '@mantine/dates';
import { getSharedPickerInputDemos } from '../_shared';
import { getYearControlPropsDemo } from '../_shared/picker-control-props.demo';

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
} = getSharedPickerInputDemos(YearPickerInput, 'Pick year');

export const controlProps = getYearControlPropsDemo(YearPickerInput, 'Pick year');

export { clearSectionMode } from './YearPickerInput.demo.clearSectionMode';
export { valueFormat } from './YearPickerInput.demo.valueFormat';
export { disabled } from './YearPickerInput.demo.disabled';
export { minMax } from './YearPickerInput.demo.minMax';
export { yearsListFormat } from './YearPickerInput.demo.yearsListFormat';
export { decadeLabelFormat } from './YearPickerInput.demo.decadeLabelFormat';
export { presets } from './YearPickerInput.demo.presets';
export { presetsRange } from './YearPickerInput.demo.presetsRange';
export { controller } from './YearPickerInput.demo.controller';
