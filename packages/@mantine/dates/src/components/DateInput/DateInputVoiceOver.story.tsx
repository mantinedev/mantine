import { useEffect, useState } from 'react';
import { GuestForm, VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { DateInput } from './DateInput';

export default { title: 'VoiceOver/DateInput' };

const calendar = {
  defaultDate: '2030-04-15',
  valueFormat: 'YYYY-MM-DD',
  ariaLabels: { nextMonth: 'Next month', previousMonth: 'Previous month' },
};

export function Bounded() {
  return (
    <>
      <VoiceOverStart />
      <DateInput
        {...calendar}
        label="Departure"
        description="Use YYYY-MM-DD, April 10 to 20."
        required
        name="departure"
        minDate="2030-04-10"
        maxDate="2030-04-20"
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Draft() {
  const [value, setValue] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  return (
    <>
      <VoiceOverStart />
      <DateInput
        {...calendar}
        label="Return date"
        name="return"
        description="Use YYYY-MM-DD."
        error={touched && !value && 'Enter a valid return date.'}
        fixOnBlur={false}
        value={value}
        onChange={setValue}
        onBlur={() => setTouched(true)}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Timestamp() {
  return (
    <>
      <VoiceOverStart />
      <DateInput
        {...calendar}
        label="Check in"
        name="checkin"
        description="Use YYYY-MM-DD HH:mm:ss."
        valueFormat="YYYY-MM-DD HH:mm:ss"
        withTime
        minDate="2030-04-10"
        maxDate="2030-04-20"
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Choices() {
  return (
    <>
      <VoiceOverStart />
      <DateInput
        {...calendar}
        label="Site visit"
        name="visit"
        defaultValue="2030-04-15"
        presets={[
          { label: 'Opening day', value: '2030-04-16' },
          { label: 'Closing day', value: '2030-04-18' },
        ]}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function InlineChoices() {
  return (
    <>
      <VoiceOverStart />
      <DateInput
        {...calendar}
        label="Site visit"
        name="visit"
        defaultValue="2030-04-15"
        popoverProps={{ withinPortal: false, transitionProps: { duration: 0 } }}
        presets={[
          { label: 'Opening day', value: '2030-04-16' },
          { label: 'Closing day', value: '2030-04-18' },
        ]}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Clear() {
  return (
    <>
      <VoiceOverStart />
      <DateInput
        {...calendar}
        label="Expiry date"
        name="expiry"
        defaultValue="2030-04-17"
        clearable
        clearButtonProps={{ 'aria-label': 'Clear expiry date' }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Locked() {
  return (
    <>
      <VoiceOverStart />
      <DateInput
        {...calendar}
        label="Cancelled date"
        defaultValue="2030-04-13"
        disabled
        clearable
      />
      <DateInput
        {...calendar}
        label="Confirmed date"
        defaultValue="2030-04-14"
        name="confirmed"
        readOnly
        clearable
      />
      <input aria-label="After" readOnly />
    </>
  );
}

const departureProps = {
  ...calendar,
  id: 'departure',
  label: 'Departure',
  description: 'Use YYYY-MM-DD.',
  name: 'departure',
  form: 'booking',
  required: true,
  popoverProps: { transitionProps: { duration: 0 } },
};

export function OwnerOutside() {
  return (
    <GuestForm>
      <DateInput {...departureProps} />
    </GuestForm>
  );
}

export function OwnerExplicit() {
  return (
    <GuestForm>
      <DateInput {...departureProps} attributes={{ input: { form: 'booking' } }} />
    </GuestForm>
  );
}

export function ClearTrace() {
  useEffect(() => {
    const selector = 'button[aria-label="Clear expiry date"]';
    let source = 'direct';
    let activation = 'no click';
    const position = () => {
      const active = document.activeElement;
      if (active?.matches(selector)) {
        return 'clear';
      }
      if (active instanceof HTMLInputElement && active.labels?.[0]?.textContent === 'Expiry date') {
        return 'field';
      }
      return active === document.body ? 'body' : 'other';
    };

    const record = (event: Event) => {
      if (event instanceof KeyboardEvent && event.shiftKey && event.key === 'PageDown') {
        event.preventDefault();
        event.stopPropagation();
        const after = document.querySelector<HTMLInputElement>('input[aria-label="After"]');
        if (after) {
          const saved = document.querySelector<HTMLInputElement>('input[type="hidden"][name="expiry"]');
          const state = saved?.value === '' ? 'empty' : saved ? 'filled' : 'missing';
          const grid = document.querySelector('[role="grid"]') ? 'open' : 'closed';
          after.value = `expiry ${activation} end ${position()} ${state} ${grid}`;
          after.focus();
        }
      } else if (event.target instanceof Element && event.target.closest(selector)) {
        if (event.type === 'pointerdown') {
          source = 'pointer';
        } else if (event.type === 'mousedown' && source !== 'pointer') {
          source = 'mouse';
        } else if (event instanceof KeyboardEvent && ['Enter', ' '].includes(event.key)) {
          source = 'key';
        } else if (event instanceof MouseEvent && event.type === 'click') {
          activation = `${event.detail} ${source} ${position()}`;
          source = 'direct';
        }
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
  }, []);

  return <Clear />;
}
