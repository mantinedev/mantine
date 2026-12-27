import { useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { InlineDateTimePicker, InlineDateTimePickerProps } from './InlineDateTimePicker';

export default { title: 'VoiceOver/InlineDateTimePicker' };

const calendar = {
  defaultDate: '2024-04-11',
  minDate: '2024-04-11',
  maxDate: '2024-04-15 23:59:59',
  maxLevel: 'month' as const,
  previousLabel: 'Previous month',
  nextLabel: 'Next month',
  locale: 'en',
};

const clock = {
  hoursInputLabel: 'Appointment hours',
  minutesInputLabel: 'Appointment minutes',
};

function Appointment({
  initialValue = null,
  ...props
}: InlineDateTimePickerProps & { initialValue?: string | null }) {
  const [value, setValue] = useState(initialValue);
  const [saved, setSaved] = useState<string | null>(null);

  return (
    <>
      <VoiceOverStart />
      <InlineDateTimePicker
        {...calendar}
        timePickerProps={clock}
        {...props}
        value={value}
        onChange={setValue}
        onSubmit={() => setSaved(value)}
      />
      <p data-current>Current: {value || 'none'}</p>
      <p data-saved>Saved: {saved || 'none'}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function TimeFirst() {
  return <Appointment defaultTimeValue="09:15" />;
}

export function Limits() {
  return (
    <Appointment
      initialValue="2024-04-11 10:30:00"
      minDate="2024-04-11 10:30:00"
      maxDate="2024-04-11 16:45:00"
      timePickerProps={{ ...clock, label: 'Appointment time', description: '10:30 to 16:45' }}
    />
  );
}

export function Preset() {
  return (
    <Appointment
      initialValue="2024-04-11 14:44:35"
      defaultTimeValue="09:15:00"
      withSeconds
      timePickerProps={{
        ...clock,
        format: '12h',
        secondsInputLabel: 'Appointment seconds',
        amPmInputLabel: 'Appointment period',
      }}
      presets={[
        { label: 'Morning slot', value: '2024-04-12 08:20:25' },
        { label: 'Afternoon slot', value: '2024-04-14 16:35:48' },
      ]}
    />
  );
}

function Interval({ locked = false }: { locked?: boolean }) {
  const [value, setValue] = useState<[string | null, string | null]>(
    locked ? ['2024-04-11 08:30:00', '2024-04-12 15:45:00'] : [null, null]
  );
  const [saved, setSaved] = useState('none');

  return (
    <>
      <VoiceOverStart />
      <InlineDateTimePicker
        {...calendar}
        type="range"
        value={value}
        onChange={setValue}
        defaultTimeValue={locked ? '15:45' : '09:15'}
        valueFormat="D MMM YYYY HH:mm"
        labelSeparator="to"
        timePickerProps={{
          hoursInputLabel: 'Start hours',
          minutesInputLabel: 'Start minutes',
          disabled: locked,
        }}
        endTimePickerProps={{
          hoursInputLabel: 'End hours',
          minutesInputLabel: 'End minutes',
          readOnly: locked,
        }}
        submitButtonLabel="Save interval"
        submitButtonProps={{ disabled: locked }}
        onSubmit={() => setSaved(value.join(' to '))}
      />
      <p data-saved>Saved: {saved}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Range() {
  return <Interval />;
}

export function Locked() {
  return <Interval locked />;
}
