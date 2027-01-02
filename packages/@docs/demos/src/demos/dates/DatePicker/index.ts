import { DatePicker } from '@mantine/dates';
import { getSharedPickerDemos } from '../_shared';
import { getDayControlPropsDemo } from '../_shared/picker-control-props.demo';

export const { usage, multiple, deselect, range, singleRange, numberOfColumns, sizeConfigurator } =
  getSharedPickerDemos(DatePicker);
export const controlProps = getDayControlPropsDemo(DatePicker);

export { controlledDate } from './DatePicker.demo.controlledDate';
export { defaultDate } from './DatePicker.demo.defaultDate';
export { labelFormat } from './DatePicker.demo.labelFormat';
export { listFormat } from './DatePicker.demo.listFormat';
export { locale } from './DatePicker.demo.locale';
export { maxLevel } from './DatePicker.demo.maxLevel';
export { minMax } from './DatePicker.demo.minMax';
export { defaultLevel } from './DatePicker.demo.defaultLevel';
export { firstDayOfWeek } from './DatePicker.demo.firstDayOfWeek';
export { weekendDays } from './DatePicker.demo.weekendDays';
export { renderDay } from './DatePicker.demo.renderDay';
export { hideWeekdays } from './DatePicker.demo.hideWeekdays';
export { hideOutsideDates } from './DatePicker.demo.hideOutsideDates';
export { excludeDate } from './DatePicker.demo.excludeDate';
export { withWeekNumbers } from './DatePicker.demo.withWeekNumbers';
export { presets } from './DatePicker.demo.presets';
export { presetsRange } from './DatePicker.demo.presetsRange';
export { headerControlsOrder } from './DatePicker.demo.headerControlsOrder';
export { fullWidth } from './DatePicker.demo.fullWidth';
export { nativeLevelSelect } from './DatePicker.demo.nativeLevelSelect';
export { controller } from './DatePicker.demo.controller';
