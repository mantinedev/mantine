import { useState } from 'react';
import { ActivationTrace, VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { DateTimePicker } from './DateTimePicker';
import { useDateTimePicker } from './use-date-time-picker/use-date-time-picker';

export default { title: 'VoiceOver/DateTimePicker' };

const booking = {
  label: 'Appointment',
  name: 'booking',
  placeholder: 'Choose a slot',
  defaultDate: '2024-04-11',
  minDate: '2024-04-11',
  maxDate: '2024-04-15 23:59:59',
  maxLevel: 'month' as const,
  previousLabel: 'Previous month',
  nextLabel: 'Next month',
  locale: 'en',
  valueFormat: 'D MMM YYYY HH:mm',
  timePickerProps: {
    hoursInputLabel: 'Appointment hours',
    minutesInputLabel: 'Appointment minutes',
  },
};

const interval = {
  ...booking,
  type: 'range' as const,
  label: 'Visit interval',
  labelSeparator: 'to',
  defaultValue: ['2024-04-11 09:15:00', '2024-04-13 17:40:00'] as [string, string],
  timePickerProps: { hoursInputLabel: 'Start hours', minutesInputLabel: 'Start minutes' },
  endTimePickerProps: { hoursInputLabel: 'End hours', minutesInputLabel: 'End minutes' },
  submitButtonLabel: 'Save interval',
};

export function Empty() {
  const [value, setValue] = useState<string | null>(null);

  return (
    <>
      <VoiceOverStart />
      <DateTimePicker
        {...booking}
        dropdownType="popover"
        popoverProps={{ keepMounted: true }}
        description="Local time"
        error={!value && 'Select a date and time'}
        value={value}
        onChange={setValue}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Immediate() {
  return (
    <>
      <VoiceOverStart />
      <DateTimePicker
        {...booking}
        dropdownType="popover"
        defaultValue="2024-04-11 14:30:35"
        defaultTimeValue="09:15:00"
        maxDate="2024-04-12 15:20:00"
        description="Latest appointment: 12 April at 15:20"
        withSeconds
        valueFormat="D MMM YYYY HH:mm:ss"
        timePickerProps={{ ...booking.timePickerProps, secondsInputLabel: 'Appointment seconds' }}
        clearable
        clearButtonProps={{ 'aria-label': 'Clear appointment' }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function DraftTrace() {
  return (
    <>
      <Draft />
      <ActivationTrace control="appointment" />
    </>
  );
}

export function Draft() {
  const [changes, setChanges] = useState(0);

  return (
    <>
      <VoiceOverStart />
      <DateTimePicker
        {...booking}
        dropdownType="modal"
        modalProps={{ title: 'Edit appointment' }}
        defaultValue="2024-04-11 14:30:00"
        onChange={() => setChanges((count) => count + 1)}
      />
      <p data-changes>Changes: {changes}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function RangeDraft() {
  return (
    <>
      <VoiceOverStart />
      <DateTimePicker
        {...interval}
        dropdownType="modal"
        modalProps={{ title: 'Edit visit interval' }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function RangeReset() {
  return (
    <>
      <VoiceOverStart />
      <DateTimePicker
        {...interval}
        dropdownType="popover"
        timePickerProps={{ label: 'Start time' }}
        endTimePickerProps={{ label: 'End time' }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Native() {
  return (
    <>
      <VoiceOverStart />
      <DateTimePicker
        {...booking}
        label="Departure"
        dropdownType="drawer"
        defaultValue="2024-04-11 10:30:00"
        minDate="2024-04-11 10:30:00"
        maxDate="2024-04-12 18:15:00"
        timePickerProps={{ 'aria-label': 'Departure time' }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function EndTime() {
  const controller = useDateTimePicker();

  return (
    <>
      <VoiceOverStart />
      <DateTimePicker
        {...interval}
        controller={controller}
        onClick={() => controller.focusEndTime('minutes')}
        dropdownType="drawer"
        drawerProps={{ title: 'Edit end time' }}
        applyOnSubmit={false}
        endTimePickerProps={{
          ...interval.endTimePickerProps,
          format: '12h',
          amPmInputLabel: 'End period',
        }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Locked() {
  return (
    <>
      <VoiceOverStart />
      <DateTimePicker
        {...booking}
        name="blocked"
        label="Unavailable slot"
        dropdownType="popover"
        defaultValue="2024-04-11 12:30:00"
        disabled
        clearable
      />
      <DateTimePicker
        {...booking}
        label="Confirmed slot"
        dropdownType="modal"
        defaultValue="2024-04-12 09:15:00"
        readOnly
        clearable
      />
      <input aria-label="After" readOnly />
    </>
  );
}
