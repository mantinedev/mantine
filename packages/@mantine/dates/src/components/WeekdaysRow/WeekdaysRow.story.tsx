import { WeekdaysRow, WeekdaysRowProps } from './WeekdaysRow';

export default { title: 'WeekdaysRow' };

function Wrapper(props: WeekdaysRowProps) {
  return (
    <table>
      <thead>
        <WeekdaysRow {...props} />
      </thead>
    </table>
  );
}

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <Wrapper />
    </div>
  );
}
