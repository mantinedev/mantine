import { useState } from 'react';
import { MonthYearSelect } from './MonthYearSelect';

export default { title: 'schedule/MonthYearSelect' };

export function Usage() {
  const [year, setYear] = useState(2025);
  const [month, setMonth] = useState(10);

  return (
    <div style={{ padding: 40 }}>
      <MonthYearSelect
        yearValue={year}
        monthValue={month}
        onYearChange={setYear}
        onMonthChange={setMonth}
      />
    </div>
  );
}
