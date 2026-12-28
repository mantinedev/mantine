import { WeekPickerInput } from './WeekPickerInput';

export default { title: 'WeekPickerInput' };

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 400 }}>
      <WeekPickerInput label="Week picker" placeholder="Pick week" />
    </div>
  );
}
