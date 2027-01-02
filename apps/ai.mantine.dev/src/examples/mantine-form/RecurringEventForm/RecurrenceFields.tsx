import { Checkbox, Fieldset, Group, NumberInput, Radio, Select, Stack, Text } from '@mantine/core';
import { DatePickerInput, MaskedDateInput } from '@mantine/dates';
import {
  isExceptionInSeries,
  localDate,
  monthlyDescription,
  repeatUnit,
  WEEKDAYS,
} from './recurrence';
import type { Ends, EventForm, Repeat } from './types';

const REPEATS = [
  { value: 'none', label: 'Does not repeat' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
];

interface RecurrenceFieldsProps {
  form: EventForm;
  onRepeatChange: (repeat: Repeat) => void;
  onEndsChange: (ends: Ends) => void;
  onWeekdaysChange: (weekdays: string[]) => void;
}

export function RecurrenceFields({
  form,
  onRepeatChange,
  onEndsChange,
  onWeekdaysChange,
}: RecurrenceFieldsProps) {
  const repeat = form.useWatchValue('repeat');
  const interval = form.useWatchValue('interval');
  const start = form.useWatchValue('start');
  const ends = form.useWatchValue('ends');
  const dates = form.useWatchValue('exceptions');

  return (
    <Fieldset legend="Recurrence">
      <Stack gap="md">
        <Stack gap="xs">
          <Select
            label="Repeat"
            placeholder="Repeat"
            data={REPEATS}
            allowDeselect={false}
            value={repeat}
            onChange={(value) => onRepeatChange((value ?? 'none') as Repeat)}
          />
          {repeat !== 'none' && (
            <NumberInput
              label="Repeat every"
              placeholder="1"
              hideControls
              allowDecimal={false}
              allowNegative={false}
              min={1}
              max={99}
              suffix={` ${repeatUnit(repeat, interval)}`}
              {...form.getInputProps('interval')}
            />
          )}
        </Stack>
        {repeat === 'weekly' && (
          <Checkbox.Group
            label="Weekdays"
            description="Days the event repeats"
            withAsterisk
            {...form.getInputProps('weekdays')}
            onChange={onWeekdaysChange}
          >
            <Group mt="xs" gap="sm">
              {WEEKDAYS.map((day) => (
                <Checkbox key={day.value} value={day.value} label={day.label} />
              ))}
            </Group>
          </Checkbox.Group>
        )}
        {repeat === 'monthly' && (
          <Radio.Group label="Repeat on" {...form.getInputProps('monthlyBy')}>
            <Stack gap="xs" mt="xs">
              <Radio
                value="date"
                label={`Day ${start ? Number(localDate(start).slice(8)) : 'of month'}`}
              />
              <Radio
                value="weekday"
                label={start ? monthlyDescription(start) : 'Same weekday of month'}
              />
            </Stack>
          </Radio.Group>
        )}
        {repeat !== 'none' && (
          <Stack gap="xs">
            <Select
              label="Ends"
              placeholder="Ends"
              data={[
                { value: 'never', label: 'Never' },
                { value: 'after', label: 'After a number of occurrences' },
                { value: 'on', label: 'On a date' },
              ]}
              allowDeselect={false}
              {...form.getInputProps('ends')}
              onChange={(value) => onEndsChange((value ?? 'never') as Ends)}
            />
            {ends === 'after' && (
              <NumberInput
                label="Occurrences"
                placeholder="12"
                hideControls
                allowDecimal={false}
                allowNegative={false}
                min={1}
                max={500}
                {...form.getInputProps('count')}
              />
            )}
            {ends === 'on' && (
              <MaskedDateInput
                label="Ends on"
                dayPlaceholder="DD"
                monthPlaceholder="MM"
                yearPlaceholder="YYYY"
                minDate={start ? new Date(localDate(start)) : undefined}
                {...form.getInputProps('until')}
              />
            )}
          </Stack>
        )}
        {repeat !== 'none' && (
          <DatePickerInput
            type="multiple"
            valueDisplay="pills"
            label="Exceptions"
            placeholder="Select dates to skip"
            description="Dates skipped in the series"
            minDate={start ? new Date(localDate(start)) : undefined}
            excludeDate={(date) => !isExceptionInSeries(form.getValues(), date)}
            valueFormat="MMMM D, YYYY"
            {...form.getInputProps('exceptions')}
            value={dates}
          />
        )}
        {repeat === 'none' && <Text size="sm">This event happens once.</Text>}
      </Stack>
    </Fieldset>
  );
}
