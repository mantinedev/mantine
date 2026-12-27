import { useEffect, useId, useRef, useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { DatesRangeValue } from '../../types';
import { useCalendar } from '../Calendar';
import { DatesProvider } from '../DatesProvider';
import { WeekPicker } from './WeekPicker';

export default { title: 'VoiceOver/WeekPicker' };

const settings = {
  defaultDate: '2032-02-01',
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
        <DatesProvider settings={{ consistentWeeks: false }}>{children}</DatesProvider>
      </div>
      <output aria-label={`${name} result`}>{result || 'None'}</output>
      <input aria-label="After" readOnly />
    </>
  );
}

export function SundayStart() {
  const [value, setValue] = useState<string | null>('2032-02-08');
  return (
    <Example name="Duty week" result={value}>
      <WeekPicker
        {...settings}
        firstDayOfWeek={0}
        maxLevel="month"
        minDate="2032-02-01"
        maxDate="2032-02-29"
        defaultValue="2032-02-11"
        allowDeselect
        onChange={setValue}
      />
    </Example>
  );
}

export function Eligibility() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <Example name="Training week" result={value}>
      <WeekPicker
        {...settings}
        maxLevel="month"
        minDate="2032-02-04"
        maxDate="2032-02-25"
        getWeekControlProps={(start) => (start === '2032-02-09' ? { disabled: true } : {})}
        excludeDate={(date) => date >= '2032-02-16' && date <= '2032-02-22'}
        value={value}
        onChange={setValue}
      />
    </Example>
  );
}

export function ExcludedWeek() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <Example name="Dispatch week" result={value}>
      <WeekPicker
        {...settings}
        maxLevel="month"
        headerControlsOrder={['level']}
        excludeDate={(date) => date >= '2032-02-09' && date <= '2032-02-15'}
        getWeekControlProps={(start) => ({
          'aria-label': `Week of ${start}`,
          disabled: start === '2032-02-16' || start < '2032-02-01',
        })}
        onChange={setValue}
      />
    </Example>
  );
}

export function Multiple() {
  const [value, setValue] = useState(['2032-02-23']);
  return (
    <Example name="Work weeks" result={value.join(', ')}>
      <WeekPicker
        {...settings}
        type="multiple"
        maxLevel="month"
        minDate="2032-02-01"
        maxDate="2032-03-31"
        value={value}
        onChange={setValue}
      />
    </Example>
  );
}

export function Range() {
  const [value, setValue] = useState<DatesRangeValue<string>>([null, null]);
  return (
    <Example name="Leave weeks" result={value[0] && `${value[0]} to ${value[1] || 'pending'}`}>
      <WeekPicker
        {...settings}
        type="range"
        maxLevel="month"
        minDate="2032-02-02"
        maxDate="2032-02-29"
        value={value}
        onChange={setValue}
      />
    </Example>
  );
}

export function Levels() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <Example name="Billing week" result={value}>
      <WeekPicker
        {...settings}
        defaultLevel="decade"
        headerControlsOrder={['level']}
        presets={[{ label: 'Week containing February first', value: '2032-02-01' }]}
        value={value}
        onChange={setValue}
      />
    </Example>
  );
}

function PagingOwner({ mode }: { mode: 'direct' | 'loading' | 'exit' }) {
  const [date, setDate] = useState('2022-04-01');
  const [value, setValue] = useState<string | null>('2022-05-02');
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
  const controller = useCalendar({ date, onDateChange: request });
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
      <Example name="Controlled week" result={value}>
        <div aria-busy={loading}>
          <DatesProvider settings={{ consistentWeeks: true }}>
            <WeekPicker
              controller={controller}
              ariaLabels={settings.ariaLabels}
              maxLevel="month"
              value={value}
              onChange={setValue}
            />
          </DatesProvider>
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

export function ExitPage() {
  return <PagingOwner mode="exit" />;
}
