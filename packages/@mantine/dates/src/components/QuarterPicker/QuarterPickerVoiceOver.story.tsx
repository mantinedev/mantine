import { useId, useState } from 'react';
import { DirectionProvider } from '@mantine/core';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { DatesRangeValue } from '../../types';
import { QuarterPicker } from './QuarterPicker';

export default { title: 'VoiceOver/QuarterPicker' };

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
  const [value, setValue] = useState<string | null>('2032-07-01');
  return (
    <Example name="Budget quarter" result={value}>
      <QuarterPicker
        {...settings}
        headerControlsOrder={['level']}
        allowDeselect
        value={value}
        onChange={setValue}
      />
    </Example>
  );
}

export function Multiple() {
  const [value, setValue] = useState<string[]>([]);
  return (
    <Example name="Audit quarters" result={value.join(', ')}>
      <QuarterPicker
        {...settings}
        type="multiple"
        maxLevel="year"
        minDate="2032-02-20"
        maxDate="2032-08-10"
        getQuarterControlProps={(quarter) => (quarter === '2032-04-01' ? { disabled: true } : {})}
        value={value}
        onChange={setValue}
      />
    </Example>
  );
}

export function Range() {
  const [value, setValue] = useState<DatesRangeValue<string>>(['2033-04-01', null]);
  return (
    <Example name="Project quarters" result={value[0] && `${value[0]} to ${value[1] || 'pending'}`}>
      <QuarterPicker
        {...settings}
        type="range"
        numberOfColumns={2}
        maxLevel="year"
        minDate="2032-09-01"
        maxDate="2033-06-20"
        value={value}
        onChange={setValue}
      />
    </Example>
  );
}

export function Presets() {
  const [value, setValue] = useState<DatesRangeValue<string>>([null, null]);
  return (
    <Example name="Report quarters" result={value[0] && `${value[0]} to ${value[1] || 'pending'}`}>
      <QuarterPicker
        {...settings}
        type="range"
        defaultLevel="decade"
        headerControlsOrder={['level']}
        presets={[{ label: 'First three quarters', value: ['2032-02-29', '2032-08-19'] }]}
        onChange={setValue}
      />
    </Example>
  );
}

export function FixedYear() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <Example name="Fixed year quarter" result={value}>
      <QuarterPicker
        date="2032-02-01"
        withNativeLevelSelect
        yearsSelectRange={[2031, 2033]}
        headerControlsOrder={['level']}
        ariaLabels={{ yearLevelControl: 'Fixed year' }}
        onChange={setValue}
      />
    </Example>
  );
}

export function MirroredRow() {
  const [value, setValue] = useState<string | null>('2032-04-01');
  return (
    <Example name="Mirrored quarter" result={value}>
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <div dir="rtl">
          <QuarterPicker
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
  const [value, setValue] = useState<string | null>('2033-10-01');
  return (
    <Example name="Following quarter" result={value}>
      <QuarterPicker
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
  const [value, setValue] = useState<string | null>('2033-10-01');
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
      <Example name="Deferred quarter" result={value}>
        <QuarterPicker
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
