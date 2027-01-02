import { YearPicker } from '@mantine/dates';
import { getSharedPickerDemos } from '../_shared';
import { getYearControlPropsDemo } from '../_shared/picker-control-props.demo';

export const { usage, multiple, deselect, range, singleRange, numberOfColumns, sizeConfigurator } =
  getSharedPickerDemos(YearPicker);
export const controlProps = getYearControlPropsDemo(YearPicker);

export { minMax } from './YearPicker.demo.minMax';
export { yearsListFormat } from './YearPicker.demo.yearsListFormat';
export { decadeLabelFormat } from './YearPicker.demo.decadeLabelFormat';
export { defaultDate } from './YearPicker.demo.defaultDate';
export { controlledDate } from './YearPicker.demo.controlledDate';
export { fullWidth } from './YearPicker.demo.fullWidth';
export { presets } from './YearPicker.demo.presets';
export { presetsRange } from './YearPicker.demo.presetsRange';
export { controller } from './YearPicker.demo.controller';
