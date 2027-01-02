import { TimePicker } from './TimePicker';

export default { title: 'TimePicker' };

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <TimePicker label="Enter time" withSeconds minutesStep={5} secondsStep={5} withDropdown />
    </div>
  );
}
