import { useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { isColorValid } from '../ColorPicker';
import { ColorInput } from './ColorInput';

export default { title: 'VoiceOver/ColorInput' };

export function Validation() {
  const [value, setValue] = useState('');
  const [committed, setCommitted] = useState('');
  const valid = isColorValid(value);

  return (
    <>
      <VoiceOverStart />
      <ColorInput
        label="Accent code"
        description="Enter a color code"
        required
        value={value}
        onChange={setValue}
        onChangeEnd={setCommitted}
        error={value && !valid ? 'Invalid color' : undefined}
        success={valid ? 'Valid color' : undefined}
        fixOnBlur={false}
        withPicker={false}
        withEyeDropper={false}
      />
      <span hidden data-commit>
        {committed}
      </span>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Restore() {
  const [committed, setCommitted] = useState('');

  return (
    <>
      <VoiceOverStart />
      <ColorInput label="Brand color" withEyeDropper={false} onChangeEnd={setCommitted} />
      <span hidden data-commit>
        {committed}
      </span>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Alpha() {
  const [committed, setCommitted] = useState('');

  return (
    <>
      <VoiceOverStart />
      <ColorInput
        label="Overlay color"
        description="Include opacity"
        format="hsla"
        withEyeDropper={false}
        onChangeEnd={setCommitted}
      />
      <span hidden data-commit>
        {committed}
      </span>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Locked() {
  return (
    <>
      <VoiceOverStart />
      <ColorInput label="Unavailable color" defaultValue="#ff0000" disabled />
      <ColorInput label="Saved color" defaultValue="#0000ff" readOnly swatches={['#ff0000']} />
      <input aria-label="After" readOnly />
    </>
  );
}

export function PickerOnly() {
  return (
    <>
      <VoiceOverStart />
      <ColorInput
        label="Tint"
        disallowInput
        format="rgba"
        defaultValue="rgba(0, 0, 255, 0.5)"
        withEyeDropper={false}
        popoverProps={{ withinPortal: false, transitionProps: { duration: 0 } }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Palette() {
  const [committed, setCommitted] = useState('');

  return (
    <>
      <VoiceOverStart />
      <ColorInput
        label="Palette color"
        disallowInput
        withPicker={false}
        withEyeDropper={false}
        closeOnColorSwatchClick
        defaultValue="#ff0000"
        swatches={['#00ff00', '#ff0000']}
        popoverProps={{ withinPortal: false, transitionProps: { duration: 0 } }}
        onChangeEnd={setCommitted}
      />
      <span hidden data-commit>
        {committed}
      </span>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Busy() {
  const [value, setValue] = useState('');

  return (
    <>
      <VoiceOverStart />
      <ColorInput
        label="Sample code"
        withPicker={false}
        value={value}
        onChange={setValue}
        loading={value === '#12'}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function EditablePalette() {
  const [committed, setCommitted] = useState('');

  return (
    <>
      <VoiceOverStart />
      <ColorInput
        label="Wash color"
        format="rgba"
        withPicker={false}
        withEyeDropper={false}
        swatches={['#0000ff80', '#00ff0040']}
        popoverProps={{ withinPortal: false, transitionProps: { duration: 0 } }}
        onChangeEnd={setCommitted}
      />
      <span hidden data-commit>
        {committed}
      </span>
      <input aria-label="After" readOnly />
    </>
  );
}
