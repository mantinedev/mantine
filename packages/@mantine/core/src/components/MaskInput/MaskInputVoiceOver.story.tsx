import { useRef, useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { MaskInput } from './MaskInput';

export default { title: 'VoiceOver/MaskInput' };

export function Segments() {
  const [value, setValue] = useState('');
  const [completed, setCompleted] = useState('');
  return (
    <>
      <VoiceOverStart />
      <MaskInput
        label="Batch"
        description="Two letters then two digits"
        mask="AA-99"
        required
        transform={(char) => char.toUpperCase()}
        value={value}
        onChange={setValue}
        onComplete={(masked, raw) => setCompleted(`${masked} / ${raw}`)}
      />
      <p data-raw={value} data-result>
        Last completion: {completed || 'none'}
      </p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Extension() {
  const [value, setValue] = useState('');
  const [touched, setTouched] = useState(false);
  const resetRef = useRef<() => void>(null);
  const complete = value.startsWith('7') ? value.length >= 5 : value.length === 4;
  return (
    <>
      <VoiceOverStart />
      <MaskInput
        label="Line"
        description="Incomplete entries clear on exit"
        mask="99-99"
        modify={(raw) => (raw.startsWith('7') ? { mask: '999/99? x9' } : undefined)}
        required
        showMaskOnFocus={false}
        autoClear
        resetRef={resetRef}
        onChange={setValue}
        onBlur={() => setTouched(true)}
        error={touched && !value && 'Enter the full line'}
        success={complete && 'Line accepted'}
      />
      <button type="button" data-raw={value} onClick={() => resetRef.current?.()}>
        Reset line
      </button>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Locked() {
  return (
    <>
      <VoiceOverStart />
      <MaskInput label="Old period" mask="99/99" defaultValue="1125" disabled />
      <MaskInput label="Saved period" mask="99/99" defaultValue="1226" readOnly alwaysShowMask />
      <input aria-label="After" readOnly />
    </>
  );
}
