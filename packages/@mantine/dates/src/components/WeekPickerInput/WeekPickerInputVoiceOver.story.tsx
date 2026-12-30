import { useEffect, useRef, useState } from 'react';
import { Modal } from '@mantine/core';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { DatesProvider } from '../DatesProvider';
import { WeekPickerInput } from './WeekPickerInput';

export default { title: 'VoiceOver/WeekPickerInput' };

const navigation = {
  previousLabel: 'Previous month',
  nextLabel: 'Next month',
};

export function SundayStart() {
  return (
    <>
      <VoiceOverStart />
      <DatesProvider settings={{ firstDayOfWeek: 0, labelSeparator: 'through' }}>
        <WeekPickerInput
          {...navigation}
          label="Duty week"
          name="choice"
          defaultValue="2024-03-03"
          dropdownType="popover"
          getWeekControlProps={(start) => ({ disabled: start === '2024-03-10' })}
        />
      </DatesProvider>
      <input aria-label="After" readOnly />
    </>
  );
}

export function ModalRange() {
  return (
    <>
      <VoiceOverStart />
      <WeekPickerInput
        {...navigation}
        label="Training weeks"
        name="choice"
        type="range"
        defaultValue={['2024-03-04', '2024-03-11']}
        dropdownType="modal"
        modalProps={{ title: 'Choose training weeks' }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function ImmediateModal() {
  return (
    <>
      <VoiceOverStart />
      <DatesProvider settings={{ firstDayOfWeek: 0 }}>
        <WeekPickerInput
          {...navigation}
          type="multiple"
          label="Office weeks"
          name="choice"
          placeholder="Choose weeks"
          defaultDate="2024-03-04"
          dropdownType="modal"
          modalProps={{ title: 'Choose office weeks' }}
          applyOnSubmit={false}
          firstDayOfWeek={1}
          labelSeparator="to"
          valueFormat="MMM D"
          presets={[{ label: 'Alternating weeks', value: ['2024-03-19', '2024-03-05'] }]}
        />
      </DatesProvider>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Locked() {
  return (
    <>
      <VoiceOverStart />
      <WeekPickerInput
        name="archive"
        label="Archived weeks"
        type="multiple"
        valueDisplay="pills"
        defaultValue={['2024-03-04']}
        dropdownType="drawer"
        disabled
        clearable
      />
      <WeekPickerInput
        name="choice"
        label="Published weeks"
        type="multiple"
        valueDisplay="pills"
        defaultValue={['2024-03-11', '2024-03-18']}
        dropdownType="popover"
        readOnly
        clearable
      />
      <input aria-label="After" readOnly />
    </>
  );
}

function OverlayAfter({ preventEscape }: { preventEscape: boolean }) {
  const after = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const field = document.getElementById('return-weeks');
    const output = after.current;
    if (!field || !output) {
      return;
    }

    const trace: string[] = [];
    const timers: number[] = [];
    let sampling = false;

    const position = () => {
      const active = document.activeElement;
      if (active === field) {
        const value = field.querySelector('span#return-weeks-value');
        const choice = document.querySelector<HTMLInputElement>(
          'input[type="hidden"][name="choice"]'
        );
        return field.getAttribute('aria-expanded') === 'false' &&
          field.getAttribute('aria-describedby') === value?.id &&
          value?.textContent === 'Mar 11, 2024 – Mar 24, 2024' &&
          choice?.value === '2024-03-11 – 2024-03-18'
          ? 'field'
          : 'changed';
      }
      if (active === document.body) {
        return 'body';
      }
      const weekLabel = active?.closest('[role="grid"]')
        ? '11: 11 March 2024 – 17 March 2024'
        : '11 March 2024 – 17 March 2024';
      return active?.matches(
        `#return-weeks-dropdown-body button[data-week-control][aria-pressed="true"][aria-label="${weekLabel}"]`
      )
        ? 'week'
        : 'other';
    };

    const onFocus = (event: FocusEvent) => {
      if (sampling && event.target === field) {
        const dialog = document.querySelector('#return-weeks-dropdown [role="dialog"]');
        trace.push(dialog ? 'mounted' : 'gone');
      }
    };

    const onKey = (event: KeyboardEvent) => {
      const source = () => (event.target === document.activeElement ? position() : 'mismatch');
      if (event.key === 'Enter') {
        trace.push('enter', source());
      } else if (event.key === 'Escape') {
        trace.push('esc', source());
        if (
          preventEscape &&
          event.target instanceof Element &&
          event.target.closest('#return-weeks-dropdown-body')
        ) {
          event.preventDefault();
        }
        sampling = true;
        timers.push(
          window.setTimeout(() => {
            sampling = false;
            trace.push(event.defaultPrevented ? 'prevented' : 'free', 'settled', position());
          }, 450)
        );
      } else if (event.key === 'Tab' && !event.shiftKey && trace.length > 0) {
        output.value = [...trace, 'tab', source()].join(' ');
      }
    };

    window.addEventListener('keydown', onKey, true);
    window.addEventListener('focusin', onFocus, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('focusin', onFocus, true);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [preventEscape]);

  return <input ref={after} aria-label="After" readOnly />;
}

function OverlayWeekToggle({ day }: { day: number }) {
  const [pressed, setPressed] = useState(day !== 4);
  return (
    <button
      type="button"
      data-week-control
      data-autofocus={day === 11 || undefined}
      aria-pressed={pressed}
      aria-label={`${day} March 2024 – ${day + 6} March 2024`}
      onClick={() => setPressed((current) => !current)}
    >
      {day}–{day + 6}
    </button>
  );
}

function OverlayReturn({
  picker = false,
  instant = false,
  preventEscape = false,
}: {
  picker?: boolean;
  instant?: boolean;
  preventEscape?: boolean;
}) {
  const [opened, setOpened] = useState(false);
  const modalProps = {
    title: 'Choose training weeks',
    ...(instant ? { transitionProps: { duration: 0 } } : {}),
  };

  return (
    <>
      <VoiceOverStart />
      {picker ? (
        <WeekPickerInput
          {...navigation}
          id="return-weeks"
          label="Training weeks"
          name="choice"
          type="range"
          defaultValue={['2024-03-11', '2024-03-18']}
          dropdownType="modal"
          modalProps={modalProps}
        />
      ) : (
        <>
          <Modal
            {...modalProps}
            id="return-weeks-dropdown"
            opened={opened}
            onClose={() => setOpened(false)}
            withCloseButton={false}
            size="auto"
          >
            <OverlayWeekToggle day={4} />
            <OverlayWeekToggle day={11} />
            <OverlayWeekToggle day={18} />
          </Modal>
          <label htmlFor="return-weeks">Training weeks</label>
          <button
            type="button"
            id="return-weeks"
            aria-haspopup="dialog"
            aria-expanded={opened}
            aria-controls={opened ? 'return-weeks-dropdown-body' : undefined}
            aria-describedby="return-weeks-value"
            onClick={() => setOpened(true)}
          >
            <span id="return-weeks-value">Mar 11, 2024 – Mar 24, 2024</span>
          </button>
          <input type="hidden" name="choice" value="2024-03-11 – 2024-03-18" />
        </>
      )}
      <OverlayAfter preventEscape={preventEscape} />
    </>
  );
}

export function OverlayModal() {
  return <OverlayReturn />;
}

export function OverlayModalInstant() {
  return <OverlayReturn instant />;
}

export function OverlayWeek() {
  return <OverlayReturn picker />;
}

export function OverlayWeekInstant() {
  return <OverlayReturn picker instant />;
}

export function OverlayWeekPrevent() {
  return <OverlayReturn picker preventEscape />;
}

const timingDialog = '#return-weeks-dropdown [role="dialog"]';
const timingHidden = '[inert], [aria-hidden="true"]';

export function OverlayWeekAfterExit() {
  const field = useRef<HTMLButtonElement>(null);
  const pending = useRef<MutationObserver | null>(null);

  useEffect(() => () => pending.current?.disconnect(), []);

  const onExitTransitionEnd = () => {
    pending.current?.disconnect();
    const trigger = field.current;
    const dialog = document.querySelector(timingDialog);
    if (!trigger || !dialog) {
      return;
    }

    const observer = new MutationObserver(() => {
      if (dialog.isConnected) {
        return;
      }

      observer.disconnect();
      pending.current = null;
      if (
        trigger === field.current &&
        trigger.isConnected &&
        trigger.getAttribute('aria-expanded') === 'false' &&
        !trigger.closest(timingHidden) &&
        !document.querySelector(timingDialog) &&
        (!document.activeElement || document.activeElement === document.body)
      ) {
        trigger.focus({ preventScroll: true });
      }
    });
    pending.current = observer;
    observer.observe(document.body, { childList: true, subtree: true });
  };

  return (
    <>
      <VoiceOverStart />
      <WeekPickerInput
        {...navigation}
        ref={field}
        id="return-weeks"
        label="Training weeks"
        name="choice"
        type="range"
        defaultValue={['2024-03-11', '2024-03-18']}
        dropdownType="modal"
        modalProps={{ title: 'Choose training weeks', returnFocus: false, onExitTransitionEnd }}
      />
      <OverlayAfter preventEscape={false} />
    </>
  );
}

export function OverlayWeekInert() {
  useEffect(() => {
    const field = document.getElementById('return-weeks');
    const output = document.querySelector<HTMLInputElement>('input[aria-label="After"]');
    if (!field || !output) {
      return;
    }

    const handoffs: string[] = [];
    let marked: HTMLElement | null = null;

    const onBlur = (event: FocusEvent) => {
      if (event.relatedTarget !== field || !(event.target instanceof HTMLElement)) {
        return;
      }

      const dialog = event.target.closest<HTMLElement>(timingDialog);
      if (
        dialog &&
        'inert' in dialog &&
        !dialog.hasAttribute('data-mantine-overlay-opened') &&
        !dialog.closest(timingHidden) &&
        !dialog.contains(field) &&
        !field.closest(timingHidden) &&
        field.getAttribute('aria-expanded') === 'false' &&
        (!document.activeElement || document.activeElement === document.body)
      ) {
        dialog.inert = true;
        marked = dialog;
      }
    };

    const onFocus = (event: FocusEvent) => {
      if (event.target !== field) {
        return;
      }

      const dialog = document.querySelector<HTMLElement>(timingDialog);
      if (dialog) {
        const safe =
          dialog === marked &&
          dialog.inert &&
          !dialog.closest('[aria-hidden="true"]') &&
          document.activeElement === field &&
          !field.closest(timingHidden);
        handoffs.push(safe ? 'inert' : 'miss');
      }
      marked = null;
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Tab' && !event.shiftKey && output.value) {
        output.value = [output.value, ...handoffs].join(' ');
      }
    };

    window.addEventListener('blur', onBlur, true);
    window.addEventListener('focusin', onFocus, true);
    document.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('blur', onBlur, true);
      window.removeEventListener('focusin', onFocus, true);
      document.removeEventListener('keydown', onKey, true);
    };
  }, []);

  return <OverlayWeek />;
}
