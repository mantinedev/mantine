import { useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { MiniCalendar, MiniCalendarProps } from './MiniCalendar';

export default { title: 'VoiceOver/MiniCalendar' };

function Example(props: MiniCalendarProps) {
  const [value, setValue] = useState('2032-02-29');
  return (
    <>
      <VoiceOverStart />
      <MiniCalendar
        value={value}
        onChange={setValue}
        defaultDate="2032-02-28"
        numberOfDays={3}
        {...props}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Defaults() {
  return <Example />;
}

export function Limits() {
  return (
    <Example
      minDate="2032-02-29"
      maxDate="2032-03-03"
      previousControlProps={{ 'aria-label': 'Prior dates' }}
      nextControlProps={{ 'aria-label': 'Later dates' }}
      getDayAriaLabel={(date) => `Visit ${date}`}
    />
  );
}

export function Custom() {
  return (
    <Example
      previousControlProps={{ children: 'Go back' }}
      nextControlProps={{ children: 'Go forward' }}
      getDayProps={(date) => ({ disabled: date === '2032-02-28' })}
    />
  );
}
