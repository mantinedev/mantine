import { useEffect, useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { Rating } from './Rating';

export default { title: 'VoiceOver/Rating' };

function Score({ allowClear }: { allowClear: boolean }) {
  const [value, setValue] = useState(1.5);

  return (
    <>
      <VoiceOverStart />
      <Rating
        name="score"
        aria-label="Service rating"
        value={value}
        onChange={setValue}
        count={3}
        fractions={2}
        allowClear={allowClear}
        getSymbolLabel={(score) => (score === 0 ? 'Not rated' : `${score} of 3 stars`)}
      />
      <div data-result>Score: {value}</div>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Fractions() {
  return <Score allowClear={false} />;
}

export function Clear() {
  return <Score allowClear />;
}

export function Bounds() {
  const [value, setValue] = useState(0);

  return (
    <>
      <VoiceOverStart />
      <Rating aria-label="Ease of use" count={3} onChange={setValue} />
      <div data-result>Score: {value}</div>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Static() {
  return (
    <>
      <VoiceOverStart />
      <Rating aria-label="Past rating" count={3} defaultValue={2} disabled />
      <Rating
        readOnly
        value={3.75}
        fractions={4}
        getSymbolLabel={(score) => `Average rating ${score} of 5 stars`}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Empty() {
  return (
    <>
      <VoiceOverStart />
      <Rating count={0} aria-label="No reviews" />
      <input aria-label="After" readOnly />
    </>
  );
}

export function ClearPress() {
  useEffect(() => {
    const group = document.querySelector('[role="radiogroup"][aria-label="Service rating"]');
    const after = document.querySelector<HTMLInputElement>('input[aria-label="After"]');
    const radio = 'input[type="radio"][name="score"]';
    const trace: string[] = [];
    let frozen = false;

    const state = () => {
      const active = document.activeElement;
      const focus = active instanceof HTMLInputElement && active.matches(radio) ? active.value : 'other';
      const checked = group?.querySelector<HTMLInputElement>(`${radio}:checked`)?.value ?? 'none';
      const result = document.querySelector('[data-result]')?.textContent?.match(/^Score: (\d(?:\.5)?)$/)?.[1];
      return `focus ${focus} checked ${checked} result ${result ?? 'missing'}`;
    };

    const record = (event: Event) => {
      if (frozen) return;
      let signal = event.type;
      if (event instanceof KeyboardEvent) {
        if (event.type === 'keydown' && event.shiftKey && event.key === 'PageDown' && after) {
          event.preventDefault();
          event.stopPropagation();
          frozen = true;
          after.value = `rating ${trace.join(' ') || 'none'} end ${state()}`;
          after.focus();
          return;
        }
        if (event.type === 'keyup') {
          if (event.key === 'ArrowLeft') trace.push(`leftup ${state()}`);
          return;
        }
        if (![' ', 'Enter', 'ArrowLeft'].includes(event.key)) return;
        signal += event.key === ' ' ? ' space' : event.key === 'Enter' ? ' enter' : ' left';
      }

      const target = event.target;
      if (!(target instanceof Element) || !group?.contains(target)) return;
      const label = target.closest('label');
      const input = target.matches(radio) ? target : label?.control;
      const kind = label ? (target === label ? 'label' : 'label child') : 'input';
      const destination = input instanceof HTMLInputElement && input.matches(radio)
        ? `${kind} ${input.value}` : 'other';
      const detail = event instanceof MouseEvent ? ` detail ${event.detail}` : '';
      signal += ` ${event.isTrusted ? 'trusted' : 'untrusted'} ${destination}${detail}`;
      if (event instanceof KeyboardEvent) signal += ` ${state()}`;
      if (trace.length < 24) trace.push(signal);
      else if (trace.length === 24) trace.push('overflow');
    };

    const events = ['keydown', 'keyup', 'click', 'input', 'change'];
    for (const type of events) document.addEventListener(type, record, true);
    return () => {
      for (const type of events) document.removeEventListener(type, record, true);
    };
  }, []);

  return <Clear />;
}
