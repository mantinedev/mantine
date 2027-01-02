const morning = { label: 'Morning', value: ['2026-05-12 09:00:00', '2026-05-12 12:00:00'] };
const afternoon = { label: 'Afternoon', value: ['2026-05-12 13:00:00', '2026-05-12 17:00:00'] };

export const dateTimeRangePresets = [morning, afternoon];

export const inlineDateTimeRangePresets = [
  { label: 'Midnight', value: ['2026-05-12 00:00:00', '2026-05-12 06:00:00'] },
  { label: 'Dawn', value: ['2026-05-12 06:00:00', '2026-05-12 09:00:00'] },
  morning,
  { label: 'Noon', value: ['2026-05-12 12:00:00', '2026-05-12 13:00:00'] },
  afternoon,
  { label: 'Evening', value: ['2026-05-12 17:00:00', '2026-05-12 21:00:00'] },
  { label: 'Night', value: ['2026-05-12 21:00:00', '2026-05-12 23:59:00'] },
];
