import { PickerControl } from './PickerControl';

export default { title: 'PickerControl' };

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <PickerControl>March</PickerControl>
      <PickerControl disabled>March</PickerControl>
      <PickerControl selected>March</PickerControl>
    </div>
  );
}
