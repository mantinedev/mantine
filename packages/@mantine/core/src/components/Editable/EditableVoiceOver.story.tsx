import { useEffect, useRef, useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { Editable } from './Editable';
import { useEditable } from './use-editable';

export default { title: 'VoiceOver/Editable' };

function useResult() {
  const [result, setResult] = useState('No action');
  return {
    result,
    callbacks: {
      onValueCommit: (value: string) => setResult(`Saved: ${value}`),
      onValueRevert: (value: string) => setResult(`Restored: ${value}`),
    },
  };
}

export function Basic() {
  const { result, callbacks } = useResult();
  return (
    <>
      <VoiceOverStart />
      <span id="project-label">Project</span>
      <p id="project-help">Up to five letters</p>
      <Editable
        name="project"
        aria-labelledby="project-label"
        aria-describedby="project-help"
        defaultValue="Atlas"
        required
        maxLength={5}
        {...callbacks}
      />
      <p data-result>{result}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Alias() {
  const { result, callbacks } = useResult();
  const [value, setValue] = useState('');
  return (
    <>
      <VoiceOverStart />
      <Editable disabled defaultValue="Locked team">
        <Editable.Preview />
        <Editable.Input aria-label="Team" />
        <Editable.EditTrigger>Edit team</Editable.EditTrigger>
      </Editable>
      <Editable readOnly defaultValue="Fixed owner">
        <Editable.Preview />
        <Editable.Input aria-label="Owner" />
        <Editable.EditTrigger>Edit owner</Editable.EditTrigger>
      </Editable>
      <Editable
        name="alias"
        aria-label="Alias"
        activationMode="click"
        submitMode="blur"
        placeholder={{ preview: 'Add an alias', edit: 'Enter an alias' }}
        value={value}
        onChange={setValue}
        {...callbacks}
      />
      <p data-result>{result}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Triggers() {
  const { result, callbacks } = useResult();
  const controller = useEditable({
    activationMode: 'none',
    submitMode: 'none',
    defaultValue: 'Plan',
    ...callbacks,
  });
  return (
    <>
      <VoiceOverStart />
      <Editable controller={controller} name="task">
        <Editable.Area>
          <Editable.Preview data-preview />
          <Editable.Input aria-label="Task" />
        </Editable.Area>
        <Editable.Control>
          <Editable.EditTrigger>Edit task</Editable.EditTrigger>
          <Editable.SubmitTrigger>Save task</Editable.SubmitTrigger>
          <Editable.CancelTrigger>Cancel task</Editable.CancelTrigger>
        </Editable.Control>
      </Editable>
      <p data-result>{result}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Notes() {
  const { result, callbacks } = useResult();
  const afterRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <VoiceOverStart />
      <Editable
        name="notes"
        aria-label="Notes"
        activationMode="dblclick"
        submitMode="enter"
        placeholder="Add notes"
        finalFocusRef={afterRef}
        multiline
        autosize
        selectOnFocus={false}
        {...callbacks}
      >
        <Editable.Preview />
        <Editable.Textarea />
        <Editable.SubmitTrigger>Save notes</Editable.SubmitTrigger>
      </Editable>
      <p data-result>{result}</p>
      <input ref={afterRef} aria-label="After" readOnly />
    </>
  );
}

export function NotesPress() {
  useEffect(() => {
    const preview = '[role="button"][aria-label="Notes"]:not([data-empty])';
    const field = 'textarea[name="notes"][aria-label="Notes"]';
    const after = document.querySelector<HTMLInputElement>('input[aria-label="After"]');
    const trace: string[] = [];
    let escape = '';
    const focus = () => {
      const active = document.activeElement;
      if (active?.matches(preview)) return 'preview';
      if (active?.matches(field)) return 'field';
      if (active === after) return 'after';
      return active === document.body ? 'body' : 'other';
    };
    const state = () => {
      const mode = document.querySelector(field) ? 'open' : document.querySelector(preview) ? 'closed' : 'missing';
      return `${focus()} ${mode}`;
    };

    const record = (event: Event) => {
      if (event instanceof KeyboardEvent && event.type === 'keydown') {
        if (event.key === 'Escape') {
          escape ||= state();
          return;
        }
        if (event.shiftKey && event.key === 'PageDown' && after) {
          event.preventDefault();
          event.stopPropagation();
          after.value = `notes ${trace.join(' ') || 'none'} escape ${escape || 'absent'} end ${state()}`;
          after.focus();
          return;
        }
      }
      if (escape || !(event.target instanceof Element) || !event.target.closest(preview)) return;

      let signal = event.type;
      if (event instanceof KeyboardEvent) {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        signal += ` ${event.key === 'Enter' ? 'enter' : 'space'} ${focus()}`;
      } else if (event.type === 'click' || event.type === 'dblclick') {
        const detail = event instanceof MouseEvent && [0, 1, 2].includes(event.detail) ? event.detail : 'other';
        signal += ` ${detail} ${event.isTrusted ? 'trusted' : 'untrusted'} ${focus()}`;
      }
      if (trace.length < 12) trace.push(signal);
      else if (trace.length === 12) trace.push('overflow');
    };

    const events = ['focusin', 'keydown', 'keyup', 'pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick'];
    for (const type of events) document.addEventListener(type, record, true);
    return () => {
      for (const type of events) document.removeEventListener(type, record, true);
    };
  }, []);

  return <Notes />;
}
