import { Calendar } from './Calendar';

export default { title: 'Calendar' };

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <Calendar attributes={{ day: { 'data-test-id': 'day' } }} />
    </div>
  );
}
