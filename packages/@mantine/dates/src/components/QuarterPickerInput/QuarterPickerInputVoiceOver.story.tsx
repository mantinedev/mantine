import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { QuarterPickerInput } from './QuarterPickerInput';

export default { title: 'VoiceOver/QuarterPickerInput' };

export function FiscalBoundary() {
  return (
    <>
      <VoiceOverStart />
      <QuarterPickerInput
        label="Forecast period"
        name="choice"
        dropdownType="popover"
        previousLabel="Previous year"
        nextLabel="Next year"
        defaultValue="2023-10-01"
        valueFormatter={({ date }) => (date ? `Quarter starting ${date}` : '')}
        quartersListFormat="[Quarter] Q"
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function SingleQuarterRange() {
  return (
    <>
      <VoiceOverStart />
      <QuarterPickerInput
        label="Audit window"
        name="choice"
        placeholder="Choose quarters"
        type="range"
        dropdownType="modal"
        defaultDate="2024-01-01"
        minDate="2024-01-01"
        maxDate="2024-12-31"
        previousLabel="Previous year"
        nextLabel="Next year"
        maxLevel="year"
        allowSingleDateInRange
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function DrawerOrder() {
  return (
    <>
      <VoiceOverStart />
      <QuarterPickerInput
        name="choice"
        label="Report quarters"
        placeholder="Select quarters"
        type="multiple"
        dropdownType="drawer"
        drawerProps={{ id: 'reports-sheet', 'aria-label': 'Choose report quarters' }}
        defaultDate="2024-01-01"
        previousLabel="Previous year"
        nextLabel="Next year"
        sortDates={false}
        presets={[{ label: 'Newest first', value: ['2024-08-20', '2024-05-10'] }]}
        submitButtonLabel="Use quarters"
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Locked() {
  return (
    <>
      <VoiceOverStart />
      <QuarterPickerInput
        name="archive"
        label="Archived quarter"
        defaultValue="2024-01-01"
        dropdownType="drawer"
        disabled
        clearable
      />
      <QuarterPickerInput
        name="choice"
        label="Published quarter"
        defaultValue="2024-04-01"
        dropdownType="popover"
        readOnly
        clearable
      />
      <input aria-label="After" readOnly />
    </>
  );
}
