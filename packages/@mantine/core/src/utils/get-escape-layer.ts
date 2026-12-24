export function getEscapeLayer(event: Event) {
  return event
    .composedPath()
    .find((target): target is Element =>
      (target as Element).matches?.('[data-mantine-escape-popover], [aria-modal="true"]')
    );
}
