import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import { Badge, Button, Code, Group, Input, Radio, Stack, Surface, Text } from '@mantine/core';
import { Calendar } from '@mantine/dates';
import { notifications } from '@mantine/notifications';
import { MoonIcon } from './MoonIcon';
import {
  createObservatoryData,
  eachNight,
  formatRun,
  getMoon,
  getSky,
  INSTRUMENT_LABELS,
  isBrightNight,
  MoonInfo,
  NightRequest,
  ObservatoryData,
  Proposal,
  SkyInfo,
  sumDarkness,
} from './observatory-data';
import classes from './NightBooking.module.css';

type Run = [string | null, string | null];

interface Night {
  moon: MoonInfo;
  sky: SkyInfo;
  bright: boolean;
  taken?: string;
  maintenance?: { first: string; last: string; reason: string };
  request?: NightRequest;
}

interface SubmittedRequest {
  request: NightRequest;
  remainingQuota: { proposal: string; before: number; after: number };
}

function indexNights(data: ObservatoryData, requests: NightRequest[]) {
  const nights = new Map<string, Night>();
  for (const date of eachNight(data.semesterStart, data.semesterEnd)) {
    nights.set(date, { moon: getMoon(date), sky: getSky(date), bright: isBrightNight(date) });
  }
  for (const allocation of data.allocations) {
    for (const date of eachNight(allocation.first, allocation.last)) {
      nights.get(date)!.taken = allocation.proposal;
    }
  }
  for (const block of data.maintenance) {
    for (const date of eachNight(block.first, block.last)) {
      nights.get(date)!.maintenance = block;
    }
  }
  for (const request of requests) {
    for (const date of eachNight(request.first, request.last)) {
      nights.get(date)!.request = request;
    }
  }
  return nights;
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

interface NightBookingProps {
  data?: ObservatoryData;
}

export function NightBooking({ data: dataProp }: NightBookingProps) {
  const data = useMemo(() => dataProp ?? createObservatoryData(), [dataProp]);
  const myProposals = data.proposals.filter((proposal) => proposal.pi === data.currentUser);

  const [requests, setRequests] = useState(data.requests);
  const [proposalCode, setProposalCode] = useState<string | null>(null);
  const [run, setRun] = useState<Run>([null, null]);
  const [hovered, setHovered] = useState<string | null>(null);
  const [hinted, setHinted] = useState<string | null>(null);
  const [proposalError, setProposalError] = useState<string | null>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<SubmittedRequest | null>(null);

  const nights = useMemo(() => indexNights(data, requests), [data, requests]);
  const proposal = myProposals.find((item) => item.code === proposalCode) ?? null;

  const getRemaining = (item: Proposal) =>
    item.quota -
    requests
      .filter((request) => request.proposal === item.code)
      .reduce((sum, request) => sum + request.nights, 0);

  const remaining = proposal ? getRemaining(proposal) : 0;
  const [start, end] = run;
  const pickingEnd = start !== null && end === null;

  // Why a night cannot be part of a run of the picked proposal
  const getStatus = (date: string) => {
    const night = nights.get(date);
    if (!night) {
      return null;
    }
    if (night.maintenance) {
      return `maintenance: ${night.maintenance.reason}`;
    }
    if (night.taken) {
      return `taken by ${night.taken}`;
    }
    if (night.request) {
      return `your ${night.request.status} request for ${night.request.proposal}`;
    }
    if (night.bright && proposal && proposal.instrument !== 'spectrograph') {
      return 'bright night, spectrograph only';
    }
    return null;
  };

  const isPast = (date: string) => date < data.today;
  const isFree = (date: string) => nights.has(date) && !isPast(date) && getStatus(date) === null;

  // The last night that can end the run: before the first blocked night and within the quota
  const getLastEnd = () => {
    if (start === null || end !== null) {
      return null;
    }
    let last = start;
    for (let count = 1; count < remaining; count += 1) {
      const next = dayjs(last).add(1, 'day').format('YYYY-MM-DD');
      if (!isFree(next)) {
        break;
      }
      last = next;
    }
    return last;
  };

  const lastEnd = getLastEnd();
  const canEnd = (date: string) =>
    start !== null && lastEnd !== null && date >= start && date <= lastEnd;
  const shownEnd = pickingEnd && hovered !== null && canEnd(hovered) ? hovered : end;
  const inRun = (date: string) =>
    start !== null && shownEnd !== null && date >= start && date <= shownEnd;

  const isExcluded = (date: string) => {
    if (isPast(date)) {
      return true;
    }
    // Nights with a status stay enabled (aria-disabled) so that they can explain themselves
    if (getStatus(date) !== null) {
      return false;
    }
    return (proposal !== null && remaining === 0) || (pickingEnd && !canEnd(date));
  };

  const handleClick = (date: string) => {
    setHinted(date);
    if (isPast(date) || getStatus(date) !== null) {
      return;
    }
    if (!proposal) {
      setProposalError('Pick a proposal before choosing nights');
      return;
    }
    setRunError(null);
    if (pickingEnd) {
      if (canEnd(date)) {
        setRun([start, date]);
      }
      return;
    }
    setRun([date, null]);
  };

  const handleProposalChange = (code: string) => {
    setProposalCode(code);
    setProposalError(null);
    setRunError(null);
    setRun([null, null]);
  };

  const runNights = start !== null && end !== null ? dayjs(end).diff(start, 'day') + 1 : 0;
  const runDarkness = start !== null && end !== null ? sumDarkness(start, end) : 0;

  const handleRequest = () => {
    if (!proposal) {
      setProposalError('Pick a proposal before choosing nights');
      return;
    }
    if (start === null) {
      setRunError('Pick the first night of the run on the calendar');
      return;
    }
    if (end === null) {
      setRunError('Pick the last night of the run on the calendar');
      return;
    }

    const request: NightRequest = {
      id: `REQ-${String(requests.length + 1).padStart(3, '0')}`,
      proposal: proposal.code,
      first: start,
      last: end,
      nights: runNights,
      darknessHours: runDarkness,
      status: 'pending',
    };

    setRequests((current) => [...current, request]);
    setRun([null, null]);
    setSubmitted({
      request,
      remainingQuota: { proposal: proposal.code, before: remaining, after: remaining - runNights },
    });
    notifications.show({
      title: 'Nights requested',
      message: `${proposal.code} · ${formatRun(start, end)}`,
    });
  };

  const getAriaLabel = (date: string) => {
    const night = nights.get(date);
    const label = `Night of ${dayjs(date).format('dddd, D MMMM YYYY')}`;
    if (!night) {
      return label;
    }
    const parts = [
      label,
      `${night.moon.name}, ${Math.round(night.moon.illumination * 100)}% illuminated`,
      `${night.sky.darknessHours} hours of darkness`,
    ];
    const status = getStatus(date);
    if (status) {
      parts.push(`unavailable, ${status}`);
    } else if (night.bright) {
      parts.push('bright night');
    }
    if (date === start) {
      parts.push('first night of the run');
    } else if (date === end) {
      parts.push('last night of the run');
    } else if (inRun(date)) {
      parts.push('in the run');
    }
    return parts.join(', ');
  };

  const hintDate = hovered ?? hinted;
  const hintNight = hintDate ? nights.get(hintDate) : undefined;
  const hintStatus = hintDate ? getStatus(hintDate) : null;
  const hintRange =
    hintNight?.maintenance && hintDate
      ? formatRun(hintNight.maintenance.first, hintNight.maintenance.last)
      : hintDate
        ? dayjs(hintDate).format('D MMMM')
        : '';

  const myRequests = requests
    .filter((request) => myProposals.some((item) => item.code === request.proposal))
    .sort((a, b) => a.first.localeCompare(b.first));

  return (
    <Stack gap="xl">
      <div className={classes.layout}>
        <Stack gap="xs" className={classes.calendarColumn}>
          <Calendar
            defaultDate={data.today}
            minDate={data.semesterStart}
            maxDate={data.semesterEnd}
            maxLevel="month"
            weekendDays={[]}
            withCellSpacing={false}
            previousLabel="Previous month"
            nextLabel="Next month"
            classNames={{ day: classes.day, calendarHeader: classes.header }}
            excludeDate={isExcluded}
            onMouseLeave={() => setHovered(null)}
            getDayAriaLabel={getAriaLabel}
            getDayProps={(date) => {
              const night = nights.get(date);
              const status = getStatus(date);
              return {
                selected: date === start || date === end,
                inRange: inRun(date),
                firstInRange: date === start,
                lastInRange: date === shownEnd,
                ...(status ? { 'aria-disabled': true } : {}),
                ...(night?.maintenance ? { 'data-maintenance': true } : {}),
                ...(night?.taken ? { 'data-taken': true } : {}),
                ...(night?.request ? { [`data-${night.request.status}`]: true } : {}),
                ...(status && night?.bright && !night.taken && !night.maintenance && !night.request
                  ? { 'data-bright': true }
                  : {}),
                onMouseEnter: () => setHovered(date),
                onFocus: () => setHovered(date),
                onClick: () => handleClick(date),
              };
            }}
            renderDay={(date) => {
              const night = nights.get(date);
              return (
                <div className={classes.night}>
                  <span>{dayjs(date).date()}</span>
                  {night && (
                    <>
                      <MoonIcon phase={night.moon.phase} />
                      <span className={classes.hours}>{night.sky.darknessHours.toFixed(1)} h</span>
                    </>
                  )}
                </div>
              );
            }}
          />

          <div className={classes.hint}>
            {hintDate && hintNight && (
              <>
                <Text size="sm">
                  {hintStatus ? `${hintRange}: ${capitalize(hintStatus)}` : hintRange}
                </Text>
                <Text size="xs">
                  {hintNight.moon.name}, {Math.round(hintNight.moon.illumination * 100)}% · sunset{' '}
                  {hintNight.sky.sunset}, dark from {hintNight.sky.dusk} to {hintNight.sky.dawn}
                </Text>
              </>
            )}
          </div>

          <Group gap="md" className={classes.legend}>
            <Text size="xs" className={classes.legendItem} data-legend="taken">
              Taken
            </Text>
            <Text size="xs" className={classes.legendItem} data-legend="unavailable">
              Unavailable
            </Text>
            <Text size="xs" className={classes.legendItem} data-legend="pending">
              Your pending request
            </Text>
            <Text size="xs" className={classes.legendItem} data-legend="approved">
              Your approved nights
            </Text>
          </Group>
        </Stack>

        <Stack gap="lg" className={classes.panel}>
          <Radio.Group
            label="Proposal"
            withAsterisk
            value={proposalCode}
            onChange={handleProposalChange}
            error={proposalError}
          >
            <Stack gap="xs" mt="xs" mb={proposalError ? 'xs' : undefined}>
              {myProposals.map((item) => (
                <Radio.Card key={item.code} value={item.code} p="sm">
                  <Group wrap="nowrap" align="flex-start" gap="sm">
                    <Radio.Indicator />
                    <div className={classes.cardTexts}>
                      <Text size="sm" className={classes.medium}>
                        {item.code}
                      </Text>
                      <Text size="xs">
                        {INSTRUMENT_LABELS[item.instrument]} · {getRemaining(item)} of {item.quota}{' '}
                        nights left
                      </Text>
                    </div>
                  </Group>
                </Radio.Card>
              ))}
            </Stack>
          </Radio.Group>

          <Stack gap={6}>
            <Text size="sm" className={classes.medium}>
              Run
            </Text>
            <Text size="sm">
              {start === null
                ? proposal
                  ? 'Pick the first night on the calendar'
                  : 'Pick a proposal, then the nights on the calendar'
                : end === null
                  ? `From ${dayjs(start).format('D MMMM')}, pick the last night (or the same night again for one night)`
                  : formatRun(start, end)}
            </Text>
            {start !== null && end !== null && (
              <Text size="xs">
                Ends on the morning of {dayjs(end).add(1, 'day').format('D MMMM')}
              </Text>
            )}
            <SummaryRow label="Nights" value={runNights ? String(runNights) : '–'} />
            <SummaryRow label="Hours of darkness" value={runNights ? `${runDarkness} h` : '–'} />
            <SummaryRow
              label="Remaining quota before"
              value={proposal ? `${remaining} nights` : '–'}
            />
            <SummaryRow
              label="Remaining quota after"
              value={proposal ? `${remaining - runNights} nights` : '–'}
            />
          </Stack>

          <div>
            <Button fullWidth onClick={handleRequest}>
              Request nights
            </Button>
            {runError && <Input.Error mt={6}>{runError}</Input.Error>}
          </div>

          <Stack gap="xs">
            <Text size="sm" className={classes.medium}>
              Your requests this semester
            </Text>
            {myRequests.length === 0 ? (
              <Text size="sm">No requests yet</Text>
            ) : (
              <Stack gap="xs" component="ul" className={classes.requests}>
                {myRequests.map((request) => (
                  <Surface component="li" withBorder p="xs" key={request.id}>
                    <Group justify="space-between" wrap="nowrap" gap="sm">
                      <div className={classes.cardTexts}>
                        <Text size="sm" className={classes.medium}>
                          {request.proposal}
                        </Text>
                        <Text size="xs">
                          {formatRun(request.first, request.last)} · {request.nights}{' '}
                          {request.nights === 1 ? 'night' : 'nights'}
                        </Text>
                      </div>
                      {request.status === 'approved' ? (
                        <Badge color="green" size="sm">
                          Approved
                        </Badge>
                      ) : (
                        <Badge variant="default" size="sm">
                          Pending
                        </Badge>
                      )}
                    </Group>
                  </Surface>
                ))}
              </Stack>
            )}
          </Stack>
        </Stack>
      </div>

      {submitted && (
        <Stack gap="xs">
          <Text size="sm" className={classes.medium}>
            Submitted request
          </Text>
          <Code block>{JSON.stringify(submitted, null, 2)}</Code>
        </Stack>
      )}
    </Stack>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <Group justify="space-between" gap="sm">
      <Text size="sm">{label}</Text>
      <Text size="sm" c="var(--mantine-color-bright)">
        {value}
      </Text>
    </Group>
  );
}
