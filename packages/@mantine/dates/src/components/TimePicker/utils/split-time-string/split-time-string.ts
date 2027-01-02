export function splitTimeString(timeString: string, defaultSeconds: number | null = null) {
  const [hours = null, minutes = null, seconds = defaultSeconds] = timeString
    .split(':')
    .map((part) => (Number.isNaN(Number(part)) ? null : Number(part)));
  return { hours, minutes, seconds };
}
