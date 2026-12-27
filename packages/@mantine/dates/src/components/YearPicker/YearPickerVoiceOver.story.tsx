import { useEffect, useId, useRef, useState } from 'react';
import { DirectionProvider } from '@mantine/core';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { DatesRangeValue } from '../../types';
import { YearPicker } from './YearPicker';

export default { title: 'VoiceOver/YearPicker' };

const settings = {
  defaultDate: '2032-02-01',
  ariaLabels: { previousDecade: 'Previous decade', nextDecade: 'Next decade' },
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

export function Decade() {
  const [value, setValue] = useState<string | null>('2032-01-01');
  return (
    <Example name="Starting year" result={value}>
      <YearPicker {...settings} allowDeselect value={value} onChange={setValue} />
    </Example>
  );
}

export function Multiple() {
  const [value, setValue] = useState(['2033-01-01']);
  return (
    <Example name="Grant years" result={value.join(', ')}>
      <YearPicker
        {...settings}
        type="multiple"
        minDate="2032-07-01"
        maxDate="2037-02-01"
        getYearControlProps={(year) => (year === '2033-01-01' ? { disabled: true } : {})}
        value={value}
        onChange={setValue}
      />
    </Example>
  );
}

export function Range() {
  const [value, setValue] = useState<DatesRangeValue<string>>(['2038-01-01', null]);
  return (
    <Example name="Contract years" result={value[0] && `${value[0]} to ${value[1] || 'pending'}`}>
      <YearPicker
        {...settings}
        type="range"
        minDate="2030-01-01"
        maxDate="2049-12-31"
        value={value}
        onChange={setValue}
      />
    </Example>
  );
}

export function EmptyDecade() {
  const [value, setValue] = useState<string | null>('2039-01-01');
  return (
    <Example name="Intake year" result={value}>
      <YearPicker
        {...settings}
        defaultValue="2039-01-01"
        getYearControlProps={(year) => (year.startsWith('204') ? { disabled: true } : {})}
        onChange={setValue}
      />
    </Example>
  );
}

function YearWindow({
  name,
  initialYear,
  columnsToScroll,
}: {
  name: string;
  initialYear: string;
  columnsToScroll?: number;
}) {
  const [value, setValue] = useState<string | null>(initialYear);
  return (
    <Example name={name} result={value}>
      <YearPicker
        {...settings}
        numberOfColumns={2}
        columnsToScroll={columnsToScroll}
        value={value}
        onChange={setValue}
      />
    </Example>
  );
}

export function FullWindowForward() {
  return <YearWindow name="Full window year" initialYear="2049-01-01" />;
}

export function OverlapForward() {
  return <YearWindow name="Following year" initialYear="2049-01-01" columnsToScroll={1} />;
}

export function OverlapBack() {
  return <YearWindow name="Preceding year" initialYear="2030-01-01" columnsToScroll={1} />;
}

export function EmptyLane() {
  const [value, setValue] = useState<string | null>('2038-01-01');
  return (
    <Example name="Limited year" result={value}>
      <YearPicker {...settings} maxDate="2041-12-31" value={value} onChange={setValue} />
    </Example>
  );
}

export function DelayedExit() {
  const id = useId();
  const [value, setValue] = useState<string | null>('2049-01-01');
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
      <Example name="Deferred year" result={value}>
        <YearPicker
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

export function MirroredRow() {
  const [value, setValue] = useState<string | null>('2031-01-01');
  return (
    <Example name="Mirrored year" result={value}>
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <div dir="rtl">
          <YearPicker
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

function PagingOwner({ mode }: { mode: 'direct' | 'loading' | 'exit' }) {
  const [date, setDate] = useState('2032-04-01');
  const [value, setValue] = useState<string | null>('2039-01-01');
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
      <Example name="Controlled year" result={value}>
        <div aria-busy={loading}>
          <YearPicker
            ariaLabels={settings.ariaLabels}
            date={date}
            onDateChange={request}
            value={value}
            onChange={setValue}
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
