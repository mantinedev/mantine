import { InlineDateTimePicker } from '@mantine/dates';
import { createPickerDemo } from '../_shared/create-picker-demo';
import {
  getInlinePresetsDemo,
  getSharedDateTimePickerDemos,
} from '../_shared/get-shared-date-time-picker-demos';
import { getPickerSizeConfiguratorDemo } from '../_shared/picker-sizeConfigurator.demo';

const demo = createPickerDemo(InlineDateTimePicker);

export const {
  singleRange,
  presetsRange,
  defaultDate,
  controlledDate,
  minMax,
  defaultLevel,
  maxLevel,
  controlProps,
  excludeDate,
  hideOutsideDates,
  hideWeekdays,
  weekendDays,
  firstDayOfWeek,
  labelFormat,
  listFormat,
  withWeekNumbers,
  renderDay,
  headerControlsOrder,
  locale,
} = getSharedDateTimePickerDemos(InlineDateTimePicker);

export const presets = getInlinePresetsDemo(InlineDateTimePicker);
export const sizeConfigurator = getPickerSizeConfiguratorDemo(InlineDateTimePicker);
export const fullWidth = demo({ fullWidth: false }, 'fullWidth={false}', '', 400);
export const nativeLevelSelect = demo({ withNativeLevelSelect: true }, 'withNativeLevelSelect');

export { numberOfColumns } from './InlineDateTimePicker.demo.numberOfColumns';
export { usage } from './InlineDateTimePicker.demo.usage';
export { range } from './InlineDateTimePicker.demo.range';
export { withSeconds } from './InlineDateTimePicker.demo.withSeconds';
export { rangeControlled } from './InlineDateTimePicker.demo.rangeControlled';
export { format } from './InlineDateTimePicker.demo.format';
export { controller } from './InlineDateTimePicker.demo.controller';
