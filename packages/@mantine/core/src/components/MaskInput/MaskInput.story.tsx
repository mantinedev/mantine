import { MaskInput } from './MaskInput';

export default { title: 'MaskInput' };

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 340 }}>
      <MaskInput label="Phone" placeholder="(___) ___-____" mask="(999) 999-9999" />
    </div>
  );
}
