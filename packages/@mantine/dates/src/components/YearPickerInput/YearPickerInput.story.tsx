import { YearPickerInput } from './YearPickerInput';

export default { title: 'YearPickerInput' };

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 400 }}>
      <YearPickerInput label="Year picker input" placeholder="Pick year" defaultDate="1994-03-01" />
    </div>
  );
}
