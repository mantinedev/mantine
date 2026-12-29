import { createPickerDemo } from './create-picker-demo';
import { getPickerCalendarDemos } from './picker-calendar.demo';
import { getPickerNavigationDemos } from './picker-navigation.demo';

export function getSharedDateTimePickerDemos(component: React.FC<any>, label?: string) {
  const demo = createPickerDemo(component, label);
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
        presets: [
          { label: 'Morning', value: ['2026-05-12 09:00:00', '2026-05-12 12:00:00'] },
          { label: 'Afternoon', value: ['2026-05-12 13:00:00', '2026-05-12 17:00:00'] },
        ],
        allowSingleDateInRange: true,
        ...(label ? {} : { styles: inlinePresetStyles }),
      },
      `type="range"
      allowSingleDateInRange
      presets={[
        { label: 'Morning', value: ['2026-05-12 09:00:00', '2026-05-12 12:00:00'] },
        { label: 'Afternoon', value: ['2026-05-12 13:00:00', '2026-05-12 17:00:00'] },
      ]}${label ? '' : inlinePresetStylesCode}`
    ),
  };
}

const inlinePresetStyles = {
  datePickerRoot: { flexDirection: 'column' },
  presetsList: { flexDirection: 'row', border: 0 },
};

const inlinePresetStylesCode = `
      styles={{
        datePickerRoot: { flexDirection: 'column' },
        presetsList: { flexDirection: 'row', border: 0 },
      }}`;

export function getInlinePresetsDemo(component: React.FC<any>) {
  return createPickerDemo(component)(
    {
      presets: [
        { label: 'Morning', value: '2026-05-12 09:00:00' },
        { label: 'Afternoon', value: '2026-05-12 13:00:00' },
      ],
      styles: inlinePresetStyles,
    },
    `presets={[
        { label: 'Morning', value: '2026-05-12 09:00:00' },
        { label: 'Afternoon', value: '2026-05-12 13:00:00' },
      ]}${inlinePresetStylesCode}`
  );
}
