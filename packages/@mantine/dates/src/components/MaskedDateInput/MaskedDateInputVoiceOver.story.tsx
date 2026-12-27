import { useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { MaskedDateInput } from './MaskedDateInput';

export default { title: 'VoiceOver/MaskedDateInput' };

const ariaLabels = { nextMonth: 'Next month', previousMonth: 'Previous month' };

export function Entry() {
  return (
    <>
      <VoiceOverStart />
      <MaskedDateInput
        label="Renewal"
        name="renewal"
        defaultDate="2032-01-15"
        ariaLabels={ariaLabels}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Overflow() {
  return (
    <>
      <VoiceOverStart />
      <MaskedDateInput
        label="Invoice date"
        name="invoice"
        defaultValue="2030-04-05"
        withDropdown={false}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Bounds() {
  return (
    <>
      <VoiceOverStart />
      <MaskedDateInput
        label="Arrival"
        name="arrival"
        description="April 10 to 20, 2030."
        defaultValue="2030-04-15 13:40:00"
        minDate="2030-04-10"
        maxDate="2030-04-20"
        fieldsOrder={['year', 'month', 'day']}
        yearInputLabel="Arrival year"
        withTime
        withDropdown={false}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Appointment() {
  return (
    <>
      <VoiceOverStart />
      <MaskedDateInput
        label="Appointment"
        name="appointment"
        withTime
        withSeconds
        format="12h"
        amPmInputLabel="Appointment period"
        withDropdown={false}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Presets() {
  return (
    <>
      <VoiceOverStart />
      <MaskedDateInput
        label="Delivery"
        name="delivery"
        defaultValue="2030-04-15 16:30:00"
        withTime
        minDate="2030-04-10"
        maxDate="2030-04-20"
        ariaLabels={ariaLabels}
        presets={[
          { label: 'Expired slot', value: '2030-04-09' },
          { label: 'Dispatch day', value: '2030-04-16' },
          { label: 'Last delivery', value: '2030-04-20' },
          { label: 'Remove delivery', value: null },
        ]}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Clear() {
  const [value, setValue] = useState<string | null>('2030-04-15');

  return (
    <>
      <VoiceOverStart />
      <MaskedDateInput
        label="Issue date"
        description="Month, day, year."
        error={!value && 'An issue date is required.'}
        name="issue"
        fieldsOrder={['month', 'day', 'year']}
        value={value}
        onChange={setValue}
        clearable
        clearButtonProps={{ 'aria-label': 'Clear issue date' }}
        withDropdown={false}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Locked() {
  return (
    <>
      <VoiceOverStart />
      <MaskedDateInput label="Unused date" defaultValue="2030-04-11" disabled clearable />
      <MaskedDateInput
        label="Recorded date"
        name="recorded"
        defaultValue="2030-04-12 15:45:00"
        withTime
        format="12h"
        readOnly
        clearable
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function AuthorLabels() {
  const [value, setValue] = useState<string | null>('2030-04-15 13:20:00');
  const taken = value === '2030-04-15 13:20:00';

  return (
    <>
      <VoiceOverStart />
      <span id="zone">London</span>
      <span id="day-label">Arrival day</span>
      <MaskedDateInput
        id="arrival"
        name="arrival"
        label="Arrival"
        labelProps={{ id: 'caption' }}
        description="Use local time."
        descriptionProps={{ id: 'hint' }}
        aria-describedby="zone"
        error={taken && 'This slot is taken.'}
        errorProps={{ id: 'problem' }}
        success={value && !taken && 'Available.'}
        successProps={{ id: 'confirmation' }}
        fieldsOrder={['year', 'month', 'day']}
        yearInputProps={{ id: 'arrival-year', 'aria-label': 'Arrival year' }}
        monthInputProps={{ id: 'arrival-month' }}
        dayInputProps={{ 'aria-labelledby': 'day-label' }}
        hoursInputLabel="Arrival hour"
        minutesInputProps={{ 'aria-label': 'Arrival minute' }}
        amPmSelectProps={{ 'aria-label': 'Arrival period' }}
        withTime
        format="12h"
        withDropdown={false}
        clearable
        value={value}
        onChange={setValue}
      />
      <label htmlFor="arrival-month">Arrival month</label>
      <input aria-label="After" readOnly />
    </>
  );
}
