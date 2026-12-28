import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { DateInput } from './DateInput';

dayjs.extend(customParseFormat);

export default { title: 'DateInput' };

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 400 }}>
      <DateInput
        placeholder="Enter date"
        defaultValue="2022-04-11"
        allowDeselect
        popoverProps={{ opened: true }}
      />
    </div>
  );
}
