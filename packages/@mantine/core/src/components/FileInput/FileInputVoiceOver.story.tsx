import { useEffect, useRef, useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { FileInput } from './FileInput';

export default { title: 'VoiceOver/FileInput' };

function sample(name: string) {
  return new File(['demo'], name, { type: 'text/plain' });
}

function useChooser(names: string[]) {
  const count = useRef(0);
  const [requests, setRequests] = useState(0);
  const onClickCapture: React.MouseEventHandler<HTMLInputElement> = (event) => {
    event.preventDefault();
    const input = event.currentTarget;
    const attempt = ++count.current;
    setRequests(attempt);
    queueMicrotask(() => {
      if (attempt % 2 === 0) {
        input.dispatchEvent(new Event('cancel', { bubbles: true }));
        return;
      }
      const payload = new DataTransfer();
      names.forEach((name) => payload.items.add(sample(name)));
      input.files = payload.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
  };
  return { inputProps: { onClickCapture, 'data-requests': requests } };
}

export function Attachment() {
  const { inputProps } = useChooser(['agenda.txt']);
  const [file, setFile] = useState<File | null>(null);
  return (
    <>
      <VoiceOverStart />
      <FileInput
        label="Attachment"
        description="Choose a text document"
        error={!file && 'File required'}
        placeholder="Select a file"
        accept="text/plain"
        name="attachment"
        value={file}
        onChange={setFile}
        fileInputProps={inputProps}
        clearable
        clearButtonProps={{ 'aria-label': 'Remove attachment' }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Reports() {
  const { inputProps } = useChooser(['east.txt', 'west.txt']);
  return (
    <>
      <VoiceOverStart />
      <FileInput
        aria-label="Reports"
        placeholder="Select reports"
        multiple
        clearable
        fileInputProps={inputProps}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Locked() {
  const { inputProps } = useChooser(['new.txt']);
  return (
    <>
      <VoiceOverStart />
      <FileInput
        aria-label="Unavailable"
        defaultValue={sample('old.txt')}
        disabled
        clearable
        clearButtonProps={{ 'aria-label': 'Remove old file' }}
        fileInputProps={inputProps}
      />
      <FileInput
        label="Archive"
        defaultValue={sample('record.txt')}
        readOnly
        clearable
        fileInputProps={inputProps}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Summary() {
  const { inputProps } = useChooser(['one.txt', 'two.txt']);
  return (
    <>
      <VoiceOverStart />
      <span id="set">Evidence</span>
      <FileInput
        aria-labelledby="set"
        valueComponent={({ value }) => (
          <span>{Array.isArray(value) && value.length} documents</span>
        )}
        multiple
        fileInputProps={inputProps}
        rightSection="Text"
        clearSectionMode="rightSection"
        clearable
      />
      <input aria-label="After" readOnly />
    </>
  );
}

function FilePressTrial({ reject, restart }: { reject: boolean; restart: () => void }) {
  const [seed] = useState(() => sample('agenda.txt'));
  const [file, setFile] = useState<File | null>(seed);
  const { inputProps } = useChooser([seed.name]);
  const change = useRef<((next: File | null) => void) | null>(null);
  const output = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const clear = 'button#file-remove[aria-label="Remove attachment"]';
    const raw = document.querySelector<HTMLInputElement>('input[type="file"][name="attachment"]')!;
    const after = output.current!;
    const payload = new DataTransfer();
    payload.items.add(seed);
    raw.files = payload.files;

    const active = () => {
      const node = document.activeElement;
      if (node?.matches(clear)) return 'clear';
      if (node?.matches('button#file-picker')) return 'field';
      if (node === after) return 'after';
      return node === document.body ? 'body' : 'other';
    };
    const state = () => {
      const field = document.querySelector<HTMLButtonElement>('button#file-picker');
      const remove = document.querySelector(clear);
      const full = raw.files?.length === 1 && raw.files[0].name === seed.name &&
        raw.value.split(/[\\/]/).pop() === seed.name;
      const empty = raw.files?.length === 0 && raw.value === '';
      const current = field?.dataset.current;
      const shown = field?.textContent === seed.name && remove && !field.hasAttribute('aria-invalid');
      const reset = field?.textContent === 'Select a file' && !remove && field.getAttribute('aria-invalid') === 'true';
      return [
        active(),
        !raw.isConnected ? 'missing' : full ? 'full' : empty ? 'empty' : 'mixed',
        current === seed.name ? 'selected' : current === '' ? 'cleared' : 'mixed',
        shown ? 'shown' : reset ? 'reset' : 'mixed',
      ].join(' ');
    };

    const trace: string[] = [];
    const timers: number[] = [];
    let before = '';
    let early = 'absent';
    let late = 'absent';
    const log = (signal: string) => {
      if (trace.length < 16) trace.push(`${signal} ${active()}`);
      else if (trace.length === 16) trace.push('overflow');
    };
    change.current = (next) => log(next === null ? 'change null' : 'change file');
    const record = (event: Event) => {
      if (event instanceof KeyboardEvent && event.type === 'keydown' && event.shiftKey && event.key === 'PageDown') {
        event.preventDefault();
        event.stopPropagation();
        after.value = [
          'file', reject ? 'reject' : 'accept', 'before', before || 'absent', ...trace,
          'early', early, 'late', late, 'end', state(), 'requests', raw.dataset.requests,
        ].join(' ');
        after.focus();
        return;
      }
      if (!(event.target instanceof Element) || !event.target.closest(clear)) return;
      if (event.type === 'focusin') before ||= state();
      if (event instanceof KeyboardEvent) {
        if (event.key === ' ' || event.key === 'Enter') {
          log(`${event.type} ${event.key === ' ' ? 'space' : 'enter'}`);
        }
      } else if (event.type === 'click') {
        const detail = event instanceof MouseEvent ? event.detail : 'other';
        log(`click ${detail} ${event.isTrusted ? 'trusted' : 'untrusted'}`);
        if (!timers.length) {
          timers.push(window.setTimeout(() => { early = state(); }, 0));
          timers.push(window.setTimeout(() => { late = state(); }, 800));
        }
      } else {
        log(event.type);
      }
    };
    const events = ['focusin', 'focusout', 'keydown', 'keyup', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'];
    for (const type of events) document.addEventListener(type, record, true);
    return () => {
      change.current = null;
      for (const type of events) document.removeEventListener(type, record, true);
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [reject, seed]);

  return (
    <>
      <FileInput
        id="file-picker"
        name="attachment"
        label="Attachment"
        description="Choose a text document"
        placeholder="Select a file"
        error={!file && 'File required'}
        data-current={file?.name ?? ''}
        value={file}
        onChange={(next) => {
          change.current?.(next);
          if (!reject) setFile(next);
        }}
        fileInputProps={inputProps}
        clearable
        clearButtonProps={{ id: 'file-remove', 'aria-label': 'Remove attachment' }}
      />
      <input
        ref={output}
        aria-label="After"
        readOnly
        onKeyDown={(event) => {
          if (event.altKey && event.shiftKey && event.key === 'Home') restart();
        }}
      />
    </>
  );
}

function FilePressFixture({ reject }: { reject: boolean }) {
  const [trial, setTrial] = useState(0);
  return (
    <>
      <VoiceOverStart />
      <FilePressTrial key={trial} reject={reject} restart={() => setTrial((n) => n + 1)} />
    </>
  );
}

export function AttachmentPress() {
  return <FilePressFixture reject={false} />;
}

export function AttachmentReject() {
  return <FilePressFixture reject />;
}
