import { useEffect, useRef, useState } from 'react';

export function VoiceOverStart() {
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const start = (event: KeyboardEvent) => {
      if (event.altKey && event.shiftKey && event.key === 'Home') {
        event.preventDefault();
        input.current?.focus();
      }
    };
    const protectSlider = (event: KeyboardEvent) => {
      if (
        event.altKey && event.shiftKey && event.key === 'Home' &&
        event.target instanceof Element && event.target.closest('[role="slider"]')
      ) {
        event.stopPropagation();
        start(event);
      }
    };
    window.addEventListener('keydown', protectSlider, true);
    window.addEventListener('keydown', start);
    return () => {
      window.removeEventListener('keydown', protectSlider, true);
      window.removeEventListener('keydown', start);
    };
  }, []);

  return <input ref={input} aria-label="Before" readOnly />;
}

export const guestProps = {
  id: 'guest',
  name: 'guest',
  label: 'Guest',
  description: 'Select one',
  required: true,
  form: 'booking',
  comboboxProps: { transitionProps: { duration: 0 } },
};

export function GuestForm({ children }: { children: React.ReactNode }) {
  const [invalid, setInvalid] = useState(0);
  const [submits, setSubmits] = useState(0);

  return (
    <>
      <VoiceOverStart />
      <form
        id="booking"
        data-invalid-count={invalid}
        data-submit-count={submits}
        onSubmit={(event) => {
          event.preventDefault();
          setSubmits((count) => count + 1);
        }}
      >
        <button type="submit">Save</button>
      </form>
      <div onInvalidCapture={() => setInvalid((count) => count + 1)}>{children}</div>
      <input aria-label="After" readOnly />
    </>
  );
}

export function ActivationTrace({
  control,
}: {
  control: 'day' | 'month' | 'previous' | 'range' | 'hotel' | 'years' | 'departure' | 'appointment';
}) {
  useEffect(() => {
    const selector =
      control === 'previous'
        ? 'button[aria-label="Show previous levels"]'
        : '[data-dates-dropdown] button, [data-dates-drawer] button, [data-dates-modal] button';
    let input: { target: Element; type: string } | undefined;
    let activation = 'no click';
    let page = 'unchanged';

    const record = (event: Event) => {
      if (event instanceof KeyboardEvent) {
        if (event.key === 'Escape' && control === 'previous') {
          const next = document.querySelector('button[aria-label="Show next levels"]');
          if (next?.getClientRects().length) {
            page = 'next';
          }
        }
        if (event.key === 'PageDown' && event.shiftKey) {
          event.preventDefault();
          event.stopPropagation();
          const after = document.querySelector<HTMLInputElement>('input[aria-label="After"]');
          if (!after) {
            return;
          }
          const active = document.activeElement;
          const focus = active?.matches('[data-dates-input], [role="combobox"]')
            ? 'field'
            : active === document.body
              ? 'body'
              : 'other';
          const name = control === 'appointment' ? 'booking' : 'choice';
          const choice = document.querySelector<HTMLInputElement>(
            `input[type="hidden"][name="${name}"]`
          );
          const value = choice?.value;
          const values = new Map([
            ['', 'empty'],
            ['2024-05-01', 'may'],
            ['north,coast,north-bay', 'bay'],
            ['2024-02-28 – 2024-03-01', 'trip'],
            ['2024-05-24 – 2024-05-26', 'stay'],
            ['2017-01-01 – 2018-01-01', 'funding'],
            ['2024-04-11 13:30:00', 'saved'],
            ['2024-05-15', 'fifteenth'],
          ]);
          const selected = value === undefined ? 'missing' : (values.get(value) ?? 'different');
          after.value = [control, activation, focus, selected, control === 'previous' ? page : '']
            .join(' ')
            .trim();
          after.focus();
          return;
        }
      }

      const button = event.target instanceof Element && event.target.closest(selector);
      if (!button) {
        return;
      }
      if (event.type === 'pointerdown' || event.type === 'mousedown') {
        if (event.type === 'pointerdown' || input?.target !== button || input.type !== 'pointer') {
          input = { target: button, type: event.type === 'pointerdown' ? 'pointer' : 'mouse' };
        }
      } else if (event instanceof KeyboardEvent && ['Enter', ' '].includes(event.key)) {
        input = { target: button, type: 'key' };
      } else if (event.type === 'click' && event instanceof MouseEvent) {
        const source = input?.target === button ? input.type : 'direct';
        activation = `${event.detail} ${source}`;
        input = undefined;
      }
    };

    const events = ['keydown', 'pointerdown', 'mousedown', 'click'];
    for (const type of events) {
      document.addEventListener(type, record, true);
    }
    return () => {
      for (const type of events) {
        document.removeEventListener(type, record, true);
      }
    };
  }, [control]);

  return null;
}
