import dayjs from 'dayjs';
import { DatePickerInput } from './DatePickerInput';

export default { title: 'DatePickerInput' };

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 400 }}>
      <DatePickerInput
        placeholder="Date picker input"
        onDropdownClose={() => console.log('Dropdown closed')}
        presets={[
          { value: null, label: 'Clear' },
          { value: dayjs().subtract(1, 'day').format('YYYY-MM-DD'), label: 'Yesterday' },
          { value: dayjs().format('YYYY-MM-DD'), label: 'Today' },
          { value: dayjs().add(1, 'day').format('YYYY-MM-DD'), label: 'Tomorrow' },
          { value: dayjs().add(1, 'month').format('YYYY-MM-DD'), label: 'Next month' },
          { value: dayjs().add(1, 'year').format('YYYY-MM-DD'), label: 'Next year' },
          { value: dayjs().subtract(1, 'month').format('YYYY-MM-DD'), label: 'Last month' },
          { value: dayjs().subtract(1, 'year').format('YYYY-MM-DD'), label: 'Last year' },
        ]}
      />
    </div>
  );
}
