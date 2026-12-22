const codes = new Map(
  Object.entries({
    Tab: 48,
    Enter: 36,
    Space: 49,
    Escape: 53,
    Backspace: 51,
    Delete: 117,
    Home: 115,
    End: 119,
    PageUp: 116,
    PageDown: 121,
    ArrowLeft: 123,
    ArrowRight: 124,
    ArrowDown: 125,
    ArrowUp: 126,
    F3: 99,
    F4: 118,
  })
);

const voiceOverSteps = new Set([
  'VO+ArrowRight',
  'VO+ArrowLeft',
  'VO+Shift+ArrowDown',
  'VO+Shift+ArrowUp',
  'VO+Space',
  'VO+F3',
  'VO+F4',
]);

function parseStep(step: string) {
  if (/^wait:\d+$/.test(step)) {
    const ms = Number(step.slice(5));
    if (ms > 0 && ms <= 30000) {
      return { step, ms };
    }
  }
  if (/^text:[^\p{Cc}\p{Zl}\p{Zp}]+$/u.test(step)) {
    return { step, text: step.slice(5) };
  }

  const parts = step.split('+');
  const key = parts.pop()!;
  const code = codes.get(key);
  const voiceOver = voiceOverSteps.has(step);
  const option = parts[0] === 'Option';
  if (!voiceOver && (key === 'F3' || key === 'F4')) {
    throw new Error(`Use VO+${key} to describe focus.`);
  }
  if (voiceOver || option) {
    parts.shift();
  }
  const shift = parts[0] === 'Shift';
  if (shift) {
    parts.shift();
  }
  if (code === undefined || parts.length) {
    throw new Error(`Unknown step "${step}". See npm run vo -- --help.`);
  }
  return { step, code, voiceOver, option, shift };
}

export function parseSession([command, target, ...steps]: string[]) {
  if (command === 'doctor' && target === undefined) {
    return { doctor: true };
  }
  if (command !== 'run' || !target || !steps.length) {
    throw new Error('Expected doctor or run <url> <step> ... See npm run vo -- --help.');
  }
  const url = new URL(target);
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('Use an HTTP or HTTPS URL.');
  }
  return { url: url.href, steps: steps.map(parseStep) };
}

export function getSessionTiming(until: string | undefined) {
  if (until === undefined) {
    return {};
  }

  const cutoff = Date.parse(until);
  if (!Number.isFinite(cutoff) || !/T\d\d:\d\d(:\d\d(\.\d+)?)?(Z|[+-]\d\d:\d\d)$/.test(until)) {
    throw new Error('MANTINE_VO_UNTIL must be an ISO timestamp with Z or a UTC offset.');
  }

  const now = Date.now();
  const deadline = cutoff - 10000;
  if (deadline <= now) {
    throw new Error('Desktop deadline reached. Reserve at least 10 seconds for cleanup.');
  }

  return { deadline, timeout: cutoff - now };
}
