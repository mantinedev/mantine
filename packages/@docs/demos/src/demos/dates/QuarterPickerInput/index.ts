import 'dayjs/locale/ru';
import { QuarterPickerInput } from '@mantine/dates';
import { getSharedPickerInputDemos } from '../_shared';
import { createPickerDemo } from '../_shared/create-picker-demo';
import { getPickerDecadeDemo, getPickerHeaderDemo } from '../_shared/picker-calendar.demo';
import { getQuarterControlPropsDemo } from '../_shared/picker-control-props.demo';

const demo = createPickerDemo(QuarterPickerInput, 'Pick quarter');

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
} = getSharedPickerInputDemos(QuarterPickerInput, 'Pick quarter');

export const defaultLevel = getPickerDecadeDemo(QuarterPickerInput, 'Pick quarter');
export const controlProps = getQuarterControlPropsDemo(QuarterPickerInput, 'Pick quarter');
export const headerControlsOrder = getPickerHeaderDemo(QuarterPickerInput, 'Pick quarter');
export const locale = demo(
  { locale: 'ru', quartersListFormat: 'MMM' },
  `locale="ru"
      quartersListFormat="MMM"`,
  "import 'dayjs/locale/ru';\n"
);
export const labelFormat = demo(
  { yearLabelFormat: 'YYYY [year]', decadeLabelFormat: 'YY' },
  `yearLabelFormat="YYYY [year]"
      decadeLabelFormat="YY"`
);
export const listFormat = demo(
  { quartersListFormat: '[Quarter] Q', yearsListFormat: 'YY' },
  `quartersListFormat="[Quarter] Q"
      yearsListFormat="YY"`
);

export { valueFormat } from './QuarterPickerInput.demo.valueFormat';
export { disabled } from './QuarterPickerInput.demo.disabled';
export { minMax } from './QuarterPickerInput.demo.minMax';
export { presets } from './QuarterPickerInput.demo.presets';
export { presetsRange } from './QuarterPickerInput.demo.presetsRange';
export { maxLevel } from './QuarterPickerInput.demo.maxLevel';
export { clearSectionMode } from './QuarterPickerInput.demo.clearSectionMode';
export { nativeLevelSelect } from './QuarterPickerInput.demo.nativeLevelSelect';
export { controller } from './QuarterPickerInput.demo.controller';
