import { QuarterPicker } from '@mantine/dates';
import { getSharedPickerDemos } from '../_shared';
import { getQuarterControlPropsDemo } from '../_shared/picker-control-props.demo';

export const { usage, multiple, deselect, range, singleRange, numberOfColumns, sizeConfigurator } =
  getSharedPickerDemos(QuarterPicker);
export const controlProps = getQuarterControlPropsDemo(QuarterPicker);

export { minMax } from './QuarterPicker.demo.minMax';
export { defaultDate } from './QuarterPicker.demo.defaultDate';
export { listFormat } from './QuarterPicker.demo.listFormat';
export { labelFormat } from './QuarterPicker.demo.labelFormat';
export { maxLevel } from './QuarterPicker.demo.maxLevel';
export { presets } from './QuarterPicker.demo.presets';
export { presetsRange } from './QuarterPicker.demo.presetsRange';
export { fullWidth } from './QuarterPicker.demo.fullWidth';
export { locale } from './QuarterPicker.demo.locale';
export { nativeLevelSelect } from './QuarterPicker.demo.nativeLevelSelect';
export { controller } from './QuarterPicker.demo.controller';
