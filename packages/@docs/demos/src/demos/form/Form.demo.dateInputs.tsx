/* oxlint-disable no-console */
import { Button, Group } from '@mantine/core';
import {
  Calendar,
  DateInput,
  DatePicker,
  DatePickerInput,
  DateTimePicker,
  InlineDateTimePicker,
  MaskedDateInput,
  MiniCalendar,
  MonthPicker,
  MonthPickerInput,
  QuarterPicker,
  QuarterPickerInput,
  TimeGrid,
  TimeInput,
  TimePicker,
  WeekPicker,
  WeekPickerInput,
  YearPicker,
  YearPickerInput,
} from '@mantine/dates';
import { useForm } from '@mantine/form';
import { MantineDemo } from '@mantinex/demo';

function getPickerDemo(Component: React.FC<any>, field: string, label?: string): MantineDemo {
  const name = Component.displayName!.replace('@mantine/dates/', '');
  const code = `
import { Button, Group } from '@mantine/core';
import { ${name} } from '@mantine/dates';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: { ${field}: ${field === 'time' ? "''" : 'null as string | null'} },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <${name}${label ? ` label="${label}"` : ''} {...form.getInputProps('${field}')} />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

  function Demo() {
    const form = useForm({
      initialValues: { [field]: field === 'time' ? '' : null },
    });

    return (
      <form onSubmit={form.onSubmit((values) => console.log(values))}>
        <Component label={label} {...form.getInputProps(field)} />

        <Group mt="md">
          <Button type="submit">Submit</Button>
        </Group>
      </form>
    );
  }

  return { type: 'code', component: Demo, code };
}

export const dateInput = getPickerDemo(DateInput, 'date', 'Date');
export const datePicker = getPickerDemo(DatePicker, 'date');
export const datePickerInput = getPickerDemo(DatePickerInput, 'date', 'Date');
export const dateTimePicker = getPickerDemo(DateTimePicker, 'dateTime', 'Date and time');
export const maskedDateInput = getPickerDemo(MaskedDateInput, 'date', 'Date');
export const monthPicker = getPickerDemo(MonthPicker, 'month');
export const monthPickerInput = getPickerDemo(MonthPickerInput, 'month', 'Month');
export const quarterPicker = getPickerDemo(QuarterPicker, 'quarter');
export const quarterPickerInput = getPickerDemo(QuarterPickerInput, 'quarter', 'Quarter');
export const timeInput = getPickerDemo(TimeInput, 'time', 'Time');
export const timePicker = getPickerDemo(TimePicker, 'time', 'Time');
export const weekPicker = getPickerDemo(WeekPicker, 'week');
export const weekPickerInput = getPickerDemo(WeekPickerInput, 'week', 'Week');
export const yearPicker = getPickerDemo(YearPicker, 'year');
export const yearPickerInput = getPickerDemo(YearPickerInput, 'year', 'Year');

const codeCalendar = `
import { Button, Group } from '@mantine/core';
import { Calendar } from '@mantine/dates';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    mode: 'controlled',
    initialValues: { date: null as string | null },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Calendar
        getDayProps={(date) => ({
          selected: date === form.values.date,
          onClick: () => form.setFieldValue('date', date),
        })}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoCalendar() {
  const form = useForm({
    mode: 'controlled',
    initialValues: { date: null as string | null },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <Calendar
        getDayProps={(date) => ({
          selected: date === form.values.date,
          onClick: () => form.setFieldValue('date', date),
        })}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const calendar: MantineDemo = {
  type: 'code',
  component: DemoCalendar,
  code: codeCalendar,
};

const codeInlineDateTimePicker = `
import { InlineDateTimePicker } from '@mantine/dates';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: { dateTime: null as string | null },
  });
  const handleSubmit = form.onSubmit((values) => console.log(values));

  return (
    <form onSubmit={handleSubmit}>
      <InlineDateTimePicker
        submitButtonLabel="Submit"
        onSubmit={handleSubmit}
        {...form.getInputProps('dateTime')}
      />
    </form>
  );
}
`;

function DemoInlineDateTimePicker() {
  const form = useForm({
    initialValues: { dateTime: null as string | null },
  });
  const handleSubmit = form.onSubmit((values) => console.log(values));

  return (
    <form onSubmit={handleSubmit}>
      <InlineDateTimePicker
        submitButtonLabel="Submit"
        onSubmit={handleSubmit}
        {...form.getInputProps('dateTime')}
      />
    </form>
  );
}

export const inlineDateTimePicker: MantineDemo = {
  type: 'code',
  component: DemoInlineDateTimePicker,
  code: codeInlineDateTimePicker,
};

const codeMiniCalendar = `
import { Button, Group } from '@mantine/core';
import { MiniCalendar } from '@mantine/dates';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    mode: 'controlled',
    initialValues: { date: null as string | null },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <MiniCalendar numberOfDays={5} {...form.getInputProps('date')} />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoMiniCalendar() {
  const form = useForm({
    mode: 'controlled',
    initialValues: { date: null as string | null },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <MiniCalendar numberOfDays={5} {...form.getInputProps('date')} />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const miniCalendar: MantineDemo = {
  type: 'code',
  component: DemoMiniCalendar,
  code: codeMiniCalendar,
};

const codeTimeGrid = `
import { Button, Group } from '@mantine/core';
import { TimeGrid } from '@mantine/dates';
import { useForm } from '@mantine/form';

function Demo() {
  const form = useForm({
    initialValues: { time: null as string | null },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <TimeGrid
        data={['09:00', '09:30', '10:00', '10:30', '11:00', '11:30']}
        {...form.getInputProps('time')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoTimeGrid() {
  const form = useForm({
    initialValues: { time: null as string | null },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <TimeGrid
        data={['09:00', '09:30', '10:00', '10:30', '11:00', '11:30']}
        {...form.getInputProps('time')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const timeGrid: MantineDemo = {
  type: 'code',
  component: DemoTimeGrid,
  code: codeTimeGrid,
};
