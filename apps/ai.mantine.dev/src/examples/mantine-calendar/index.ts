import dynamic from 'next/dynamic';
import type { SkillExample } from '../types';

export const CALENDAR_EXAMPLES: SkillExample[] = [
  {
    id: 'rental-booking',
    title: 'Holiday rental booking',
    description:
      'Nightly prices in day cells, booked nights, minimum stay rules, check-out on a booked night',
    prompt: `Build the date picker of a holiday rental page: a guest picks check-in and check-out and sees the price of the stay.

Data:

- nightly prices for the next 12 months, generated relative to today: a base price, higher on Friday and Saturday nights, higher in July and August, and a few holiday nights with their own price
- about 10 existing bookings spread over the next 4 months, generated relative to today
- minimum stay is 2 nights, 3 nights if the stay includes a Saturday night; the longest stay is 21 nights

Calendar:

- two months side by side, one month on screens narrower than a tablet; the past cannot be picked
- every free night shows its price in the day cell; booked nights look unavailable
- check-out may fall on the first night of another booking (the guest leaves that morning), but a stay can never include a booked night
- while check-in is picked and check-out is not, hovering a day previews the stay, and days that cannot be a valid check-out look unavailable
- a stay that breaks a rule is not accepted, and the reason is shown under the calendar ("Stays including a Saturday are at least 3 nights")
- prices and availability are read by screen readers

Value:

- next to the calendar: the dates, the number of nights, the total price and a "Clear dates" button
- "Reserve" shows a short notification and displays the stay as JSON under the component

The component is shown on a demo page that already has a title: do not add a page title or intro text.

Write tests for the component.`,
    component: dynamic(() =>
      import('./RentalBooking/RentalBooking').then((module) => module.RentalBooking)
    ),
    fullWidth: true,
    loadCode: () => import('./RentalBooking/code.json'),
  },
  {
    id: 'night-booking',
    title: 'Telescope night booking',
    description:
      'Moon phase and darkness per night, bright nights per instrument, runs within a quota',
    prompt: `Build the night booking page of a small observatory: astronomers request observing nights on the main telescope.

Data:

- the observing semester runs from the 1st of the current month for 6 months
- 5 hard-coded research proposals (code, principal investigator, instrument: imaging camera, spectrograph or photometer, and a quota of nights for the semester); the current user leads 2 of them
- the moon phase of every night is computed from the date (no library), and each night has hard-coded sunset, astronomical dusk and dawn times that shift through the semester
- about 25 nights already allocated to other proposals, a few maintenance blocks of 2–4 nights each with a reason ("Mirror recoating", "Dome repair"), generated relative to today

Calendar:

- one month at a time on desktop, with the moon phase and the hours of darkness in each night cell; the user can switch between the months of the semester only
- nights within 3 days of the full moon are bright: only the spectrograph can use them, and for imaging and photometer proposals they look unavailable
- allocated nights look taken; maintenance nights look unavailable, and hovering, focusing or clicking one shows its reason under the calendar
- a night belongs to the date it starts on (the run of the night of 12 March ends on the morning of 13 March)

Request:

- the user picks one of their proposals, then a run of consecutive nights on the calendar; while the first night is picked, nights that cannot end the run (it would cross a taken or maintenance night, or a bright night for that instrument, or exceed the remaining quota) look unavailable
- next to the calendar: the run, the number of nights, the total hours of darkness, the remaining quota of the proposal before and after, and a "Request nights" button
- the request lists the user's earlier requests of the semester with their status (pending, approved), and requested nights are shown on the calendar
- the information shown on each night is read by screen readers

Value:

- "Request nights" shows a short notification and displays the request and the proposal's remaining quota as JSON under the component

The component is shown on a demo page that already has a title: do not add a page title or intro text.

Write tests for the component.`,
    component: dynamic(() =>
      import('./NightBooking/NightBooking').then((module) => module.NightBooking)
    ),
    loadCode: () => import('./NightBooking/code.json'),
  },
  {
    id: 'time-off-request-form',
    title: 'Time-off request',
    description:
      'Working days without holidays, blackout periods, teammates away, vacation balance',
    prompt: `Build the time-off request form of an HR app.

Data:

- the current employee has 14 days of vacation left this year
- public holidays for the current and next year, hard-coded with their names
- a blackout period in the last week of each quarter ("Quarter close") when vacation cannot be requested
- about 15 absences of 6 teammates (name, type: vacation, sick leave, conference) over the next 3 months, generated relative to today
- 3 existing requests of the current employee (approved, pending, rejected)

Form:

- type (vacation, unpaid leave, sick leave), the period, a "half day" option for the first or the last day, an optional return-to-work date for sick leave that can be typed
- the period is picked in a date input with a dropdown that shows two months; weekends and public holidays look different from working days and do not count towards the request
- in the dropdown, days on which teammates are away show small marks; hovering or focusing such a day lists who is away under the calendar, and the same text is read by screen readers
- the employee's own existing requests are shown in the dropdown with their status, and a new period cannot overlap a pending or approved one
- a vacation cannot start in the past or touch a blackout period, and its working days cannot exceed the remaining balance; unpaid and sick leave ignore the balance; the form shows the reason when a rule fails
- the form shows the number of working days the request takes and the balance after it

Value:

- "Submit request" shows a short notification and displays the request and the updated list of requests as JSON under the form

The component is shown on a demo page that already has a title: do not add a page title or intro text.

Write tests for the component.`,
    component: dynamic(() =>
      import('./TimeOffRequestForm/TimeOffRequestForm').then((module) => module.TimeOffRequestForm)
    ),
    fullWidth: true,
    loadCode: () => import('./TimeOffRequestForm/code.json'),
  },
  {
    id: 'analytics-period-filter',
    title: 'Analytics period filter',
    description:
      'Range with presets and a maximum length, month picker, fiscal quarters, comparison period',
    prompt: `Build the period filter of an analytics dashboard: a control in the dashboard header that picks the reporting period.

Data:

- the company's fiscal year starts on April 1 and is named by the year it ends in (April 2026 – March 2027 is FY2027); fiscal quarters are Q1 April–June through Q4 January–March
- data exists from January 1 two years ago up to yesterday

Filter:

- three modes: a custom range, a calendar month, a fiscal quarter
- custom range: an input with a dropdown of two months side by side and presets next to them (Last 7 days, Last 30 days, This month, Last month, Year to date); at most 366 days, nothing before the data starts or after yesterday; while the first day is picked, days that would make the range too long look unavailable
- calendar month: a month picker limited to the months that have data
- fiscal quarter: fiscal years with their four quarters, labelled "FY2027 Q1"; quarters that have not started are unavailable, the current one is marked as incomplete
- a "Compare to" option: the previous period of the same length, or the same period one year earlier; the comparison period is shown as text under the filter
- the filter fits on a phone screen

Value:

- every change displays the selected period, its length in days and the comparison period as JSON under the filter

The component is shown on a demo page that already has a title: do not add a page title or intro text.

Write tests for the component.`,
    component: dynamic(() =>
      import('./AnalyticsPeriodFilter/AnalyticsPeriodFilter').then(
        (module) => module.AnalyticsPeriodFilter
      )
    ),
    loadCode: () => import('./AnalyticsPeriodFilter/code.json'),
  },
  {
    id: 'training-activity',
    title: 'Training activity',
    description: 'Year heatmap from month grids, streaks, week picker with goal marks',
    prompt: `Build the activity page of a running app: a year at a glance and the details of a single week.

Data:

- about 220 hard-coded workouts over the last 12 months, generated relative to today: date, type (run, ride, swim), distance, duration; some days have two workouts, there are breaks of a few weeks
- a weekly goal of 4 workouts

Year overview:

- the last 12 months as small month grids (4 per row on desktop, 2 on tablets, 1 on phones), no navigation
- each day is shaded by its total distance on 4 levels of one color, with a legend; days without workouts stay empty
- above the grids: total distance, number of workouts, the longest streak of consecutive days and the current streak, and the number of weeks the goal was met
- the overview is for looking only: its days cannot be clicked or focused

Week details:

- next to the overview, a calendar where a whole week is picked; it shows week numbers, opens on the current week and cannot go before the first month of the overview or into the future
- days with workouts show a small mark per workout type, and weeks that met the goal are visibly marked
- the picked week lists its workouts by day (type, distance, duration, pace) and how many workouts are left to reach the goal
- the workouts of each day are read by screen readers

The component is shown on a demo page that already has a title: do not add a page title or intro text.

Write tests for the component.`,
    component: dynamic(() =>
      import('./TrainingActivity/TrainingActivity').then((module) => module.TrainingActivity)
    ),
    fullWidth: true,
    loadCode: () => import('./TrainingActivity/code.json'),
  },
];
