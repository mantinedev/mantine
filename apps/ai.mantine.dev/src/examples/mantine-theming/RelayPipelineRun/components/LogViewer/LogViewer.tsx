import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  IconChevronDown,
  IconChevronUp,
  IconClock,
  IconDownload,
  IconFold,
  IconSearch,
  IconTextWrap,
} from '@tabler/icons-react';
import {
  ActionIcon,
  Input,
  ScrollArea,
  SegmentedControl,
  Surface,
  Text,
  TextInput,
  Title,
  Tooltip,
} from '@mantine/core';
import { useClipboard, useLocalStorage } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import type { Job, JobAttempt, Run } from '../../data/types';
import { formatClock, formatDuration } from '../../lib/format';
import { absoluteUrl, navigate, useRoute } from '../../state/route';
import { attemptDuration, failureLine, jobStatus, viewAttempt } from '../../state/selectors';
import { downloadText } from '../RunHeader/download-logs';
import { STATUS_META, StatusIcon } from '../StatusIcon/StatusIcon';
import { LogStep } from './LogStep';
import classes from './LogViewer.module.css';

interface LogViewerProps {
  run: Run;
  job: Job;
  now: number;
}

export function LogViewer({ run, job, now }: LogViewerProps) {
  const route = useRoute();
  const status = jobStatus(job);
  const latest = job.attempts.at(-1);
  const attemptNumber =
    route.jobId === job.id && route.attempt && route.attempt <= job.attempts.length
      ? route.attempt
      : (latest?.number ?? null);
  const raw = attemptNumber ? job.attempts[attemptNumber - 1] : undefined;
  const attempt = raw ? viewAttempt(raw, now) : undefined;

  // A line from the URL wins; a failed attempt opens on its failure
  const routeLine = route.jobId === job.id && route.line ? route.line : null;
  const initialLine =
    routeLine ?? (attempt && attempt.status === 'failed' ? failureLine(attempt) : null);

  return (
    <Surface withBorder className={classes.root}>
      <div className={classes.header}>
        <div className={classes.heading}>
          <StatusIcon status={attempt?.status ?? status} size="md" />
          <div className={classes.headingText}>
            <Title order={2} className={classes.title}>
              {job.name}
            </Title>
            <Text size="xs" className={classes.subtitle}>
              {attempt ? (
                <>
                  <span className={classes.nowrap}>{STATUS_META[attempt.status].label}</span>
                  {' · '}
                  <span className={classes.nowrap}>
                    {formatDuration(attemptDuration(raw, now))}
                  </span>
                  {attempt.startedAt !== null && attempt.status !== 'queued' && (
                    <>
                      {' · '}
                      <span className={classes.nowrap}>
                        started {formatClock(attempt.startedAt)}
                      </span>
                    </>
                  )}
                  {' · '}
                  <span className={classes.nowrap}>{job.runner}</span>
                </>
              ) : (
                STATUS_META[status].label
              )}
            </Text>
          </div>
        </div>
        {job.attempts.length > 1 && attemptNumber && (
          <SegmentedControl
            size="xs"
            className={classes.attempts}
            value={String(attemptNumber)}
            onChange={(value) =>
              navigate({ jobId: job.id, attempt: Number(value), line: null }, { replace: true })
            }
            aria-label="Attempt"
            data={job.attempts.map((item) => ({
              value: String(item.number),
              label: (
                <span className={classes.attemptLabel}>
                  <StatusIcon
                    status={item.live ? viewAttempt(item, now).status : item.status}
                    size="xs"
                  />
                  Attempt {item.number}
                </span>
              ),
            }))}
          />
        )}
      </div>

      {attempt && attemptNumber ? (
        <AttemptLog
          key={attemptNumber}
          run={run}
          job={job}
          attempt={attempt}
          attemptNumber={attemptNumber}
          initialLine={initialLine}
        />
      ) : (
        <Text size="sm" className={classes.empty}>
          {job.idleReason ??
            (status === 'queued'
              ? 'Waiting for the earlier stages to finish.'
              : 'This job did not run.')}
        </Text>
      )}
    </Surface>
  );
}

interface AttemptLogProps {
  run: Run;
  job: Job;
  attempt: JobAttempt;
  attemptNumber: number;
  initialLine: number | null;
}

interface Match {
  line: number;
  step: number;
  occurrence: number;
}

function initialExpanded(attempt: JobAttempt, line: number | null) {
  const expanded = new Set<number>();
  let start = 1;
  attempt.steps.forEach((step, index) => {
    if (['failed', 'running', 'cancelled'].includes(step.status)) {
      expanded.add(index);
    }
    if (line !== null && line >= start && line < start + step.lines.length) {
      expanded.add(index);
    }
    start += step.lines.length;
  });
  if (expanded.size === 0) {
    const run = attempt.steps.findIndex((step) => step.name === 'Run' && step.lines.length > 0);
    if (run >= 0) {
      expanded.add(run);
    }
  }
  return expanded;
}

function AttemptLog({ run, job, attempt, attemptNumber, initialLine }: AttemptLogProps) {
  const route = useRoute();
  const clipboard = useClipboard();
  const viewportRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(attempt.live === true);
  // Following a running log stops only when the user scrolls, not when lines arrive
  const lastUserScroll = useRef(0);
  const markUserScroll = () => {
    lastUserScroll.current = Date.now();
  };
  const [showTimestamps, setShowTimestamps] = useLocalStorage({
    key: 'relay-log-timestamps',
    defaultValue: true,
  });
  const [wrap, setWrap] = useLocalStorage({ key: 'relay-log-wrap', defaultValue: false });
  const [expanded, setExpanded] = useState(() => initialExpanded(attempt, initialLine));
  const [selectedLine, setSelectedLine] = useState<number | null>(initialLine);
  const [query, setQuery] = useState('');
  const [activeMatch, setActiveMatch] = useState(0);

  const startLines = useMemo(() => {
    let start = 1;
    return attempt.steps.map((step) => {
      const current = start;
      start += step.lines.length;
      return current;
    });
  }, [attempt.steps]);
  const totalLines = attempt.steps.reduce((sum, step) => sum + step.lines.length, 0);

  const matches = useMemo(() => {
    const result: Match[] = [];
    const needle = query.trim().toLowerCase();
    if (!needle) {
      return result;
    }
    attempt.steps.forEach((step, stepIndex) => {
      step.lines.forEach((line, i) => {
        const text = line.text.toLowerCase();
        let from = text.indexOf(needle);
        let occurrence = 0;
        while (from !== -1) {
          result.push({ line: startLines[stepIndex] + i, step: stepIndex, occurrence });
          occurrence += 1;
          from = text.indexOf(needle, from + needle.length);
        }
      });
    });
    return result;
  }, [attempt.steps, query, startLines]);

  const scrollToLine = useCallback((line: number, position: 'center' | 'nearest' = 'center') => {
    const viewport = viewportRef.current;
    const element = viewport?.querySelector<HTMLElement>(`[data-line="${line}"]`);
    if (!viewport || !element) {
      return;
    }
    // Scroll the log only, never the page
    const top =
      element.getBoundingClientRect().top -
      viewport.getBoundingClientRect().top +
      viewport.scrollTop;
    if (
      position === 'nearest' &&
      top > viewport.scrollTop + 40 &&
      top < viewport.scrollTop + viewport.clientHeight - 60
    ) {
      return;
    }
    // A few lines of context above the target
    viewport.scrollTop = Math.max(0, top - Math.min(96, viewport.clientHeight / 3));
    stickToBottom.current = false;
  }, []);

  // Open on the failing line (or the line from the URL), or follow a running log
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (initialLine !== null) {
        scrollToLine(initialLine);
      } else if (stickToBottom.current && viewportRef.current) {
        viewportRef.current.scrollTop = viewportRef.current.scrollHeight;
      }
    });
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // New lines of a running job: expand the running step and keep the end in view
  const runningStep = attempt.steps.findIndex((step) => step.status === 'running');
  useEffect(() => {
    if (runningStep >= 0) {
      setExpanded((current) =>
        current.has(runningStep) ? current : new Set(current).add(runningStep)
      );
    }
  }, [runningStep]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (viewport && stickToBottom.current) {
      viewport.scrollTop = viewport.scrollHeight;
    }
  }, [totalLines, expanded]);

  const goToMatch = (index: number) => {
    if (matches.length === 0) {
      return;
    }
    const next = (index + matches.length) % matches.length;
    setActiveMatch(next);
    const match = matches[next];
    if (!expanded.has(match.step)) {
      setExpanded((current) => new Set(current).add(match.step));
    }
    requestAnimationFrame(() => scrollToLine(match.line, 'nearest'));
  };

  const onQueryChange = (value: string) => {
    setQuery(value);
    setActiveMatch(0);
  };

  useEffect(() => {
    if (matches.length > 0) {
      goToMatch(0);
    }
    // Jump to the first match when the query changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const toggleStep = useCallback((index: number) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  }, []);

  const onLineNumberClick = useCallback(
    (line: number) => {
      setSelectedLine(line);
      const url = absoluteUrl({
        ...route,
        page: 'run',
        tab: 'pipeline',
        jobId: job.id,
        attempt: attemptNumber,
        line,
      });
      clipboard.copy(url);
      navigate({ jobId: job.id, attempt: attemptNumber, line }, { replace: true });
      notifications.show({
        title: `Link to line ${line} copied`,
        message: `${job.name} · attempt ${attemptNumber}`,
      });
    },
    [route, job, attemptNumber, clipboard]
  );

  const allExpanded = attempt.steps.every(
    (step, index) => step.lines.length === 0 || expanded.has(index)
  );
  const toggleAll = () =>
    setExpanded(allExpanded ? new Set() : new Set(attempt.steps.map((_, index) => index)));

  const downloadLog = () => {
    const text = attempt.steps
      .flatMap((step) => [
        `--- ${step.name} ---`,
        ...step.lines.map(
          (line) =>
            `${attempt.startedAt !== null ? formatClock(attempt.startedAt + line.offsetMs) : ''} ${line.text}`
        ),
      ])
      .join('\n');
    downloadText(`${run.projectId}-${run.number}-${job.id}-attempt-${attemptNumber}.log`, text);
  };

  const active = matches[activeMatch];
  let matchLabel = '';
  if (query.trim()) {
    matchLabel = matches.length === 0 ? 'No matches' : `${activeMatch + 1} of ${matches.length}`;
  }

  return (
    <>
      <div className={classes.toolbar}>
        <TextInput
          className={classes.search}
          placeholder="Search the log"
          aria-label="Search the log"
          leftSection={<IconSearch size={16} />}
          value={query}
          onChange={(event) => onQueryChange(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              goToMatch(activeMatch + (event.shiftKey ? -1 : 1));
            }
            if (event.key === 'Escape') {
              onQueryChange('');
            }
          }}
          rightSection={
            query ? (
              <span className={classes.matchCount}>
                <Text size="xs" component="span" className={classes.nowrap} aria-live="polite">
                  {matchLabel}
                </Text>
                <Input.ClearButton onClick={() => onQueryChange('')} aria-label="Clear search" />
              </span>
            ) : undefined
          }
          rightSectionWidth={query ? 104 : undefined}
          rightSectionPointerEvents="all"
        />
        <Tooltip.Group openDelay={400} closeDelay={100}>
          <div className={classes.tools}>
            <Tooltip label="Previous match (Shift+Enter)">
              <ActionIcon
                size="input-sm"
                onClick={() => goToMatch(activeMatch - 1)}
                disabled={matches.length === 0}
                aria-label="Previous match"
              >
                <IconChevronUp />
              </ActionIcon>
            </Tooltip>
            <Tooltip label="Next match (Enter)">
              <ActionIcon
                size="input-sm"
                onClick={() => goToMatch(activeMatch + 1)}
                disabled={matches.length === 0}
                aria-label="Next match"
              >
                <IconChevronDown />
              </ActionIcon>
            </Tooltip>
            <span className={classes.separator} />
            <Tooltip label={showTimestamps ? 'Hide timestamps' : 'Show timestamps'}>
              <ActionIcon
                size="input-sm"
                aria-pressed={showTimestamps}
                onClick={() => setShowTimestamps(!showTimestamps)}
                aria-label="Timestamps"
              >
                <IconClock />
              </ActionIcon>
            </Tooltip>
            <Tooltip label={wrap ? 'Do not wrap long lines' : 'Wrap long lines'}>
              <ActionIcon
                size="input-sm"
                aria-pressed={wrap}
                onClick={() => setWrap(!wrap)}
                aria-label="Wrap long lines"
              >
                <IconTextWrap />
              </ActionIcon>
            </Tooltip>
            <Tooltip label={allExpanded ? 'Collapse all steps' : 'Expand all steps'}>
              <ActionIcon
                size="input-sm"
                onClick={toggleAll}
                aria-label={allExpanded ? 'Collapse all steps' : 'Expand all steps'}
              >
                <IconFold />
              </ActionIcon>
            </Tooltip>
            <Tooltip label="Download this log">
              <ActionIcon size="input-sm" onClick={downloadLog} aria-label="Download this log">
                <IconDownload />
              </ActionIcon>
            </Tooltip>
          </div>
        </Tooltip.Group>
      </div>

      <ScrollArea
        className={classes.scroll}
        classNames={{ viewport: classes.viewport }}
        viewportRef={viewportRef}
        type="auto"
        scrollbars={wrap ? 'y' : 'xy'}
        onWheel={markUserScroll}
        onTouchMove={markUserScroll}
        onPointerDown={markUserScroll}
        onKeyDown={markUserScroll}
        onScrollPositionChange={() => {
          const viewport = viewportRef.current;
          if (!viewport) {
            return;
          }
          const atBottom = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 48;
          if (atBottom) {
            stickToBottom.current = true;
          } else if (Date.now() - lastUserScroll.current < 600) {
            stickToBottom.current = false;
          }
        }}
        aria-label={`Log of ${job.name}, attempt ${attemptNumber}`}
      >
        {attempt.status === 'queued' ? (
          <Text size="sm" className={classes.empty}>
            Queued. Waiting for a runner to pick up attempt {attemptNumber}…
          </Text>
        ) : (
          attempt.steps.map((step, index) => (
            <LogStep
              key={step.name}
              step={step}
              index={index}
              startLine={startLines[index]}
              expanded={expanded.has(index)}
              onToggle={toggleStep}
              showTimestamps={showTimestamps}
              wrap={wrap}
              attemptStart={attempt.startedAt}
              query={query.trim()}
              activeLine={active?.step === index ? active.line : null}
              activeOccurrence={active?.step === index ? active.occurrence : -1}
              selectedLine={selectedLine}
              onLineNumberClick={onLineNumberClick}
            />
          ))
        )}
      </ScrollArea>
    </>
  );
}
