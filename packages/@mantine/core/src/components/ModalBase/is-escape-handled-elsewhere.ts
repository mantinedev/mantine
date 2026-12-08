const ESCAPE_BOUNDARY_SELECTOR = '[data-mantine-stop-propagation="true"], [aria-modal="true"]';

export function isEscapeHandledElsewhere(target: EventTarget | null) {
  const boundary = (target as HTMLElement | null)?.closest?.(ESCAPE_BOUNDARY_SELECTOR);
  return boundary?.getAttribute('data-mantine-stop-propagation') === 'true';
}
