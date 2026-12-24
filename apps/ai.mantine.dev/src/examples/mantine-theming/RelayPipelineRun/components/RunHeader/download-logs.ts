import type { Run } from '../../data/types';
import { formatClock } from '../../lib/format';
import { viewAttempt } from '../../state/selectors';

export function downloadText(fileName: string, text: string, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

/** Logs of the latest attempt of every job, as one text file */
export function downloadRunLogs(run: Run) {
  const now = Date.now();
  const parts: string[] = [];
  run.jobs.forEach((job) => {
    const last = job.attempts.at(-1);
    parts.push(`=== ${job.name}${last ? ` (attempt ${last.number})` : ''} ===`);
    if (!last) {
      parts.push(job.idleReason ?? 'This job did not run.', '');
      return;
    }
    const attempt = viewAttempt(last, now);
    attempt.steps.forEach((step) => {
      parts.push(`--- ${step.name} (${step.status}) ---`);
      step.lines.forEach((line) => {
        parts.push(
          `${attempt.startedAt ? formatClock(attempt.startedAt + line.offsetMs) : ''} ${line.text}`
        );
      });
    });
    parts.push('');
  });
  downloadText(`${run.projectId}-run-${run.number}-logs.txt`, parts.join('\n'));
}
