import { renderWithAct, screen, userEvent } from '@mantine-tests/core';
import {
  DateInput,
  DatePickerInput,
  DateTimePicker,
  MaskedDateInput,
  MonthPickerInput,
  QuarterPickerInput,
  TimeInput,
  TimePicker,
  WeekPickerInput,
  YearPickerInput,
} from './index';

describe('native form submission', () => {
  it('submits an empty value after clearing an uncontrolled range', async () => {
    const { container } = await renderWithAct(
      <form>
        <DatePickerInput
          name="stay"
          type="range"
          defaultValue={['2025-05-12', '2025-05-16']}
          clearable
          clearButtonProps={{ 'aria-label': 'Clear dates' }}
        />
      </form>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Clear dates' }));
    expect(new FormData(container.querySelector('form')!).get('stay')).toBe('');
  });

  it.each<[string, React.ReactNode, string]>([
    [
      'DateInput',
      <DateInput
        name="field"
        label="Birthday"
        valueFormat="DD/MM/YYYY"
        defaultValue="2025-05-12"
      />,
      '2025-05-12',
    ],
    [
      'MaskedDateInput',
      <MaskedDateInput name="field" label="Birthday" defaultValue="2025-05-12" />,
      '2025-05-12',
    ],
    [
      'DatePickerInput',
      <DatePickerInput
        name="field"
        label="Stay"
        type="range"
        defaultValue={['2025-05-12', '2025-05-16']}
      />,
      '2025-05-12 – 2025-05-16',
    ],
    [
      'DateTimePicker',
      <DateTimePicker name="field" label="Meeting" defaultValue="2025-05-12 14:30:00" />,
      '2025-05-12 14:30:00',
    ],
    [
      'WeekPickerInput',
      <WeekPickerInput name="field" label="Week" defaultValue="2025-05-12" />,
      '2025-05-12',
    ],
    [
      'MonthPickerInput',
      <MonthPickerInput name="field" label="Month" defaultValue="2025-05-01" />,
      '2025-05-01',
    ],
    [
      'QuarterPickerInput',
      <QuarterPickerInput name="field" label="Quarter" defaultValue="2025-04-01" />,
      '2025-04-01',
    ],
    [
      'YearPickerInput',
      <YearPickerInput name="field" label="Year" defaultValue="2025-01-01" />,
      '2025-01-01',
    ],
    ['TimeInput', <TimeInput name="field" label="Alarm" defaultValue="14:30" />, '14:30'],
    [
      'TimePicker',
      <TimePicker name="field" label="Alarm" format="12h" defaultValue="14:30" />,
      '14:30',
    ],
  ])('%s submits its uncontrolled value under the supplied name', async (_, field, expected) => {
    const { container } = await renderWithAct(<form>{field}</form>);
    const data = new FormData(container.querySelector('form')!);
    expect(data.get('field')).toEqual(expected);
  });
});
