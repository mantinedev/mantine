import { useRef, useState } from 'react';
import { Portal as PortalTarget } from '@mantine/core';
import { VoiceOverStart } from '../../../../.storybook/VoiceOverStart';
import { Dropzone } from './index';

export default { title: 'VoiceOver/Dropzone' };

function preventPicker(event: React.MouseEvent<HTMLInputElement>) {
  event.preventDefault();
}

function usePayload() {
  const count = useRef(0);
  const [result, setResult] = useState('Nothing uploaded');
  const onClickCapture: React.MouseEventHandler<HTMLInputElement> = (event) => {
    preventPicker(event);
    const input = event.currentTarget;
    const first = ++count.current === 1;
    queueMicrotask(() => {
      const payload = new DataTransfer();
      payload.items.add(
        new File(['small'], first ? 'other.csv' : 'report.txt', {
          type: first ? 'text/csv' : 'text/plain',
        })
      );
      input.files = payload.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
  };
  return {
    result,
    props: {
      onDrop: (files: File[]) => setResult(`Received ${files[0].name}`),
      onReject: () => setResult('Only text documents are allowed'),
      accept: ['text/plain'],
      inputProps: { onClickCapture },
    },
  };
}

export function Upload() {
  const { result, props } = usePayload();
  return (
    <>
      <VoiceOverStart />
      <Dropzone {...props}>
        <Dropzone.Idle>Upload notes</Dropzone.Idle>
        <Dropzone.Accept>Drop to add</Dropzone.Accept>
        <Dropzone.Reject>Unsupported format</Dropzone.Reject>
      </Dropzone>
      <div role="status">{result}</div>
      <input aria-label="After" readOnly />
    </>
  );
}

export function SeparateTrigger() {
  const { result, props } = usePayload();
  const open = useRef<() => void>(null);
  return (
    <>
      <VoiceOverStart />
      <Dropzone
        {...props}
        role="region"
        aria-label="Attachments"
        activateOnClick={false}
        activateOnKeyboard={false}
        openRef={open}
        inputProps={{ ...props.inputProps, 'aria-label': 'Text only' }}
      >
        Drop notes here
      </Dropzone>
      <button type="button" onClick={() => open.current?.()}>
        Select note
      </button>
      <div role="status">{result}</div>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Locked() {
  const { result, props } = usePayload();
  return (
    <>
      <VoiceOverStart />
      <Dropzone {...props} disabled>
        Unavailable upload
      </Dropzone>
      <Dropzone {...props} loading>
        Waiting for files
      </Dropzone>
      <Dropzone {...props} progress={40} progressProps={{ 'aria-label': 'Transfer progress' }}>
        <Dropzone.Idle>Choose file</Dropzone.Idle>
        <Dropzone.Uploading>Uploading notes</Dropzone.Uploading>
      </Dropzone>
      <div role="status">{result}</div>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Transfer() {
  const [phase, setPhase] = useState(0);
  const progress = [undefined, 0, 60, 100, undefined][phase];
  return (
    <>
      <VoiceOverStart />
      <button type="button" onClick={() => setPhase((current) => current + 1)}>
        Advance upload
      </button>
      <Dropzone
        onDrop={() => {}}
        inputProps={{ onClickCapture: preventPicker }}
        progress={progress}
        progressProps={{ 'aria-label': 'Import progress' }}
      >
        <Dropzone.Idle>Import data</Dropzone.Idle>
        <Dropzone.Uploading>Importing</Dropzone.Uploading>
      </Dropzone>
      <input aria-label="After" readOnly />
    </>
  );
}

function drag(type: string) {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', { value: { types: ['Files'] } });
  document.dispatchEvent(event);
}

function WindowDrop({ active = true }: { active?: boolean }) {
  return (
    <>
      <VoiceOverStart />
      <button type="button" onClick={() => drag('dragenter')}>
        Start drag
      </button>
      <button type="button" onClick={() => drag('dragleave')}>
        Cancel drag
      </button>
      <Dropzone.FullScreen
        active={active}
        withinPortal={false}
        onDrop={() => {}}
        inputProps={{ onClickCapture: preventPicker }}
      >
        Drop reports anywhere
      </Dropzone.FullScreen>
      <input aria-label="After" readOnly />
    </>
  );
}

export function FullScreen() {
  return <WindowDrop />;
}

export function Inactive() {
  return <WindowDrop active={false} />;
}

export function Portal() {
  const [active, setActive] = useState(true);
  return (
    <>
      <VoiceOverStart />
      <button type="button" onClick={() => drag('dragenter')}>
        Start drag
      </button>
      <button
        type="button"
        id="drop-enabled"
        aria-pressed={active}
        onClick={() => setActive((current) => !current)}
      >
        Drop enabled
      </button>
      <button type="button" onClick={() => drag('dragleave')}>
        Cancel drag
      </button>
      <Dropzone.FullScreen
        active={active}
        onDrop={() => {}}
        inputProps={{ onClickCapture: preventPicker }}
      >
        Drop notes anywhere
      </Dropzone.FullScreen>
      <PortalTarget>
        <input aria-label="After" readOnly />
      </PortalTarget>
    </>
  );
}

export function DefaultProgress() {
  return (
    <>
      <VoiceOverStart />
      <Dropzone onDrop={() => {}} inputProps={{ onClickCapture: preventPicker }} progress={40}>
        <Dropzone.Uploading>Uploading notes</Dropzone.Uploading>
      </Dropzone>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Validation() {
  return (
    <>
      <VoiceOverStart />
      <form
        onSubmit={(event) => event.preventDefault()}
        onInvalid={(event) => {
          event.currentTarget.dataset.invalid = 'true';
        }}
      >
        <button type="button" onClick={(event) => event.currentTarget.form?.reportValidity()}>
          Check attachment
        </button>
        <Dropzone
          onDrop={() => {}}
          inputProps={{
            onClickCapture: preventPicker,
            required: true,
            'aria-label': 'Required note',
          }}
        >
          Upload a note
        </Dropzone>
      </form>
      <input aria-label="After" readOnly />
    </>
  );
}
