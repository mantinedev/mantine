import { Day } from './Day';

export default { title: 'Day' };

function dateToSting(date: Date) {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

const date = new Date(2024, 5, 2);

const dateString = dateToSting(date);

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <Day date={dateString} />
      <Day date={dateString} weekend />
      <Day date={dateString} outside />
      <Day date={dateString} selected />
      <Day date={dateString} selected weekend />
      <Day date={dateString} selected outside />
      <Day date={dateString} disabled />
      <Day date={dateString} renderDay={(date) => new Date(date).getFullYear()} />
    </div>
  );
}
