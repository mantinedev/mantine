import { useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { TimePicker } from './TimePicker';

export default { title: 'VoiceOver/TimePicker' };

export function RootHelp() {
  const [value, setValue] = useState('10:30');
  return (
    <>
      <VoiceOverStart />
      <span id="note">London</span>
      <TimePicker
        renderRoot={(props) => <div {...props} data-custom="time" />}
        id="arrival"
        name="arrival"
        label="Arrival"
        labelProps={{ id: 'caption' }}
        description="Use local time"
        descriptionProps={{ id: 'hint' }}
        aria-describedby="note"
        error={value === '10:30' && 'This slot is taken'}
        errorProps={{ id: 'problem' }}
        hoursInputProps={{ id: 'hour', 'aria-label': 'Arrival hours' }}
        minutesInputProps={{ id: 'minute', 'aria-label': 'Arrival minutes' }}
        value={value}
        onChange={setValue}
        minutesStep={15}
        withDropdown
        presets={['10:30', '10:45']}
        attributes={{ dropdown: { 'data-choices': 'time' } }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function NativeLabels() {
  const [labels, setLabels] = useState(true);
  return (
    <div
      onKeyDownCapture={(event) => {
        if (event.shiftKey && event.key === 'PageDown') {
          event.preventDefault();
          event.stopPropagation();
          setLabels(false);
        }
      }}
    >
      <VoiceOverStart />
      <TimePicker
        format="12h"
        withSeconds
        defaultValue="13:24:30"
        hoursInputProps={{ id: 'arrival' }}
        minutesInputProps={{ id: 'arrival-minutes' }}
        secondsInputProps={{ id: 'arrival-seconds' }}
        amPmSelectProps={{ id: 'arrival-period' }}
      />
      {labels && (
        <>
          <label htmlFor="arrival">Arrival</label>
          <label htmlFor="arrival-minutes">Minute of arrival</label>
          <label htmlFor="arrival-seconds">Second of arrival</label>
          <label htmlFor="arrival-period">Period of arrival</label>
        </>
      )}
      <input aria-label="After" readOnly />
    </div>
  );
}

const segments = {
  hoursInputLabel: 'Hours',
  minutesInputLabel: 'Minutes',
  secondsInputLabel: 'Seconds',
  amPmInputLabel: 'Period',
};

export function Defaults() {
  return (
    <>
      <VoiceOverStart />
      <TimePicker
        label="Start time"
        name="start"
        description="Include seconds."
        error="This slot is taken."
        defaultValue="13:24:30"
        format="12h"
        withSeconds
        clearable
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Entry() {
  return (
    <>
      <VoiceOverStart />
      <TimePicker {...segments} label="Race time" name="race" withSeconds secondsStep={5} />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Period() {
  return (
    <>
      <VoiceOverStart />
      <TimePicker
        {...segments}
        label="Alarm"
        name="alarm"
        format="12h"
        clearable
        clearButtonProps={{ 'aria-label': 'Clear alarm' }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Window() {
  return (
    <>
      <VoiceOverStart />
      <TimePicker
        {...segments}
        label="Pickup"
        name="pickup"
        description="Between 10:15 and 14:30."
        min="10:15"
        max="14:30"
        defaultValue="10:30"
        hoursStep={2}
        minutesStep={15}
        withDropdown
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function TextPeriod() {
  return (
    <>
      <VoiceOverStart />
      <TimePicker
        {...segments}
        label="Reminder"
        name="reminder"
        defaultValue="08:30"
        format="12h"
        amPmLabels={{ am: 'Morning', pm: 'Evening' }}
        hoursStep={1}
        minutesStep={30}
        withDropdown
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Presets() {
  return (
    <>
      <VoiceOverStart />
      <TimePicker
        {...segments}
        label="Office hours"
        name="office"
        min="09:00"
        max="16:00"
        defaultValue="09:00"
        presets={[
          { label: 'Morning slots', values: ['08:30', '09:00'] },
          { label: 'Afternoon slots', values: ['15:30', '16:30'] },
        ]}
        withDropdown
        closeDropdownOnPresetSelect
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Duration() {
  return (
    <>
      <VoiceOverStart />
      <TimePicker
        {...segments}
        label="Elapsed time"
        name="elapsed"
        type="duration"
        minHoursDigits={3}
        withDropdown
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Locked() {
  return (
    <>
      <VoiceOverStart />
      <TimePicker
        label="Unavailable"
        defaultValue="09:15"
        hoursInputLabel="Unavailable hours"
        minutesInputLabel="Unavailable minutes"
        withDropdown
        disabled
        clearable
      />
      <TimePicker
        {...segments}
        label="Recorded time"
        name="recorded"
        defaultValue="16:45"
        withDropdown
        format="12h"
        readOnly
        clearable
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function PresetsHeld() {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <VoiceOverStart />
      <TimePicker
        {...segments}
        label="Office hours"
        name="office"
        min="09:00"
        max="16:00"
        defaultValue="09:00"
        presets={[
          { label: 'Morning slots', values: ['08:30', '09:00'] },
          { label: 'Afternoon slots', values: ['15:30', '16:30'] },
        ]}
        withDropdown
        closeDropdownOnPresetSelect
        onFocus={() => setOpened(true)}
        popoverProps={{ opened, onChange: setOpened }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function ExternalLabel() {
  return (
    <>
      <VoiceOverStart />
      <span id="station">Paris</span>
      <label id="departure-label" htmlFor="departure-hours">
        Departure hours
      </label>
      <TimePicker
        id="departure"
        aria-label="Train time"
        label="Unused caption"
        inputWrapperOrder={['description', 'input']}
        hoursInputProps={{ id: 'departure-hours' }}
        aria-describedby="station"
        description="Use station time"
        defaultValue="14:30"
      />
      <input aria-label="After" readOnly />
    </>
  );
}
