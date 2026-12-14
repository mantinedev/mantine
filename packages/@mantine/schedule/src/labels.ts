export interface ScheduleLabels {
  day: string;
  week: string;
  month: string;
  year: string;
  allDay: string;
  /** @deprecated Not used, `WeekView` weekday buttons are labelled by their visible text */
  weekday: string;
  timeSlot: string;
  today: string;
  next: string;
  previous: string;
  more: string;
  selectMonth: string;
  selectYear: string;
  switchToDayView: string;
  switchToWeekView: string;
  switchToMonthView: string;
  switchToYearView: string;
  viewSelectLabel: string;
  noEvents: string;
  moreLabel: (hiddenEventsCount: number) => string;
  weekNumber: (weekNumber: number) => string;
  resource?: string;
  resources?: string;
  resourceSlot?: string;
  agenda?: string;
}

export const DEFAULT_SCHEDULE_LABELS: ScheduleLabels = {
  today: 'Today',
  next: 'Next',
  previous: 'Previous',
  more: 'More',
  day: 'Day',
  week: 'Week',
  month: 'Month',
  year: 'Year',
  allDay: 'All day',
  weekday: 'Weekday',
  timeSlot: 'Time slot',
  selectMonth: 'Select month',
  selectYear: 'Select year',
  switchToDayView: 'Switch to day view',
  switchToWeekView: 'Switch to week view',
  switchToMonthView: 'Switch to month view',
  switchToYearView: 'Switch to year view',
  viewSelectLabel: 'Calendar view',
  noEvents: 'No events',
  moreLabel: (hiddenEventsCount: number) => `+${hiddenEventsCount} more`,
  weekNumber: (weekNumber: number) => `Week ${weekNumber}`,
  resource: 'Resource',
  resources: 'Resources',
  resourceSlot: 'Resource time slot',
  agenda: 'Agenda',
};

export type ScheduleLabelsOverride = Partial<ScheduleLabels>;

export function getLabel<K extends keyof ScheduleLabels>(
  key: K,
  override?: ScheduleLabelsOverride
): ScheduleLabels[K] {
  if (override) {
    return { ...DEFAULT_SCHEDULE_LABELS, ...override }[key];
  }

  return DEFAULT_SCHEDULE_LABELS[key];
}
