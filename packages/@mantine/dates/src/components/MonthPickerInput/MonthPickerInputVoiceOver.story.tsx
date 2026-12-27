import { ActivationTrace, VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { MonthPickerInput } from './MonthPickerInput';

export default { title: 'VoiceOver/MonthPickerInput' };

const navigation = {
  previousLabel: 'Previous year',
  nextLabel: 'Next year',
};

export function UnavailableMonthTrace() {
  return (
    <>
      <UnavailableMonth />
      <ActivationTrace control="month" />
    </>
  );
}

export function UnavailableMonth() {
  return (
    <>
      <VoiceOverStart />
      <MonthPickerInput
        {...navigation}
        label="Payment month"
        name="choice"
        dropdownType="popover"
        defaultValue="2024-04-01"
        minDate="2024-04-01"
        maxDate="2024-06-30"
        maxLevel="year"
        getMonthControlProps={(date) => ({ disabled: date === '2024-04-01' })}
        monthsListFormat="MMMM"
        valueFormat="[Due in] MMMM YYYY"
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function ModalPills() {
  return (
    <>
      <VoiceOverStart />
      <MonthPickerInput
        {...navigation}
        label="Service months"
        name="choice"
        type="multiple"
        defaultValue={['2024-09-01']}
        valueDisplay="pills"
        dropdownType="modal"
        modalProps={{
          title: 'Choose service months',
          withCloseButton: true,
          closeButtonProps: { 'aria-label': 'Cancel changes' },
        }}
        submitButtonLabel="Apply months"
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function RangePresets() {
  return (
    <>
      <VoiceOverStart />
      <MonthPickerInput
        {...navigation}
        label="Enrollment period"
        placeholder="Choose months"
        name="choice"
        type="range"
        dropdownType="popover"
        defaultDate="2024-01-01"
        closeOnChange={false}
        labelSeparator="through"
        presets={[
          { label: 'Spring term', value: ['2024-03-01', '2024-05-01'] },
          { label: 'Autumn term', value: ['2024-09-01', '2024-11-01'] },
        ]}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Locked() {
  return (
    <>
      <VoiceOverStart />
      <MonthPickerInput
        name="archive"
        label="Archived month"
        defaultValue="2024-01-01"
        dropdownType="modal"
        disabled
        clearable
      />
      <MonthPickerInput
        name="choice"
        label="Published month"
        defaultValue="2024-02-01"
        dropdownType="drawer"
        readOnly
        clearable
      />
      <input aria-label="After" readOnly />
    </>
  );
}
