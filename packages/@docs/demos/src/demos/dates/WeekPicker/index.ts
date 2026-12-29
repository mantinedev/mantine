import { WeekPicker } from '@mantine/dates';
import { getSharedPickerDemos } from '../_shared';
import { getDayControlPropsDemo } from '../_shared/picker-control-props.demo';

export const { usage, multiple, deselect, range, singleRange, numberOfColumns, sizeConfigurator } =
  getSharedPickerDemos(WeekPicker);
export const controlProps = getDayControlPropsDemo(WeekPicker);

export { weekValue } from './WeekPicker.demo.weekValue';
export { firstDayOfWeek } from './WeekPicker.demo.firstDayOfWeek';
export { weekControlProps } from './WeekPicker.demo.weekControlProps';
export { minMax } from './WeekPicker.demo.minMax';
export { excludeDate } from './WeekPicker.demo.excludeDate';
export { defaultDate } from './WeekPicker.demo.defaultDate';
export { hideOutsideDates } from './WeekPicker.demo.hideOutsideDates';
export { presets } from './WeekPicker.demo.presets';
export { presetsRange } from './WeekPicker.demo.presetsRange';
export { maxLevel } from './WeekPicker.demo.maxLevel';
export { fullWidth } from './WeekPicker.demo.fullWidth';
export { locale } from './WeekPicker.demo.locale';
export { nativeLevelSelect } from './WeekPicker.demo.nativeLevelSelect';
export { controller } from './WeekPicker.demo.controller';
