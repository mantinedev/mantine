import dayjs from 'dayjs';
import { useState } from 'react';
import {
  Badge,
  Button,
  Checkbox,
  Code,
  Divider,
  Group,
  Input,
  Popover,
  Select,
  SimpleGrid,
  Stack,
  Surface,
  Text,
  useMatches,
} from '@mantine/core';
import { Calendar, MaskedDateInput, useMaskedDateInput } from '@mantine/dates';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import {
  countWorkingDays,
  createTimeOffData,
  isBlackout,
  isWorkingDay,
  periodError,
  type HalfDay,
  type LeaveRequest,
  type LeaveType,
  type TimeOffData,
} from './time-off-data';
import classes from './TimeOffRequestForm.module.css';

type Period = [string | null, string | null];

interface Values {
  type: LeaveType | null;
  period: Period;
  halfDay: HalfDay;
  returnDate: string | null;
}

interface TimeOffRequestFormProps {
  data?: TimeOffData;
}

const formatDate = (date: string) => dayjs(date).format('MMM D, YYYY');

export function TimeOffRequestForm({ data: suppliedData }: TimeOffRequestFormProps) {
  const [generatedData] = useState(createTimeOffData);
  const data = suppliedData ?? generatedData;
  const [requests, setRequests] = useState(data.requests);
  const [balance, setBalance] = useState(data.balance);
  const currentData = { ...data, balance };
  const [result, setResult] = useState<{ request: LeaveRequest; requests: LeaveRequest[] } | null>(
    null
  );
  const [opened, setOpened] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(data.today);
  const [hovered, setHovered] = useState<string | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const columns = useMatches({ base: 1, md: 2 });

  const form = useForm<Values>({
    name: 'time-off-request',
    mode: 'controlled',
    initialValues: { type: null, period: [null, null], halfDay: 'none', returnDate: null },
    validate: {
      type: (value) => (value ? null : 'Choose a type of leave'),
      period: ([first, last], values) =>
        first && last
          ? periodError(values.type, first, last, requests, currentData, values.halfDay)
          : 'Choose a start and end date',
      returnDate: (value, values) =>
        values.type === 'sick' && dateController.hasValue() && !value
          ? 'Complete the return-to-work date or clear it'
          : values.type === 'sick' && value && values.period[1] && value <= values.period[1]
            ? 'Return-to-work date must be after the leave period'
            : null,
    },
  });
  const dateController = useMaskedDateInput({
    onChange: (value) => form.setFieldValue('returnDate', value),
  });

  const [first, last] = form.values.period;
  const periodIssue =
    first && last
      ? periodError(form.values.type, first, last, requests, currentData, form.values.halfDay)
      : null;
  const workingDays =
    first && last && !periodIssue
      ? countWorkingDays(first, last, data.holidays, form.values.halfDay)
      : null;
  const projectedBalance =
    workingDays !== null && form.values.type === 'vacation' ? balance - workingDays : balance;

  const dayDetails = (date: string) => {
    const away = data.absences.filter((absence) => date >= absence.first && date <= absence.last);
    const existing = requests.filter((request) => date >= request.first && date <= request.last);
    const items = [
      data.holidays[date] && `Public holiday: ${data.holidays[date]}`,
      !isWorkingDay(date, {}) && 'Weekend',
      isBlackout(date) && 'Quarter close: vacation unavailable',
      ...existing.map((request) => `Your ${request.status} ${request.type} request`),
      ...away.map((absence) => `${absence.name}: ${absence.type}`),
    ].filter(Boolean);
    return items.length ? items.join('; ') : 'No absences or restrictions';
  };

  const selectDay = (date: string) => {
    if (!first || last || date < first) {
      form.setFieldValue('period', [date, null]);
      form.clearFieldError('period');
      setHovered(null);
      setHint(dayDetails(date));
      return;
    }

    const error = periodError(
      form.values.type,
      first,
      date,
      requests,
      currentData,
      form.values.halfDay
    );
    if (error) {
      form.setFieldError('period', error);
      setHint(error);
      return;
    }

    form.setFieldValue('period', [first, date]);
    form.clearFieldError('period');
    setHovered(null);
    setOpened(false);
    setHint(null);
  };

  const submit = (values: Values) => {
    const [start, end] = values.period;
    if (!start || !end || !values.type) {
      return;
    }
    const request: LeaveRequest = {
      id: `REQ-${String(104 + requests.length - data.requests.length).padStart(3, '0')}`,
      type: values.type,
      first: start,
      last: end,
      halfDay: values.halfDay,
      returnDate: values.type === 'sick' ? values.returnDate : null,
      workingDays: countWorkingDays(start, end, data.holidays, values.halfDay),
      status: 'pending',
    };
    const updated = [...requests, request];
    setRequests(updated);
    if (values.type === 'vacation') {
      setBalance((remaining) => remaining - request.workingDays);
    }
    setResult({ request, requests: updated });
    notifications.show({
      title: 'Request submitted',
      message: `${formatDate(start)} – ${formatDate(end)}`,
    });
    form.setFieldValue('period', [null, null]);
    form.setFieldValue('returnDate', null);
    dateController.setValue(null);
  };

  return (
    <div className={classes.layout}>
      <form
        onSubmit={form.onSubmit(submit, (errors) => {
          const field = Object.keys(errors)[0];
          if (field === 'period') {
            document.getElementById('time-off-period')?.focus();
          } else if (field === 'returnDate') {
            document.querySelector<HTMLElement>('[aria-label="Return-to-work date"]')?.focus();
          } else if (field) {
            form.focusInput(field);
          }
        })}
        className={classes.form}
        noValidate
      >
        <Stack gap="lg">
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            <Select
              label="Type of leave"
              placeholder="Choose leave type"
              data={[
                { value: 'vacation', label: 'Vacation' },
                { value: 'unpaid', label: 'Unpaid leave' },
                { value: 'sick', label: 'Sick leave' },
              ]}
              withAsterisk
              {...form.getInputProps('type')}
              onChange={(value) => {
                form.setFieldValue('type', value as LeaveType | null);
                form.clearFieldError('type');
                form.clearFieldError('period');
                if (value !== 'sick') {
                  dateController.setValue(null);
                  form.setFieldValue('returnDate', null);
                }
              }}
            />
            <Input.Wrapper
              label="Period"
              withAsterisk
              withBlockChildren
              id="time-off-period"
              error={form.errors.period || periodIssue}
            >
              <Popover
                id="time-off-period"
                opened={opened}
                onChange={setOpened}
                position="bottom-start"
                middlewares={{ flip: { fallbackPlacements: ['top-start'] }, shift: true }}
                width={columns === 1 ? 300 : 'max-content'}
                shadow="sm"
                offset={8}
                trapFocus
                returnFocus
              >
                <Popover.Target>
                  <Input
                    component="button"
                    type="button"
                    id="time-off-period"
                    data-path="time-off-request-period"
                    aria-expanded={opened}
                    aria-haspopup="dialog"
                    aria-invalid={!!(form.errors.period || periodIssue)}
                    aria-describedby={
                      form.errors.period || periodIssue ? 'time-off-period-error' : undefined
                    }
                    onClick={() => setOpened((value) => !value)}
                    className={classes.periodInput}
                  >
                    {first && last ? (
                      `${formatDate(first)} – ${formatDate(last)}`
                    ) : first ? (
                      `${formatDate(first)} – Choose end date`
                    ) : (
                      <span className={classes.placeholder}>Choose start and end dates</span>
                    )}
                  </Input>
                </Popover.Target>
                <Popover.Dropdown className={classes.dropdown}>
                  <Calendar
                    date={visibleMonth}
                    onDateChange={setVisibleMonth}
                    ariaLabels={{
                      previousMonth: 'Previous month',
                      nextMonth: 'Next month',
                      previousYear: 'Previous year',
                      nextYear: 'Next year',
                      previousDecade: 'Previous decade',
                      nextDecade: 'Next decade',
                    }}
                    numberOfColumns={columns}
                    hideOutsideDates
                    withCellSpacing={false}
                    weekendDays={[]}
                    onMouseLeave={() => setHovered(null)}
                    classNames={{ day: classes.day }}
                    getDayAriaLabel={(date) =>
                      `${dayjs(date).format('dddd, MMMM D, YYYY')}. ${dayDetails(date)}`
                    }
                    renderDay={(date) => {
                      const count = data.absences.filter(
                        (absence) => date >= absence.first && date <= absence.last
                      ).length;
                      return (
                        <>
                          {dayjs(date).date()}
                          {count > 0 && (
                            <span className={classes.marks} aria-hidden="true">
                              {Array.from({ length: Math.min(count, 3) }, (_, index) => (
                                <i key={index} className={classes.mark} />
                              ))}
                            </span>
                          )}
                        </>
                      );
                    }}
                    getDayProps={(date) => {
                      const matching = requests.filter(
                        (request) => date >= request.first && date <= request.last
                      );
                      const existing =
                        matching.find((request) => request.status !== 'rejected') ?? matching[0];
                      const holiday = !!data.holidays[date];
                      const weekend = [0, 6].includes(dayjs(date).day());
                      const previewEnd =
                        !last && hovered && first && hovered > first ? hovered : null;
                      const inRange =
                        !!first &&
                        !!(last || previewEnd) &&
                        date >= first &&
                        date <= (last || previewEnd)!;
                      return {
                        selected: date === first || date === last,
                        inRange,
                        firstInRange: date === first,
                        lastInRange: date === (last || previewEnd),
                        'data-holiday': holiday || undefined,
                        'data-weekend': weekend || undefined,
                        'data-blackout': isBlackout(date) || undefined,
                        'data-request': existing?.status,
                        onClick: () => selectDay(date),
                        onMouseEnter: () => {
                          setHovered(date);
                          setHint(dayDetails(date));
                        },
                        onFocus: () => {
                          setHovered(date);
                          setHint(dayDetails(date));
                        },
                      };
                    }}
                  />
                  <div className={classes.legend} aria-label="Calendar legend">
                    <span>
                      <i className={classes.holidayLegend} /> Holiday
                    </span>
                    <span>
                      <i className={classes.weekendLegend} /> Weekend
                    </span>
                    <span>
                      <i className={classes.awayLegend} /> Teammate away
                    </span>
                    <span>
                      <i className={classes.blackoutLegend} /> Quarter close
                    </span>
                    <span>
                      <i className={classes.approvedLegend} /> Approved
                    </span>
                    <span>
                      <i className={classes.pendingLegend} /> Pending
                    </span>
                    <span>
                      <i className={classes.rejectedLegend} /> Rejected
                    </span>
                  </div>
                  <Text size="xs" className={classes.hint} aria-live="polite">
                    {hint || 'Focus a day to see holidays, teammates away and requests.'}
                  </Text>
                </Popover.Dropdown>
              </Popover>
            </Input.Wrapper>
          </SimpleGrid>

          <Input.Wrapper label="Half day" withBlockChildren>
            <Stack gap="xs">
              <Checkbox
                label="First day is a half day"
                checked={form.values.halfDay === 'first'}
                onChange={(event) =>
                  form.setFieldValue('halfDay', event.currentTarget.checked ? 'first' : 'none')
                }
              />
              <Checkbox
                label="Last day is a half day"
                checked={form.values.halfDay === 'last'}
                onChange={(event) =>
                  form.setFieldValue('halfDay', event.currentTarget.checked ? 'last' : 'none')
                }
              />
            </Stack>
          </Input.Wrapper>

          {form.values.type === 'sick' && (
            <MaskedDateInput
              label="Return-to-work date"
              dayPlaceholder="DD"
              monthPlaceholder="MM"
              yearPlaceholder="YYYY"
              controller={dateController}
              error={form.errors.returnDate}
            />
          )}

          <Divider />
          <div className={classes.summary}>
            <Group justify="space-between" gap="xs">
              <Text size="sm">Working days</Text>
              <Text size="sm">{workingDays === null ? '—' : workingDays}</Text>
            </Group>
            <Group justify="space-between" gap="xs">
              <Text size="sm">Vacation balance after request</Text>
              <Text size="sm" c="var(--mantine-color-bright)">
                {workingDays === null ? '—' : projectedBalance}
              </Text>
            </Group>
          </div>
          <Group justify="flex-end">
            <Button type="submit">Submit request</Button>
          </Group>
        </Stack>
      </form>

      <aside className={classes.aside} aria-label="Leave overview">
        <Surface withBorder p="lg">
          <Text size="sm" className={classes.sectionLabel}>
            Vacation balance
          </Text>
          <Group align="baseline" gap={6}>
            <Text className={classes.balance}>{balance}</Text>
            <Text size="sm">days left this year</Text>
          </Group>
          <Divider my="md" />
          <Text size="sm" className={classes.sectionLabel} mb="sm">
            Your requests
          </Text>
          <Stack gap="sm">
            {requests.map((request) => (
              <div key={request.id} className={classes.requestRow}>
                <div>
                  <Text size="sm">
                    {formatDate(request.first)} – {formatDate(request.last)}
                  </Text>
                  <Text size="xs">
                    {request.type === 'sick'
                      ? 'Sick leave'
                      : request.type === 'unpaid'
                        ? 'Unpaid leave'
                        : 'Vacation'}{' '}
                    · {request.workingDays}{' '}
                    {request.workingDays === 1 ? 'working day' : 'working days'}
                  </Text>
                </div>
                <Badge variant="default" size="sm">
                  {request.status}
                </Badge>
              </div>
            ))}
          </Stack>
        </Surface>
      </aside>

      {result && (
        <div className={classes.output}>
          <Input.Label labelElement="div" mb="xs">
            Submitted request JSON
          </Input.Label>
          <Code block>{JSON.stringify(result, null, 2)}</Code>
        </div>
      )}
    </div>
  );
}
