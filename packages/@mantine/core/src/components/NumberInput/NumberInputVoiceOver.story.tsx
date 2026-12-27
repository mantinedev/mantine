import { useRef, useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { NumberInput } from './NumberInput';

export default { title: 'VoiceOver/NumberInput' };

export function Bounds() {
  const [minimum, setMinimum] = useState(0);
  const [maximum, setMaximum] = useState(0);
  const [value, setValue] = useState<number | string>('');
  return (
    <>
      <VoiceOverStart />
      <NumberInput
        label="Weight"
        description="Between 2 and 5 kilograms"
        required
        min={2}
        max={5}
        step={0.5}
        smallStep={0.1}
        largeStep={2}
        controlsPosition="sides"
        selectAllOnFocus
        value={value}
        onChange={setValue}
        onMinReached={() => setMinimum((count) => count + 1)}
        onMaxReached={() => setMaximum((count) => count + 1)}
      />
      <p data-result data-raw={value}>
        Below minimum: {minimum}. Above maximum: {maximum}.
      </p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Amount() {
  const [value, setValue] = useState<number | string>(1234.5);
  return (
    <>
      <VoiceOverStart />
      <NumberInput
        label="Budget"
        description="Dollars and cents"
        prefix="$"
        thousandSeparator=","
        decimalScale={2}
        selectAllOnFocus
        value={value}
        onChange={setValue}
      />
      <p data-raw={value}>Amount: {value}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Limits() {
  const [value, setValue] = useState<number | string>(8);
  return (
    <>
      <VoiceOverStart />
      <NumberInput
        label="Seats"
        description="Single digit"
        allowNegative={false}
        allowDecimal={false}
        max={9}
        clampBehavior="strict"
        withKeyboardEvents={false}
        defaultValue={4}
        selectAllOnFocus
      />
      <NumberInput
        label="Guests"
        min={1}
        max={9}
        clampBehavior="none"
        selectAllOnFocus
        hideControls
        value={value}
        onChange={setValue}
        error={Number(value) > 9 && 'Too many guests'}
        success={Number(value) === 7 && 'Guest count accepted'}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Large() {
  const [value, setValue] = useState<bigint | string>(BigInt('9007199254740993'));
  return (
    <>
      <VoiceOverStart />
      <NumberInput<bigint>
        label="Counter"
        min={BigInt('9007199254740992')}
        max={BigInt('9007199254740995')}
        value={value}
        onChange={setValue}
        thousandSeparator=","
      />
      <p data-raw={String(value)}>Value type: {typeof value}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Locked() {
  return (
    <>
      <VoiceOverStart />
      <NumberInput label="Inactive total" defaultValue={30} disabled />
      <NumberInput
        label="Saved total"
        defaultValue={12.5}
        decimalSeparator=","
        selectAllOnFocus
        loading
        readOnly
      />
      <input aria-label="After" readOnly />
    </>
  );
}

function NumberPasteTrial({ locked }: { locked: boolean }) {
  const [value, setValue] = useState<number | string>(12.5);
  const probe = useRef({
    paste: null as ClipboardEvent | null,
    selected: false,
    received: 0,
    changes: 0,
    edits: 0,
    beforeTab: 'absent',
  });
  const mode = locked ? 'locked' : 'editable';
  const seed = '24.75';
  const describe = (text: unknown) =>
    text === '12,5' ? 'initial' : text === '24,75' ? 'converted' : 'other';

  const capture = (event: React.KeyboardEvent<HTMLInputElement>) => {
    const field = event.currentTarget;
    const trial = probe.current;
    if (field !== document.activeElement || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Tab' && !event.shiftKey && trial.paste) {
      trial.beforeTab = describe(field.value);
    }
    if (event.key !== 'PageDown' || !event.shiftKey || event.altKey) return;
    event.preventDefault();
    event.stopPropagation();
    if (trial.paste || event.repeat) return;
    trial.selected = field.value === '12,5' && field.selectionStart === 0 && field.selectionEnd === 4;
    const paste = new ClipboardEvent('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(paste, 'clipboardData', {
      value: { getData: (type: string) => (['text', 'text/plain'].includes(type) ? seed : '') },
    });
    trial.paste = paste;
    field.dispatchEvent(paste);
  };

  return (
    <>
      <VoiceOverStart />
      <form data-paste={mode} data-current={value}>
        <NumberInput
          id="paste-total"
          name="total"
          label="Total"
          readOnly={locked}
          decimalSeparator=","
          selectAllOnFocus
          hideControls
          value={value}
          onKeyDownCapture={capture}
          onPaste={(event) => {
            if (
              event.nativeEvent === probe.current.paste &&
              !event.nativeEvent.isTrusted &&
              event.clipboardData.getData('text') === seed
            ) {
              probe.current.received++;
            }
          }}
          onChange={(next) => {
            probe.current.changes++;
            setValue(next);
          }}
          onValueChange={(_, details) => {
            if (details.source === 'event') probe.current.edits++;
          }}
        />
        <input
          aria-label="After"
          readOnly
          onFocus={(event) => {
            const trial = probe.current;
            const form = event.currentTarget.form!;
            const total = form.querySelector<HTMLInputElement>('#paste-total');
            const posted = new FormData(form).getAll('total');
            event.currentTarget.value = [
              'synthetic number', mode, 'selected', Number(trial.selected), 'received', trial.received,
              'canceled', Number(!!trial.paste?.defaultPrevented), 'changes', trial.changes,
              'edits', trial.edits, 'before tab', trial.beforeTab, 'display', describe(total?.value),
              'form', posted.length === 1 ? describe(posted[0]) : 'other',
            ].join(' ');
          }}
        />
      </form>
    </>
  );
}

export function PasteLocked() {
  return <NumberPasteTrial locked />;
}

export function PasteEditable() {
  return <NumberPasteTrial locked={false} />;
}
