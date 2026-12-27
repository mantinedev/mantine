import 'dayjs/locale/fr';
import { useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { DatesProvider } from '../DatesProvider';
import { Calendar, CalendarProps } from './Calendar';

export default { title: 'VoiceOver/Calendar' };

const labels = {
  previousMonth: 'Earlier month',
  nextMonth: 'Later month',
  previousYear: 'Earlier year',
  nextYear: 'Later year',
  previousDecade: 'Earlier decade',
  nextDecade: 'Later decade',
};

function Example(props: CalendarProps) {
  return (
    <>
      <VoiceOverStart />
      <Calendar defaultDate="2032-02-01" hideOutsideDates ariaLabels={labels} {...props} />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Defaults() {
  return <Example hideOutsideDates={false} ariaLabels={undefined} />;
}

export function Levels() {
  return <Example />;
}

export function Bounds() {
  const [value, setValue] = useState('2032-02-27');
  return (
    <Example
      minDate="2032-02-19"
      maxDate="2032-02-29"
      maxLevel="month"
      excludeDate={(date) => date === '2032-02-28'}
      getDayProps={(date) => ({ selected: date === value, onClick: () => setValue(date) })}
    />
  );
}

export function Empty() {
  return <Example excludeDate={() => true} maxLevel="month" hideWeekdays />;
}

export function Columns() {
  return (
    <Example
      numberOfColumns={2}
      hideOutsideDates={false}
      getDayProps={(date) => ({ selected: date === '2032-02-29' })}
    />
  );
}

export function Native() {
  return <Example withNativeLevelSelect yearsSelectRange={[2031, 2034]} />;
}

export function LocalizedSelects() {
  return (
    <DatesProvider settings={{ locale: 'fr' }}>
      <div lang="fr">
        <Example
          withNativeLevelSelect
          yearsSelectRange={[2031, 2034]}
          previousLabel="Période précédente"
          nextLabel="Période suivante"
          ariaLabels={{ monthLevelControl: 'Période', nextMonth: 'Mois suivant' }}
        />
      </div>
    </DatesProvider>
  );
}

export function StaticMonth() {
  return <Example static maxLevel="month" withWeekNumbers />;
}

export function Today() {
  return <Example defaultDate={undefined} enableKeyboardNavigation={false} />;
}

export function Boundary() {
  return <Example minDate="2032-01-01" maxDate="2032-03-31" />;
}
