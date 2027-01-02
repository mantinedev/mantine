import { MonthPicker } from '@mantine/dates';
import { getSharedPickerDemos } from '../_shared';
import { getMonthControlPropsDemo } from '../_shared/picker-control-props.demo';

export const { usage, multiple, deselect, range, singleRange, numberOfColumns, sizeConfigurator } =
  getSharedPickerDemos(MonthPicker);
export const controlProps = getMonthControlPropsDemo(MonthPicker);

export { controlledDate } from './MonthPicker.demo.controlledDate';
export { labelFormat } from './MonthPicker.demo.labelFormat';
export { defaultDate } from './MonthPicker.demo.defaultDate';
export { minMax } from './MonthPicker.demo.minMax';
export { listFormat } from './MonthPicker.demo.listFormat';
export { maxLevel } from './MonthPicker.demo.maxLevel';
export { locale } from './MonthPicker.demo.locale';
export { fullWidth } from './MonthPicker.demo.fullWidth';
export { presets } from './MonthPicker.demo.presets';
export { presetsRange } from './MonthPicker.demo.presetsRange';
export { nativeLevelSelect } from './MonthPicker.demo.nativeLevelSelect';
export { controller } from './MonthPicker.demo.controller';
