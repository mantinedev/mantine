import { memo, type ReactNode } from 'react';
import { IconChevronRight } from '@tabler/icons-react';
import { UnstyledButton } from '@mantine/core';
import type { LogStep as LogStepData } from '../../data/types';
import { formatClock, formatDuration } from '../../lib/format';
import { StatusIcon } from '../StatusIcon/StatusIcon';
import classes from './LogStep.module.css';

interface LogStepProps {
  step: LogStepData;
  index: number;
  /** Number of the first line of the step, lines are numbered across the whole log */
  startLine: number;
  expanded: boolean;
  onToggle: (index: number) => void;
  showTimestamps: boolean;
  wrap: boolean;
  attemptStart: number | null;
  query: string;
  /** Line and occurrence of the current search match */
  activeLine: number | null;
  activeOccurrence: number;
  selectedLine: number | null;
  onLineNumberClick: (line: number) => void;
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function highlight(text: string, query: string, activeOccurrence: number | null): ReactNode {
  if (!query) {
    return text;
  }
  const parts = text.split(new RegExp(`(${escapeRegExp(query)})`, 'gi'));
  if (parts.length === 1) {
    return text;
  }
  let occurrence = -1;
  return parts.map((part, i) => {
    if (i % 2 === 0) {
      return part;
    }
    occurrence += 1;
    return (
      <mark
        key={i}
        className={classes.mark}
        data-active={occurrence === activeOccurrence || undefined}
      >
        {part}
      </mark>
    );
  });
}

export const LogStep = memo(function LogStep({
  step,
  index,
  startLine,
  expanded,
  onToggle,
  showTimestamps,
  wrap,
  attemptStart,
  query,
  activeLine,
  activeOccurrence,
  selectedLine,
  onLineNumberClick,
}: LogStepProps) {
  const hasLines = step.lines.length > 0;
  const bodyId = `log-step-${index}`;
  const showDuration = step.status !== 'skipped' && step.status !== 'queued';

  return (
    <div className={classes.root} data-wrap={wrap || undefined}>
      <UnstyledButton
        className={classes.header}
        onClick={() => onToggle(index)}
        aria-expanded={hasLines ? expanded : undefined}
        aria-controls={hasLines ? bodyId : undefined}
        disabled={!hasLines}
        data-status={step.status}
      >
        <IconChevronRight
          size={14}
          className={classes.chevron}
          data-expanded={expanded || undefined}
          data-hidden={!hasLines || undefined}
          aria-hidden
        />
        <StatusIcon status={step.status} size="xs" />
        <span className={classes.name}>{step.name}</span>
        {step.detail && <span className={classes.detail}>{step.detail}</span>}
        <span className={classes.duration}>
          {showDuration
            ? formatDuration(step.durationMs)
            : step.status === 'skipped'
              ? 'Skipped'
              : ''}
        </span>
      </UnstyledButton>

      {expanded && hasLines && (
        <div id={bodyId} className={classes.lines}>
          {step.lines.map((line, i) => {
            const number = startLine + i;
            const isActive = activeLine === number;
            return (
              <div
                key={number}
                className={classes.line}
                data-line={number}
                data-level={line.level}
                data-selected={selectedLine === number || undefined}
              >
                <button
                  type="button"
                  className={classes.number}
                  onClick={() => onLineNumberClick(number)}
                  aria-label={`Copy link to line ${number}`}
                >
                  {number}
                </button>
                {showTimestamps && (
                  <span className={classes.time}>
                    {attemptStart !== null ? formatClock(attemptStart + line.offsetMs) : ''}
                  </span>
                )}
                <span className={classes.text}>
                  {highlight(line.text, query, isActive ? activeOccurrence : null) || ' '}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
});
