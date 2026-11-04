import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import {
  Badge,
  Button,
  Code,
  Divider,
  Group,
  Input,
  Radio,
  Stack,
  Surface,
  Text,
} from '@mantine/core';
import { Calendar } from '@mantine/dates';
import { notifications } from '@mantine/notifications';
import { MoonMark } from './MoonMark';
import {
  createObservatory,
  eachNight,
  getRun,
  nightRestriction,
  remainingQuota,
  type NightRequest,
  type Observatory,
} from './observatory';
import classes from './NightBooking.module.css';

const formatDate = (date: string) => dayjs(date).format('ddd, MMM D');

interface NightBookingProps {
  data?: Observatory;
}

export function NightBooking({ data: suppliedData }: NightBookingProps) {
  const [generatedData] = useState(createObservatory);
  const data = suppliedData ?? generatedData;
  const myProposals = data.proposals.filter((proposal) => proposal.pi === 'Dr. Mira Chen');
  const [requests, setRequests] = useState(data.requests);
  const [proposalCode, setProposalCode] = useState<string | null>(myProposals[0]?.code ?? null);
  const [first, setFirst] = useState<string | null>(null);
  const [last, setLast] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [hint, setHint] = useState<{ title: string; detail: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [month, setMonth] = useState(data.today);
  const [submitted, setSubmitted] = useState<{
    request: NightRequest & { nights: number; darknessHours: number };
    remainingQuota: { proposal: string; before: number; after: number };
  } | null>(null);

  const proposal = myProposals.find((item) => item.code === proposalCode) ?? null;
  const remaining = proposal ? remainingQuota(proposal, requests) : 0;
  const nights = useMemo(() => {
    const indexed = Object.fromEntries(
      Object.entries(data.nights).map(([date, night]) => [date, { ...night, request: undefined }])
    ) as Observatory['nights'];
    for (const request of requests) {
      for (const date of eachNight(request.first, request.last)) {
        if (indexed[date]) {
          indexed[date].request = request;
        }
      }
    }
    return indexed;
  }, [data.nights, requests]);
  const liveData = useMemo(() => ({ ...data, nights }), [data, nights]);
  const pickingLast = first !== null && last === null;
  const validEnds = useMemo(() => {
    const dates = new Set<string>();
    if (first && proposal) {
      for (let offset = 0; offset < remaining; offset += 1) {
        const date = dayjs(first).add(offset, 'day').format('YYYY-MM-DD');
        if (!getRun(liveData, proposal, requests, first, date)) {
          break;
        }
        dates.add(date);
      }
    }
    return dates;
  }, [first, proposal, remaining, liveData, requests]);

  const canStart = (date: string) =>
    Boolean(
      proposal && remaining > 0 && date >= data.today && !nightRestriction(nights[date], proposal)
    );
  const previewRun = (date: string) =>
    first && proposal ? getRun(liveData, proposal, requests, first, date) : null;
  const canEnd = (date: string) => pickingLast && validEnds.has(date);
  const visibleLast = pickingLast && hovered && canEnd(hovered) ? hovered : last;
  const visibleRun = first && visibleLast && proposal ? previewRun(visibleLast) : null;
  const confirmedRun = first && last && proposal ? previewRun(last) : null;

  const showHint = (date: string) => {
    const night = nights[date];
    if (!night) {
      setHint(null);
      return;
    }
    const restriction =
      nightRestriction(night, proposal) ??
      (night.bright && proposal?.instrument !== 'spectrograph'
        ? 'Bright night: spectrograph only'
        : null);
    setHint({
      title: `${formatDate(date)}${restriction ? `: ${restriction}` : ''}`,
      detail: `${night.moonName}, ${Math.round(night.illumination * 100)}% · sunset ${night.sunset} · dark ${night.dusk}–${night.dawn}`,
    });
  };

  const selectNight = (date: string) => {
    showHint(date);
    if (date < data.today || !nights[date]) {
      return;
    }
    if (!proposal) {
      setError('Choose a proposal before selecting nights');
      return;
    }
    if (remaining <= 0) {
      setError('No nights remain in this proposal’s quota');
      return;
    }
    if (nightRestriction(nights[date], proposal)) {
      return;
    }
    if (pickingLast && canEnd(date)) {
      setLast(date);
      setHovered(null);
      setError(null);
      setSubmitted(null);
      return;
    }
    if (canStart(date)) {
      setError(
        pickingLast && first && date > first
          ? `That run crosses an unavailable night or exceeds the ${remaining}-night quota; choose a new first night`
          : null
      );
      setFirst(date);
      setLast(null);
      setHovered(null);
      setSubmitted(null);
    }
  };

  const submit = () => {
    if (!proposal) {
      setError('Choose a proposal before requesting nights');
      return;
    }
    if (!first || !last || !confirmedRun) {
      setError('Choose the first and last night of the run');
      return;
    }
    const request = {
      id: `REQ-${String(requests.length + 1).padStart(3, '0')}`,
      proposal: proposal.code,
      first,
      last,
      nights: confirmedRun.nights,
      darknessHours: confirmedRun.darknessHours,
      status: 'pending' as const,
    };
    setRequests((current) => [...current, request]);
    setSubmitted({
      request,
      remainingQuota: {
        proposal: proposal.code,
        before: remaining,
        after: remaining - request.nights,
      },
    });
    setFirst(null);
    setLast(null);
    setHovered(null);
    setError(null);
    notifications.show({
      title: 'Nights requested',
      message: `${proposal.code} · ${formatDate(first)}–${formatDate(last)}`,
    });
  };

  return (
    <div className={classes.page}>
      <div className={classes.layout}>
        <div className={classes.proposals}>
          <Radio.Group
            label="Proposal"
            withAsterisk
            withBlockChildren
            value={proposalCode}
            onChange={(code) => {
              setProposalCode(code);
              setFirst(null);
              setLast(null);
              setHovered(null);
              setHint(null);
              setError(null);
              setSubmitted(null);
            }}
          >
            <Stack gap="xs">
              {myProposals.map((item) => (
                <Radio.Card
                  key={item.code}
                  value={item.code}
                  p="sm"
                  aria-label={`${item.code}, ${item.instrument}, ${remainingQuota(item, requests)} of ${item.quota} nights left`}
                >
                  <Group wrap="nowrap" align="flex-start" gap="sm">
                    <Radio.Indicator />
                    <div>
                      <Text size="sm" fw="var(--mantine-font-weight-medium)">
                        {item.code}
                      </Text>
                      <Text size="xs">
                        {item.instrument} · {remainingQuota(item, requests)} of {item.quota} nights
                        left
                      </Text>
                    </div>
                  </Group>
                </Radio.Card>
              ))}
            </Stack>
          </Radio.Group>
        </div>

        <div className={classes.calendarPanel}>
          <Calendar
            date={month}
            onDateChange={setMonth}
            minDate={data.semesterStart}
            maxDate={data.semesterEnd}
            minLevel="month"
            maxLevel="month"
            previousLabel="Previous month"
            nextLabel="Next month"
            withCellSpacing={false}
            weekendDays={[]}
            highlightToday={false}
            excludeDate={(date) => date < data.today || date > data.semesterEnd}
            classNames={{ day: classes.day, calendarHeader: classes.calendarHeader }}
            onMouseLeave={() => {
              setHovered(null);
              setHint(null);
            }}
            getDayAriaLabel={(date) => {
              const night = nights[date];
              if (!night) {
                return `Night of ${dayjs(date).format('dddd, MMMM D, YYYY')}, outside semester`;
              }
              const restriction = nightRestriction(night, proposal);
              return [
                `Night of ${dayjs(date).format('dddd, MMMM D, YYYY')}`,
                `${night.moonName}, ${Math.round(night.illumination * 100)}% illuminated`,
                `${night.darknessHours} hours of darkness`,
                `sunset ${night.sunset}, astronomical dusk ${night.dusk}, dawn next morning ${night.dawn}`,
                restriction ??
                  (date < data.today
                    ? 'past'
                    : night.bright
                      ? 'bright night, spectrograph only'
                      : 'available'),
                pickingLast && date >= data.today && date !== first && !canEnd(date)
                  ? canStart(date)
                    ? 'cannot end this run; select to start a new run'
                    : 'cannot end this run'
                  : null,
              ]
                .filter(Boolean)
                .join(', ');
            }}
            getDayProps={(date) => {
              const night = nights[date];
              const restriction = nightRestriction(night, proposal);
              const inside = Boolean(first && visibleLast && date >= first && date <= visibleLast);
              return {
                selected: date === first || date === last,
                inRange: inside,
                firstInRange: date === first,
                lastInRange: date === visibleLast,
                'aria-disabled': restriction ? true : undefined,
                'data-maintenance': night?.maintenance ? true : undefined,
                'data-taken': night?.allocation ? true : undefined,
                'data-pending': night?.request?.status === 'pending' ? true : undefined,
                'data-approved': night?.request?.status === 'approved' ? true : undefined,
                'data-bright-restricted':
                  night?.bright && proposal?.instrument !== 'spectrograph' ? true : undefined,
                'data-invalid-end':
                  pickingLast &&
                  date >= data.today &&
                  date !== first &&
                  !canEnd(date) &&
                  !restriction &&
                  night
                    ? true
                    : undefined,
                onMouseEnter: () => {
                  showHint(date);
                  setHovered(canEnd(date) ? date : null);
                },
                onFocus: () => {
                  showHint(date);
                  setHovered(canEnd(date) ? date : null);
                },
                onClick: () => selectNight(date),
              };
            }}
            renderDay={(date) => {
              const night = nights[date];
              return (
                <span className={classes.dayContent}>
                  <span>{dayjs(date).date()}</span>
                  {night && <MoonMark phase={night.moonPhase} />}
                  {night && (
                    <span className={classes.hours}>{night.darknessHours.toFixed(1)} h</span>
                  )}
                </span>
              );
            }}
          />
          <div className={classes.hint} aria-live="polite">
            <Text size="sm" className={classes.hintLine}>
              {hint?.title ??
                'A night belongs to its start date; the run ends after its final morning.'}
            </Text>
            <Text size="sm" className={classes.hintLine}>
              {hint?.detail ??
                `Bright nights are for spectrographs only${proposal ? ` · up to ${remaining} consecutive nights` : ''}.`}
            </Text>
          </div>
          {error && (
            <Input.Error role="alert" mt="xs">
              {error}
            </Input.Error>
          )}
          <Group className={classes.legend} gap="sm">
            <Text size="xs" className={classes.legendItem} data-state="free">
              Free
            </Text>
            <Text size="xs" className={classes.legendItem} data-state="taken">
              Allocated
            </Text>
            <Text size="xs" className={classes.legendItem} data-state="unavailable">
              Unavailable
            </Text>
            <Text size="xs" className={classes.legendItem} data-state="pending">
              Pending
            </Text>
            <Text size="xs" className={classes.legendItem} data-state="approved">
              Approved
            </Text>
            <Text size="xs" className={classes.legendItem} data-state="invalid">
              Cannot end run
            </Text>
            <Text size="xs" className={classes.legendItem} data-state="selected">
              Selected
            </Text>
            <Text size="xs" className={classes.legendItem} data-state="preview">
              Preview
            </Text>
          </Group>
        </div>

        <Stack gap="md" className={classes.summary}>
          <Divider />
          <div>
            <Text size="sm" fw="var(--mantine-font-weight-medium)">
              Run
            </Text>
            <Text size="sm">
              {first
                ? visibleLast
                  ? `${formatDate(first)} – ${formatDate(visibleLast)}`
                  : `From ${formatDate(first)}, choose the last night (or choose it again for one night)`
                : proposal
                  ? 'Choose the first night on the calendar'
                  : 'Choose a proposal, then the nights on the calendar'}
            </Text>
            {visibleLast && (
              <Text size="xs">
                Ends on the morning of{' '}
                {formatDate(dayjs(visibleLast).add(1, 'day').format('YYYY-MM-DD'))}
              </Text>
            )}
          </div>
          <Divider />
          <div className={classes.summaryRows}>
            <div className={classes.summaryRow}>
              <Text size="sm">Nights</Text>
              <Text size="sm">{visibleRun?.nights ?? '—'}</Text>
            </div>
            <div className={classes.summaryRow}>
              <Text size="sm">Hours of darkness</Text>
              <Text size="sm">{visibleRun ? `${visibleRun.darknessHours} h` : '—'}</Text>
            </div>
            <div className={classes.summaryRow}>
              <Text size="sm">Remaining quota before</Text>
              <Text size="sm">{proposal ? `${remaining} nights` : '—'}</Text>
            </div>
            <div className={classes.summaryRow}>
              <Text size="sm">Remaining quota after</Text>
              <Text size="sm">
                {proposal ? `${remaining - (visibleRun?.nights ?? 0)} nights` : '—'}
              </Text>
            </div>
          </div>
          {visibleRun && !last && <Text size="xs">Preview — select the last night to confirm</Text>}
          <Button fullWidth onClick={submit}>
            Request nights
          </Button>
        </Stack>

        <div className={classes.requests}>
          <Divider mb="md" />
          <Text size="sm" fw="var(--mantine-font-weight-medium)" mb="xs">
            Your requests this semester
          </Text>
          <Stack component="ul" gap="xs" className={classes.requestList}>
            {requests.map((request) => (
              <Surface component="li" withBorder p="xs" key={request.id}>
                <Group justify="space-between" wrap="nowrap" gap="sm">
                  <div>
                    <Text size="sm" fw="var(--mantine-font-weight-medium)">
                      {request.proposal}
                    </Text>
                    <Text size="xs">
                      {formatDate(request.first)} – {formatDate(request.last)} ·{' '}
                      {eachNight(request.first, request.last).length} nights
                    </Text>
                  </div>
                  <Badge variant="default" size="sm" className={classes.status}>
                    {request.status}
                  </Badge>
                </Group>
              </Surface>
            ))}
          </Stack>
        </div>
      </div>
      {submitted && (
        <div aria-label="Request JSON">
          <Text size="sm" fw="var(--mantine-font-weight-medium)" mb="xs">
            Request submitted
          </Text>
          <Code block className={classes.json}>
            {JSON.stringify(submitted, null, 2)}
          </Code>
        </div>
      )}
    </div>
  );
}
