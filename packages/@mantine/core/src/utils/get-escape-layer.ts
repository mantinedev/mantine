export function getEscapeLayer(event: KeyboardEvent) {
  return event
    .composedPath()
    .find((target): target is Element =>
      (target as Element).matches?.('[data-mantine-escape-popover], [aria-modal="true"]')
    );
}
