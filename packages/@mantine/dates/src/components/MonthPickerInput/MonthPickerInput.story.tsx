import { MonthPickerInput } from './MonthPickerInput';

export default { title: 'MonthPickerInput' };

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 400 }}>
      <MonthPickerInput
        label="Month picker input"
        placeholder="Pick month"
        defaultDate="1994-03-01"
      />
    </div>
  );
}
