import { useEffect, useId, useRef, useState } from 'react';
import { DirectionProvider } from '@mantine/core';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { DatesRangeValue } from '../../types';
import { DatePicker } from './DatePicker';

export default { title: 'VoiceOver/DatePicker' };

const settings = {
  defaultDate: '2032-02-01',
  hideOutsideDates: true,
  ariaLabels: {
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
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

export function LeapDay() {
  const [value, setValue] = useState<string | null>('2032-02-29');
  return (
    <Example name="Arrival date" result={value}>
      <DatePicker
        {...settings}
        maxLevel="month"
        minDate="2032-02-27"
        maxDate="2032-03-04"
        excludeDate={(date) => date === '2032-02-28'}
        allowDeselect
        value={value}
        onChange={setValue}
      />
    </Example>
  );
}

export function Range() {
  const [value, setValue] = useState<DatesRangeValue<string>>(['2032-02-12', null]);
  return (
    <Example name="Travel dates" result={value[0] && `${value[0]} to ${value[1] || 'pending'}`}>
      <DatePicker
        {...settings}
        type="range"
        minDate="2032-02-10"
        maxDate="2032-02-18"
        maxLevel="month"
        enableKeyboardNavigation={false}
        value={value}
        onChange={setValue}
      />
    </Example>
  );
}

export function Multiple() {
  const [value, setValue] = useState<string[]>([]);
  return (
    <Example name="Visit dates" result={value.join(', ')}>
      <DatePicker
        {...settings}
        type="multiple"
        numberOfColumns={2}
        maxLevel="month"
        minDate="2032-02-26"
        maxDate="2032-03-02"
        getDayProps={(date) => (date === '2032-02-27' ? { disabled: true } : {})}
        value={value}
        onChange={setValue}
      />
    </Example>
  );
}

export function Levels() {
  const [value, setValue] = useState<string | null>('2032-02-29');
  return (
    <Example name="Departure date" result={value}>
      <DatePicker {...settings} defaultValue="2032-02-29" onChange={setValue} />
    </Example>
  );
}

export function Presets() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <Example name="Delivery date" result={value}>
      <DatePicker
        {...settings}
        defaultDate="2032-03-01"
        defaultLevel="year"
        headerControlsOrder={['level']}
        excludeDate={(date) => date === '2032-02-28'}
        presets={[
          { label: 'Leap day', value: '2032-02-29' },
          { label: 'Clear date', value: null },
          { label: 'Closed day', value: '2032-02-28' },
        ]}
        value={value}
        onChange={setValue}
      />
    </Example>
  );
}

export function Unavailable() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <Example name="Open date" result={value}>
      <DatePicker
        {...settings}
        maxLevel="month"
        minDate="2032-02-01"
        maxDate="2032-04-30"
        excludeDate={(date) => date.startsWith('2032-02')}
        onChange={setValue}
      />
    </Example>
  );
}

export function MirroredRow() {
  const [value, setValue] = useState<string | null>('2032-02-11');
  return (
    <Example name="Mirrored day" result={value}>
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <div dir="rtl">
          <DatePicker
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
  const [value, setValue] = useState<string | null>('2032-03-31');
  return (
    <Example name="Following day" result={value}>
      <DatePicker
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
  const [value, setValue] = useState<string | null>('2032-03-31');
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
      <Example name="Deferred day" result={value}>
        <DatePicker
          ariaLabels={settings.ariaLabels}
          hideOutsideDates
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

function PagingOwner({ mode }: { mode: 'direct' | 'loading' | 'exit' }) {
  const [date, setDate] = useState('2032-04-01');
  const [value, setValue] = useState<string | null>('2032-04-30');
  const [loading, setLoading] = useState(false);
  const next = useRef<string | null>(null);
  const owner = useRef<HTMLDivElement>(null);
  const release = () => {
    if (next.current) {
      setDate(next.current);
      next.current = null;
      setLoading(false);
    }
  };
  const request = (newDate: string) => {
    owner.current!.dataset.request = newDate;
    next.current = newDate;
    if (mode === 'direct') {
      release();
    } else if (mode === 'loading') {
      setLoading(true);
    }
  };
  useEffect(() => {
    if (loading) {
      owner.current!.dataset.interim = date;
      release();
    }
  }, [loading, date]);
  return (
    <div
      ref={owner}
      data-owner-mode={mode}
      data-page={date}
      onFocus={(event) => {
        if (mode === 'exit' && event.target.getAttribute('aria-label') === 'After') {
          release();
        }
      }}
    >
      <Example name="Controlled day" result={value}>
        <div aria-busy={loading}>
          <DatePicker
            ariaLabels={settings.ariaLabels}
            date={date}
            onDateChange={request}
            value={value}
            onChange={setValue}
            hideOutsideDates
          />
        </div>
      </Example>
    </div>
  );
}

export function DirectPage() {
  return <PagingOwner mode="direct" />;
}

export function LoadingPage() {
  return <PagingOwner mode="loading" />;
}
