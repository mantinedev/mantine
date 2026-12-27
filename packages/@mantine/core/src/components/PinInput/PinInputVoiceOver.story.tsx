import { useRef, useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { PinInput } from './PinInput';
import { usePinInput } from './use-pin-input/use-pin-input';

export default { title: 'VoiceOver/PinInput' };

export function Entry() {
  const [value, setValue] = useState('');
  const [completions, setCompletions] = useState(0);
  const invalid = /^\d{4}$/.test(value) && value !== '1235';
  return (
    <>
      <VoiceOverStart />
      <div dir="rtl">
        <PinInput
          name="pin"
          type="number"
          inputMode="numeric"
          aria-label="Entry code"
          aria-describedby={invalid ? 'code-error' : 'code-help'}
          value={value}
          onChange={setValue}
          onComplete={() => setCompletions((count) => count + 1)}
          error={invalid}
          success={value === '1235'}
        />
        <p id="code-help">Four digits</p>
        {invalid && <p id="code-error">Incorrect code</p>}
      </div>
      <p data-result>Completions: {completions}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Manual() {
  const controller = usePinInput({ length: 3 });
  return (
    <>
      <VoiceOverStart />
      <PinInput
        controller={controller}
        name="pin"
        aria-label="Private code"
        ariaLabel="Character"
        manageFocus={false}
        oneTimeCode={false}
        mask
      />
      <button type="button" onClick={controller.clear}>
        Clear code
      </button>
      <p data-result>{controller.isComplete() ? 'Code ready' : 'Incomplete code'}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Locked() {
  return (
    <>
      <VoiceOverStart />
      <PinInput aria-label="Expired code" length={2} defaultValue="34" disabled />
      <PinInput aria-label="Saved code" name="pin" length={2} defaultValue="AB" readOnly />
      <input aria-label="After" readOnly />
    </>
  );
}

function PinPasteTrial({ automatic }: { automatic: boolean }) {
  const [value, setValue] = useState('');
  const probe = useRef({
    paste: null as ClipboardEvent | null,
    received: 0,
    changes: 0,
    completions: 0,
    blurs: 0,
    focus: 0,
  });
  const mode = automatic ? 'automatic' : 'manual';
  const seed = '4 2';

  const capture = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    const field = event.currentTarget;
    const trial = probe.current;
    if (field !== document.activeElement || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Tab' && !event.shiftKey && trial.paste && !trial.focus) {
      trial.focus = index + 1;
    }
    if (!event.shiftKey || event.altKey || !['PageDown', 'PageUp'].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.repeat) return;

    if (event.key === 'PageDown') {
      if (index !== 0 || trial.paste) return;
      const paste = new ClipboardEvent('paste', { bubbles: true, cancelable: true });
      Object.defineProperty(paste, 'clipboardData', {
        value: { getData: (type: string) => (['text', 'text/plain'].includes(type) ? seed : '') },
      });
      trial.paste = paste;
      field.dispatchEvent(paste);
    } else {
      const form = field.form!;
      const after = form.querySelector<HTMLInputElement>('input[aria-label="After"]')!;
      const slots = Array.from(form.querySelectorAll<HTMLInputElement>('[role="group"] input'));
      const shown = slots.map((slot) => slot.value).join('/');
      const posted = new FormData(form).getAll('pin');
      after.value = [
        'synthetic pin', mode, 'received', trial.received, 'canceled', Number(!!trial.paste?.defaultPrevented),
        'changes', trial.changes, 'complete', trial.completions, 'blurs', trial.blurs,
        'focus', trial.focus, 'tab', index + 1, 'display', shown === '4/2//' ? 'pair' : 'other',
        'form', posted.length === 1 && posted[0] === '42' ? 'pair' : 'other',
      ].join(' ');
      after.focus();
    }
  };

  return (
    <>
      <VoiceOverStart />
      <form data-paste={mode} data-current={value}>
        <PinInput
          id="paste-pin"
          name="pin"
          aria-label="Code"
          ariaLabel="Digit"
          type="number"
          length={4}
          oneTimeCode={false}
          manageFocus={automatic}
          value={value}
          getInputProps={(index) => ({ onKeyDownCapture: (event) => capture(index, event) })}
          onBlurCapture={() => {
            if (probe.current.paste && !probe.current.focus) probe.current.blurs++;
          }}
          onPaste={(event) => {
            if (
              event.nativeEvent === probe.current.paste &&
              !event.nativeEvent.isTrusted &&
              event.clipboardData.getData('text/plain') === seed
            ) {
              probe.current.received++;
            }
          }}
          onChange={(next) => {
            probe.current.changes++;
            setValue(next);
          }}
          onComplete={() => {
            probe.current.completions++;
          }}
        />
        <input aria-label="After" readOnly />
      </form>
    </>
  );
}

export function PasteManual() {
  return <PinPasteTrial automatic={false} />;
}

export function PasteAutomatic() {
  return <PinPasteTrial automatic />;
}
