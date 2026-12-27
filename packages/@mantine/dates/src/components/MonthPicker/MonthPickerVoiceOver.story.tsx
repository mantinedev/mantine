import { useId, useState } from 'react';
import { DirectionProvider } from '@mantine/core';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { DatesRangeValue } from '../../types';
import { MonthPicker } from './MonthPicker';

export default { title: 'VoiceOver/MonthPicker' };

const settings = {
  defaultDate: '2032-02-01',
  ariaLabels: {
    previousYear: 'Previous year',
    nextYear: 'Next year',
    previousDecade: 'Previous decade',
    nextDecade: 'Next decade',
  },
};

interface ExampleProps {
  name: string;
  result: string | null;
  children: React.ReactNode;
}

function Example({ name, result, children }: ExampleProps) {
  const id = useId();
  return (
    <>
      <VoiceOverStart />
      <div role="group" aria-labelledby={id}>
        <span id={id}>{name}</span>
        {children}
      </div>
      <output aria-label={`${name} result`}>{result || 'None'}</output>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Levels() {
  const [value, setValue] = useState<string | null>('2032-02-01');
  return (
    <Example name="Review month" result={value}>
      <MonthPicker {...settings} defaultValue="2032-02-01" allowDeselect onChange={setValue} />
    </Example>
  );
}

export function Multiple() {
  const [value, setValue] = useState<string[]>([]);
  return (
    <Example name="Visit months" result={value.join(', ')}>
      <MonthPicker
        {...settings}
        type="multiple"
        maxLevel="year"
        minDate="2032-02-12"
        maxDate="2032-09-03"
        getMonthControlProps={(month) => (month === '2032-03-01' ? { disabled: true } : {})}
        value={value}
        onChange={setValue}
      />
    </Example>
  );
}

export function Range() {
  const [value, setValue] = useState<DatesRangeValue<string>>(['2032-12-01', null]);
  return (
    <Example name="Lease months" result={value[0] && `${value[0]} to ${value[1] || 'pending'}`}>
      <MonthPicker
        {...settings}
        type="range"
        maxLevel="year"
        minDate="2032-01-01"
        maxDate="2033-12-31"
        allowSingleDateInRange
        value={value}
        onChange={setValue}
      />
    </Example>
  );
}

export function NativeYear() {
  const [value, setValue] = useState<string | null>('2032-02-01');
  return (
    <Example name="Renewal month" result={value}>
      <MonthPicker
        {...settings}
        withNativeLevelSelect
        minDate="2031-01-01"
        maxDate="2034-12-31"
        ariaLabels={{ ...settings.ariaLabels, yearLevelControl: 'Renewal year' }}
        value={value}
        onChange={setValue}
      />
    </Example>
  );
}

export function MirroredRow() {
  const [value, setValue] = useState<string | null>('2032-02-01');
  return (
    <Example name="Mirrored month" result={value}>
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <div dir="rtl">
          <MonthPicker
            {...settings}
            numberOfColumns={2}
            columnsToScroll={1}
            value={value}
            onChange={setValue}
          />
        </div>
      </DirectionProvider>
    </Example>
  );
}

export function OverlapForward() {
  const [value, setValue] = useState<string | null>('2033-12-01');
  return (
    <Example name="Following month" result={value}>
      <MonthPicker
        {...settings}
        numberOfColumns={2}
        columnsToScroll={1}
        value={value}
        onChange={setValue}
      />
    </Example>
  );
}

export function DelayedExit() {
  const id = useId();
  const [value, setValue] = useState<string | null>('2033-12-01');
  const [date, setDate] = useState(settings.defaultDate);
  return (
    <div
      id={id}
      data-displayed-date={date}
      onFocus={(event) => {
        const { dataset } = event.currentTarget;
        if (dataset.pendingDate && event.target.matches('input[aria-label="After"]')) {
          setDate(dataset.pendingDate);
          delete dataset.pendingDate;
        }
      }}
    >
      <Example name="Deferred month" result={value}>
        <MonthPicker
          ariaLabels={settings.ariaLabels}
          numberOfColumns={2}
          columnsToScroll={1}
          date={date}
          onDateChange={(next) => {
            document.getElementById(id)!.dataset.pendingDate = next;
          }}
          value={value}
          onChange={setValue}
        />
      </Example>
    </div>
  );
}
