import { SegmentedControl } from './SegmentedControl';

export default { title: 'SegmentedControl' };

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <SegmentedControl<number | boolean>
        data={[
          { value: 1, label: '1' },
          { value: true, label: 'true' },
          { value: false, label: 'false' },
        ]}
        onChange={(val) => console.log(val)}
      />
    </div>
  );
}
