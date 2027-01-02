import { createPickerDemo } from './create-picker-demo';
import { dateTimeRangePresets, inlineDateTimeRangePresets } from './data';
import { getPickerCalendarDemos } from './picker-calendar.demo';
import { getPickerNavigationDemos } from './picker-navigation.demo';

const inlineRangeStyles = {
  rangeInfo: { contain: 'inline-size' },
  rangeTimeWrapper: { flexWrap: 'wrap' },
  rangeTimeInput: { flexBasis: 80 },
  submitButton: { flexGrow: 1 },
};

const inlineRangeStylesCode = `
      styles={{
        rangeInfo: { contain: 'inline-size' },
        rangeTimeWrapper: { flexWrap: 'wrap' },
        rangeTimeInput: { flexBasis: 80 },
        submitButton: { flexGrow: 1 },
      }}`;

export function getSharedDateTimePickerDemos(component: React.FC<any>, label?: string) {
  const demo = createPickerDemo(component, label);
  const presets = label ? dateTimeRangePresets : inlineDateTimeRangePresets;
  const presetsCode = presets
    .map(({ label, value }) => `{ label: '${label}', value: ['${value[0]}', '${value[1]}'] },`)
    .join('\n        ');

  return {
    ...getPickerNavigationDemos(component, label),
    ...getPickerCalendarDemos(component, label),
    minMax: demo(
      {
        defaultDate: '2026-05-12',
        minDate: '2026-05-12 09:00:00',
        maxDate: '2026-05-16 17:00:00',
      },
      `defaultDate="2026-05-12"
      minDate="2026-05-12 09:00:00"
      maxDate="2026-05-16 17:00:00"`
    ),
    withWeekNumbers: demo({ withWeekNumbers: true }, 'withWeekNumbers'),
    presetsRange: demo(
      {
        type: 'range',
        presets,
        allowSingleDateInRange: true,
        ...(label ? {} : { styles: inlineRangeStyles }),
      },
      `type="range"
      allowSingleDateInRange
      presets={[
        ${presetsCode}
      ]}${label ? '' : inlineRangeStylesCode}`,
      '',
      400
    ),
  };
}

export function getInlinePresetsDemo(component: React.FC<any>) {
  const presets = inlineDateTimeRangePresets.map(({ label, value }) => ({
    label,
    value: value[0],
  }));
  const presetsCode = presets
    .map(({ label, value }) => `{ label: '${label}', value: '${value}' },`)
    .join('\n        ');

  return createPickerDemo(component)(
    {
      submitButtonProps: { px: 'xs' },
      presets,
    },
    `submitButtonProps={{ px: 'xs' }}
      presets={[
        ${presetsCode}
      ]}`,
    '',
    400
  );
}
