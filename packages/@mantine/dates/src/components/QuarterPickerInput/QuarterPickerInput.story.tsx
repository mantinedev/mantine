import { QuarterPickerInput } from './QuarterPickerInput';

export default { title: 'QuarterPickerInput' };

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 400 }}>
      <QuarterPickerInput label="Quarter picker" placeholder="Pick quarter" />
    </div>
  );
}
