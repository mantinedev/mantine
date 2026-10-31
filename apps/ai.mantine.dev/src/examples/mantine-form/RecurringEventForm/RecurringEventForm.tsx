import dayjs from 'dayjs';
import { useRef, useState } from 'react';
import { Alert, Anchor, Button, Group, List, ScrollArea, Stack, Title } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { EventFields } from './EventFields';
import { OccurrencePreview } from './OccurrencePreview';
import {
  getUpcomingOccurrences,
  localDate,
  serializeEvent,
  TIMEZONES,
  weekdayOf,
} from './recurrence';
import { RecurrenceFields } from './RecurrenceFields';
import type { EventValues, Repeat } from './types';
import { ERROR_LABELS, validateEvent } from './validation';
import classes from './RecurringEventForm.module.css';

export function RecurringEventForm() {
  const [submitted, setSubmitted] = useState<ReturnType<typeof serializeEvent> | null>(null);
  const endEdited = useRef(false);
  const weekdaysEdited = useRef(false);
  const savedTimes = useRef({ start: '09:00:00', end: '10:00:00' });
  const browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const form = useForm<EventValues>({
    name: 'recurring-event',
    initialValues: {
      title: '',
      description: '',
      start: null,
      end: null,
      allDay: false,
      timezone: TIMEZONES.some((option) => option.value === browserTimezone)
        ? browserTimezone
        : 'UTC',
      location: '',
      repeat: 'none',
      interval: 1,
      weekdays: [],
      monthlyBy: 'date',
      ends: 'never',
      count: 10,
      until: null,
      exceptions: [],
    },
    validate: validateEvent,
  });

  function focusField(path: string) {
    const node = form.getInputNode(path);
    const input = node?.matches('input, button') ? node : node?.querySelector('input, button');
    (input as HTMLElement | null)?.focus();
  }

  function changeStart(value: string | null) {
    const previous = form.getValues();
    form.setFieldValue('start', value);
    if (value && !endEdited.current) {
      form.setFieldValue(
        'end',
        previous.allDay ? value : dayjs(value).add(1, 'hour').format('YYYY-MM-DD HH:mm:ss')
      );
    }
    if (value && !weekdaysEdited.current) {
      form.setFieldValue('weekdays', [weekdayOf(value)]);
    }
  }

  function changeAllDay(checked: boolean) {
    const { start, end } = form.getValues();
    if (checked) {
      savedTimes.current = {
        start: start?.slice(11) || '09:00:00',
        end: end?.slice(11) || '10:00:00',
      };
    }
    form.setValues({
      allDay: checked,
      start: start ? (checked ? localDate(start) : `${start} ${savedTimes.current.start}`) : null,
      end: end ? (checked ? localDate(end) : `${end} ${savedTimes.current.end}`) : null,
    });
  }

  function changeRepeat(value: Repeat) {
    form.setFieldValue('repeat', value);
    form.clearFieldError('weekdays');
    if (value === 'none') {
      form.clearFieldError('interval');
      form.clearFieldError('count');
      form.clearFieldError('until');
      form.clearFieldError('exceptions');
    }
    if (value === 'weekly' && !weekdaysEdited.current && form.getValues().start) {
      form.setFieldValue('weekdays', [weekdayOf(form.getValues().start!)]);
    }
  }

  const entries = Object.entries(form.errors);

  return (
    <Stack gap="xl">
      <Title order={2}>Create recurring event</Title>
      <form
        onSubmit={form.onSubmit(
          (values) => {
            const event = serializeEvent(values);
            setSubmitted(event);
            notifications.show({
              title: 'Event created',
              message: `${event.title} · ${getUpcomingOccurrences(values, 1)[0]?.date ?? 'No occurrences'}`,
            });
          },
          (errors) => focusField(Object.keys(errors)[0])
        )}
      >
        <Stack gap="xl">
          {entries.length > 0 && (
            <Alert color="red" title="There is a problem">
              <List size="sm">
                {entries.map(([path, error]) => (
                  <List.Item key={path}>
                    <Anchor
                      component="button"
                      type="button"
                      c="red"
                      onClick={() => focusField(path)}
                    >
                      {ERROR_LABELS[path] ?? path}
                    </Anchor>
                    : {error}
                  </List.Item>
                ))}
              </List>
            </Alert>
          )}
          <EventFields
            form={form}
            onStartChange={changeStart}
            onEndChange={(value) => {
              endEdited.current = true;
              form.setFieldValue('end', value);
            }}
            onAllDayChange={changeAllDay}
          />
          <RecurrenceFields
            form={form}
            onRepeatChange={changeRepeat}
            onEndsChange={(value) => {
              form.setFieldValue('ends', value);
              if (value !== 'after') {
                form.clearFieldError('count');
              }
              if (value !== 'on') {
                form.clearFieldError('until');
              }
            }}
            onWeekdaysChange={(value) => {
              weekdaysEdited.current = true;
              form.setFieldValue('weekdays', value);
            }}
          />
          <OccurrencePreview form={form} />
          <Group justify="flex-end">
            <Button type="submit" loading={form.submitting}>
              Create event
            </Button>
          </Group>
        </Stack>
      </form>
      {submitted && (
        <Stack gap="xs" aria-label="Event JSON">
          <Title order={3} size="h4">
            Event JSON
          </Title>
          <ScrollArea type="auto">
            <pre className={classes.json}>{JSON.stringify(submitted, null, 2)}</pre>
          </ScrollArea>
        </Stack>
      )}
    </Stack>
  );
}
