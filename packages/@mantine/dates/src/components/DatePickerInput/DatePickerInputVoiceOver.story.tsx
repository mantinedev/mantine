import { type ComponentProps, useEffect, useState } from 'react';
import { ActivationTrace, VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { DatesProvider } from '../DatesProvider';
import { DatePickerInput } from './DatePickerInput';
import { useDatePickerInput } from './use-date-picker-input/use-date-picker-input';

export default { title: 'VoiceOver/DatePickerInput' };

const navigation = {
  previousLabel: 'Previous month',
  nextLabel: 'Next month',
};

function VisitButton(props: ComponentProps<'button'>) {
  return <button {...props} data-custom="drawer" />;
}

function VisitRoot({ drawer }: { drawer: boolean }) {
  const root = drawer
    ? { component: VisitButton }
    : {
        'aria-label': 'Visit date for Alex',
        renderRoot: (props: ComponentProps<'button'>) => <button {...props} data-custom="modal" />,
      };
  const panel = { id: 'visit-panel', transitionProps: { duration: 0 } };

  return (
    <>
      <VoiceOverStart />
      <span id="note">London</span>
      <DatePickerInput
        {...navigation}
        {...root}
        id="visit"
        name="choice"
        label="Visit date"
        labelProps={{ id: 'caption' }}
        description="Use local dates"
        descriptionProps={{ id: 'hint' }}
        aria-describedby="note"
        defaultValue="2024-05-14"
        defaultDate="2024-05-01"
        maxLevel="month"
        applyOnSubmit={false}
        dropdownType={drawer ? 'drawer' : 'modal'}
        modalProps={{ ...panel, attributes: { content: { 'aria-label': 'Choose visit date' } } }}
        drawerProps={{ ...panel, attributes: { content: { 'aria-labelledby': 'visit-month' } } }}
        attributes={{
          calendarHeaderLevel: { id: 'visit-month', role: 'heading', 'aria-level': 2 },
        }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function RootModal() {
  return <VisitRoot drawer={false} />;
}

export function RootDrawer() {
  return <VisitRoot drawer />;
}

export function Correction() {
  const [value, setValue] = useState<string | null>('2024-02-28');
  return (
    <>
      <VoiceOverStart />
      <DatePickerInput
        {...navigation}
        label="Filing deadline"
        description="Use the last day of February"
        error={value !== '2024-02-29' && 'Deadline must be February 29'}
        placeholder="Choose a deadline"
        name="choice"
        dropdownType="popover"
        defaultDate="2024-02-01"
        value={value}
        onChange={setValue}
        clearable
        clearButtonProps={{ 'aria-label': 'Clear deadline' }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

function VisitDate({ required }: { required: boolean }) {
  const [value, setValue] = useState<string | null>('2024-05-14');
  return (
    <>
      <VoiceOverStart />
      <span id="visit-guidance">Book before Friday</span>
      <DatePickerInput
        {...navigation}
        label="Visit day"
        description="Local dates only"
        aria-describedby="visit-guidance"
        required={required}
        withAsterisk
        error={required && !value && 'Choose a visit'}
        placeholder="Add a date"
        name="choice"
        valueFormat="MMM D"
        defaultDate="2024-05-01"
        value={value}
        onChange={setValue}
        clearable
        clearButtonProps={{ 'aria-label': 'Clear visit' }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function RequiredButton() {
  return <VisitDate required />;
}

export function AsteriskOnly() {
  return <VisitDate required={false} />;
}

export function RequiredPills() {
  const [value, setValue] = useState<string[]>(['2024-05-14']);
  return (
    <>
      <VoiceOverStart />
      <span id="visit-guidance">Book before Friday</span>
      <DatePickerInput
        {...navigation}
        type="multiple"
        valueDisplay="pills"
        label="Visit dates"
        description="Local dates only"
        aria-describedby="visit-guidance"
        required
        error={value.length === 0 && 'Choose a visit'}
        placeholder="Add a date"
        name="choice"
        valueFormat="MMM D"
        defaultDate="2024-05-01"
        value={value}
        onChange={setValue}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function RangeRetry() {
  return (
    <>
      <VoiceOverStart />
      <DatePickerInput
        {...navigation}
        type="range"
        label="Travel dates"
        placeholder="Choose travel dates"
        name="choice"
        dropdownType="popover"
        maxLevel="month"
        defaultDate="2024-02-28"
        numberOfColumns={2}
        minDate="2024-02-28"
        maxDate="2024-03-02"
        excludeDate={(date) => date === '2024-02-29'}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function ModalDraft() {
  const [opened, setOpened] = useState(false);
  const [changes, setChanges] = useState(0);
  const [closes, setCloses] = useState(0);
  return (
    <>
      <VoiceOverStart />
      <DatesProvider settings={{ submitButtonLabel: 'Apply date' }}>
        <DatePickerInput
          {...navigation}
          name="choice"
          label="Departure"
          defaultValue="2024-05-14"
          dropdownType="modal"
          popoverProps={{ opened, onChange: setOpened }}
          modalProps={{ id: 'departure-dialog', title: 'Choose departure' }}
          submitButtonLabel="Confirm departure"
          onChange={() => setChanges((current) => current + 1)}
          onDropdownClose={() => setCloses((current) => current + 1)}
        />
      </DatesProvider>
      <div data-events>
        Changes: {changes}, closes: {closes}
      </div>
      <input aria-label="After" readOnly />
    </>
  );
}

export function DrawerPresets() {
  return (
    <>
      <VoiceOverStart />
      <DatesProvider settings={{ submitButtonLabel: 'Book stay', labelSeparator: 'until' }}>
        <DatePickerInput
          {...navigation}
          type="range"
          name="choice"
          label="Hotel stay"
          placeholder="Choose a stay"
          dropdownType="drawer"
          defaultDate="2024-05-01"
          numberOfColumns={2}
          presets={[
            { label: 'Opening weekend', value: ['2024-05-03', '2024-05-05'] },
            { label: 'Closing weekend', value: ['2024-05-24', '2024-05-26'] },
          ]}
        />
      </DatesProvider>
      <input aria-label="After" readOnly />
    </>
  );
}

export function MultiplePills() {
  return (
    <>
      <VoiceOverStart />
      <DatePickerInput
        {...navigation}
        type="multiple"
        valueDisplay="pills"
        label="Practice dates"
        name="choice"
        placeholder="Add dates"
        dropdownType="popover"
        valueFormat="MMM D"
        defaultDate="2024-05-01"
        defaultValue={['2024-05-14', '2024-05-16']}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function ControllerReset() {
  const controller = useDatePickerInput({ defaultDate: '2024-01-01' });
  return (
    <>
      <VoiceOverStart />
      <DatePickerInput
        controller={controller}
        label="Meeting date"
        name="choice"
        dropdownType="popover"
        defaultValue="2024-03-12"
        hideOutsideDates
        ariaLabels={{
          nextMonth: 'Next month',
          previousMonth: 'Previous month',
          nextYear: 'Next year',
          previousYear: 'Previous year',
        }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function DeselectTrace() {
  return (
    <>
      <Deselect />
      <ActivationTrace control="day" />
    </>
  );
}

export function RangeRetryTrace() {
  return (
    <>
      <RangeRetry />
      <ActivationTrace control="range" />
    </>
  );
}

export function DrawerPresetsTrace() {
  return (
    <>
      <DrawerPresets />
      <ActivationTrace control="hotel" />
    </>
  );
}

export function ModalDraftTrace() {
  return (
    <>
      <ModalDraft />
      <ActivationTrace control="departure" />
    </>
  );
}

export function Deselect() {
  return (
    <>
      <VoiceOverStart />
      <DatePickerInput
        name="choice"
        label="Optional visit"
        placeholder="No visit"
        dropdownType="popover"
        defaultValue="2024-04-15"
        defaultDate="2024-04-01"
        allowDeselect
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Locked() {
  return (
    <>
      <VoiceOverStart />
      <DatePickerInput
        name="archive"
        label="Archived date"
        defaultValue="2024-03-02"
        dropdownType="popover"
        disabled
        clearable
      />
      <DatePickerInput
        name="choice"
        label="Published date"
        defaultValue="2024-03-07"
        dropdownType="modal"
        readOnly
        clearable
      />
      <input aria-label="After" readOnly />
    </>
  );
}

function TravelTiming({ instant }: { instant: boolean }) {
  useEffect(() => {
    const field = document.querySelector<HTMLButtonElement>('button[data-dates-input]');
    const after = document.querySelector<HTMLInputElement>('input[aria-label="After"]');
    if (!field || !after) {
      return;
    }

    const trace: string[] = [];
    const keys: Record<string, string> = {
      ' ': 'S',
      Enter: 'E',
      ArrowRight: 'R',
      Escape: 'X',
      Tab: 'T',
    };
    const durations = instant ? ['', '0s', '0ms'] : ['150ms', '0.15s'];
    const hidden = '[hidden], [inert], [aria-hidden="true"]';
    let pending: { event: KeyboardEvent; dialog: HTMLElement } | undefined;

    const value = () => {
      const text = field.textContent?.trim();
      const description = document.getElementById(field.getAttribute('aria-describedby') || '');
      const raw = document.querySelector<HTMLInputElement>(
        'input[type="hidden"][name="choice"]'
      )?.value;
      if (!description || description.textContent?.trim() !== text) {
        return 'unlinked';
      }
      if (raw === '' && text === 'Choose travel dates') {
        return 'empty';
      }
      if (raw === '2024-02-28 –' && text === 'February 28, 2024 –') {
        return 'half';
      }
      return raw === '2024-02-28 – 2024-03-01' && text === 'February 28, 2024 – March 1, 2024'
        ? 'trip'
        : 'changed';
    };

    const phase = () => {
      if (document.activeElement !== field || !field.isConnected || field.closest(hidden)) {
        return 'lost';
      }
      const dialog = pending?.dialog;
      const current = document.querySelector('[role="dialog"]');
      const expanded = field.getAttribute('aria-expanded');
      const controls = field.getAttribute('aria-controls');
      const collapsed = expanded === 'false' && controls === null;
      if (!current && !dialog?.isConnected && collapsed) {
        return 'gone';
      }
      if (!dialog || current !== dialog || dialog.getAttribute('aria-modal') !== 'true') {
        return 'mismatch';
      }
      if (
        dialog.closest(hidden) ||
        dialog.style.display === 'none' ||
        dialog.style.visibility === 'hidden'
      ) {
        return 'hidden';
      }
      if (dialog.hasAttribute('data-mantine-escape-popover')) {
        return expanded === 'true' && controls === dialog.id ? 'open' : 'mismatch';
      }
      return collapsed ? 'closing' : 'mismatch';
    };

    const onFocus = (event: FocusEvent) => {
      if (pending && event.target === field) {
        trace.push(`${phase()}:${value()}`);
      }
    };

    const onClick = (event: MouseEvent) => {
      if (pending?.event.key === 'Enter' && event.target === pending.event.target) {
        trace.push(`click${event.detail}`);
      }
    };

    const onKey = (event: KeyboardEvent) => {
      const key = keys[event.key];
      if (!key || (key === 'T' && !trace.length)) {
        return;
      }
      const target = event.target;
      if (pending?.event.defaultPrevented) {
        trace.push('prevented');
      }
      if (target === field) {
        const state = phase();
        trace.push(`${key}:${state === 'gone' ? value() : state}`);
        pending = undefined;
      } else if (target instanceof HTMLButtonElement && target === document.activeElement) {
        const dialog = target.closest<HTMLElement>('[data-dates-dropdown][role="dialog"]');
        if (!dialog || field.getAttribute('aria-controls') !== dialog.id) {
          trace.push('miss');
        } else {
          const name = target.getAttribute('aria-label');
          const day = name === '28 February 2024' ? '28' : name === '1 March 2024' ? '1' : '?';
          const pressed = target.getAttribute('aria-pressed');
          trace.push(`${key}${day}${pressed === 'true' ? '+' : pressed === 'false' ? '-' : '?'}`);
          if (key === 'X' || (key === 'E' && day === '1')) {
            if (!durations.includes(dialog.style.transitionDuration)) {
              trace.push('duration');
            }
            pending = { event, dialog };
          }
        }
      } else {
        trace.push('miss');
      }
      if (key === 'T') {
        after.value = trace.join(' ');
      }
    };

    window.addEventListener('keydown', onKey, true);
    window.addEventListener('click', onClick, true);
    window.addEventListener('focusin', onFocus, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('click', onClick, true);
      window.removeEventListener('focusin', onFocus, true);
    };
  }, [instant]);

  return (
    <>
      <VoiceOverStart />
      <DatePickerInput
        {...navigation}
        type="range"
        label="Travel dates"
        placeholder="Choose travel dates"
        name="choice"
        dropdownType="popover"
        popoverProps={instant ? { transitionProps: { duration: 0 } } : undefined}
        maxLevel="month"
        defaultDate="2024-02-28"
        numberOfColumns={2}
        minDate="2024-02-28"
        maxDate="2024-03-02"
        excludeDate={(date) => date === '2024-02-29'}
      />
      <input aria-label="After" readOnly />
      <ActivationTrace control="range" />
    </>
  );
}

export function TravelTimingDefault() {
  return <TravelTiming instant={false} />;
}

export function TravelTimingInstant() {
  return <TravelTiming instant />;
}
