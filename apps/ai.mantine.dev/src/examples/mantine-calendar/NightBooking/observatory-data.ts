import dayjs from 'dayjs';

export type Instrument = 'imaging' | 'spectrograph' | 'photometer';

export const INSTRUMENT_LABELS: Record<Instrument, string> = {
  imaging: 'Imaging camera',
  spectrograph: 'Spectrograph',
  photometer: 'Photometer',
};

export interface Proposal {
  code: string;
  title: string;
  pi: string;
  instrument: Instrument;
  quota: number;
}

export interface Allocation {
  proposal: string;
  first: string;
  last: string;
}

export interface MaintenanceBlock {
  first: string;
  last: string;
  reason: string;
}

export type RequestStatus = 'pending' | 'approved';

export interface NightRequest {
  id: string;
  proposal: string;
  first: string;
  last: string;
  nights: number;
  darknessHours: number;
  status: RequestStatus;
}

export interface ObservatoryData {
  today: string;
  semesterStart: string;
  semesterEnd: string;
  currentUser: string;
  proposals: Proposal[];
  allocations: Allocation[];
  maintenance: MaintenanceBlock[];
  requests: NightRequest[];
}

export const CURRENT_USER = 'Dr. Ana Moreno';

export const PROPOSALS: Proposal[] = [
  {
    code: 'GAL-112',
    title: 'Stellar halos of dwarf galaxies',
    pi: CURRENT_USER,
    instrument: 'imaging',
    quota: 8,
  },
  {
    code: 'SNE-207',
    title: 'Late-time spectra of type Ia supernovae',
    pi: CURRENT_USER,
    instrument: 'spectrograph',
    quota: 10,
  },
  {
    code: 'EXO-031',
    title: 'Transit timing of hot Jupiters',
    pi: 'Dr. Kemi Okafor',
    instrument: 'photometer',
    quota: 12,
  },
  {
    code: 'QSO-084',
    title: 'Absorption lines in bright quasars',
    pi: 'Dr. Laszlo Varga',
    instrument: 'spectrograph',
    quota: 14,
  },
  {
    code: 'CLU-156',
    title: 'Weak lensing around galaxy clusters',
    pi: 'Dr. Hanna Lindqvist',
    instrument: 'imaging',
    quota: 9,
  },
];

// Moon

const SYNODIC_MONTH = 29.530588853;
const REFERENCE_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
const DAY_MS = 86_400_000;

const MOON_PHASES = [
  'New moon',
  'Waxing crescent',
  'First quarter',
  'Waxing gibbous',
  'Full moon',
  'Waning gibbous',
  'Last quarter',
  'Waning crescent',
];

export interface MoonInfo {
  /** 0 = new moon, 0.5 = full moon */
  phase: number;
  illumination: number;
  name: string;
  daysFromFull: number;
}

/** Moon at the middle of the night that starts on `date` */
export function getMoon(date: string): MoonInfo {
  const [year, month, day] = date.split('-').map(Number);
  const midnight = Date.UTC(year, month - 1, day + 1);
  const days = (midnight - REFERENCE_NEW_MOON) / DAY_MS;
  const age = ((days % SYNODIC_MONTH) + SYNODIC_MONTH) % SYNODIC_MONTH;
  const phase = age / SYNODIC_MONTH;

  return {
    phase,
    illumination: (1 - Math.cos(2 * Math.PI * phase)) / 2,
    name: MOON_PHASES[Math.round(phase * 8) % 8],
    daysFromFull: Math.abs(age - SYNODIC_MONTH / 2),
  };
}

/** The full moon night and the 3 nights on each side of it */
export const isBrightNight = (date: string) => getMoon(date).daysFromFull < 3.5;

// Sky: sunset, end of astronomical dusk and start of astronomical dawn on the 15th of each month,
// in minutes after local midnight; dawn is the next morning

const SKY_BY_MONTH: [sunset: string, dusk: string, dawn: string][] = [
  ['16:55', '18:35', '05:50'],
  ['17:30', '19:05', '05:30'],
  ['18:00', '19:35', '04:55'],
  ['18:30', '20:10', '04:10'],
  ['19:00', '20:50', '03:25'],
  ['19:25', '21:25', '02:55'],
  ['19:20', '21:15', '03:15'],
  ['18:50', '20:30', '03:55'],
  ['18:05', '19:35', '04:35'],
  ['17:20', '18:50', '05:05'],
  ['16:50', '18:20', '05:35'],
  ['16:40', '18:20', '05:55'],
];

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

const toTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

export interface SkyInfo {
  sunset: string;
  dusk: string;
  dawn: string;
  darknessHours: number;
}

export function getSky(date: string): SkyInfo {
  const day = dayjs(date);
  const middle = day.date(15);
  const from = day.date() >= 15 ? middle : middle.subtract(1, 'month');
  const to = from.add(1, 'month');
  const share = day.diff(from, 'day') / to.diff(from, 'day');
  const [sunset, dusk, dawn] = [0, 1, 2].map((index) => {
    const a = toMinutes(SKY_BY_MONTH[from.month()][index]);
    const b = toMinutes(SKY_BY_MONTH[to.month()][index]);
    return Math.round(a + (b - a) * share);
  });

  return {
    sunset: toTime(sunset),
    dusk: toTime(dusk),
    dawn: toTime(dawn),
    darknessHours: Math.round((dawn + 24 * 60 - dusk) / 6) / 10,
  };
}

// Generated schedule

const format = (date: dayjs.Dayjs) => date.format('YYYY-MM-DD');

export function eachNight(first: string, last: string) {
  const nights: string[] = [];
  for (let day = dayjs(first); format(day) <= last; day = day.add(1, 'day')) {
    nights.push(format(day));
  }
  return nights;
}

export const sumDarkness = (first: string, last: string) =>
  Math.round(
    eachNight(first, last).reduce((sum, night) => sum + getSky(night).darknessHours, 0) * 10
  ) / 10;

const MAINTENANCE_PLAN = [
  { offset: 6, length: 3, reason: 'Mirror recoating' },
  { offset: 47, length: 2, reason: 'Dome repair' },
  { offset: 95, length: 4, reason: 'Spectrograph cooling service' },
  { offset: 131, length: 2, reason: 'Dome repair' },
];

const ALLOCATION_PLAN = [
  { proposal: 'QSO-084', offset: 1, length: 2 },
  { proposal: 'EXO-031', offset: 10, length: 3 },
  { proposal: 'CLU-156', offset: 15, length: 2 },
  { proposal: 'QSO-084', offset: 26, length: 3 },
  { proposal: 'EXO-031', offset: 38, length: 2 },
  { proposal: 'CLU-156', offset: 44, length: 3 },
  { proposal: 'QSO-084', offset: 57, length: 2 },
  { proposal: 'EXO-031', offset: 68, length: 3 },
  { proposal: 'CLU-156', offset: 76, length: 2 },
  { proposal: 'QSO-084', offset: 88, length: 3 },
];

const REQUEST_PLAN: { proposal: string; offset: number; length: number; status: RequestStatus }[] =
  [
    { proposal: 'GAL-112', offset: 19, length: 2, status: 'approved' },
    { proposal: 'SNE-207', offset: 30, length: 3, status: 'approved' },
    { proposal: 'SNE-207', offset: 64, length: 2, status: 'pending' },
    { proposal: 'GAL-112', offset: 100, length: 3, status: 'pending' },
  ];

export function createObservatoryData(today = format(dayjs())): ObservatoryData {
  const semesterStart = format(dayjs(today).startOf('month'));
  const semesterEnd = format(dayjs(semesterStart).add(6, 'month').subtract(1, 'day'));
  const occupied = new Set<string>();

  // Finds the first free run of `length` nights at or after today + offset
  const place = (offset: number, length: number, allowBright: boolean) => {
    for (let shift = 0; shift < 30; shift += 1) {
      const first = format(dayjs(today).add(offset + shift, 'day'));
      const last = format(dayjs(first).add(length - 1, 'day'));
      const nights = eachNight(first, last);
      if (
        last <= semesterEnd &&
        nights.every((night) => !occupied.has(night) && (allowBright || !isBrightNight(night)))
      ) {
        nights.forEach((night) => occupied.add(night));
        return { first, last };
      }
    }
    return null;
  };

  const instrumentOf = (code: string) =>
    PROPOSALS.find((proposal) => proposal.code === code)!.instrument;

  const maintenance = MAINTENANCE_PLAN.flatMap(({ offset, length, reason }) => {
    const run = place(offset, length, true);
    return run ? [{ ...run, reason }] : [];
  });

  const allocations = ALLOCATION_PLAN.flatMap(({ proposal, offset, length }) => {
    const run = place(offset, length, instrumentOf(proposal) === 'spectrograph');
    return run ? [{ ...run, proposal }] : [];
  });

  const requests = REQUEST_PLAN.flatMap(({ proposal, offset, length, status }, index) => {
    const run = place(offset, length, instrumentOf(proposal) === 'spectrograph');
    return run
      ? [
          {
            id: `REQ-${String(index + 1).padStart(3, '0')}`,
            proposal,
            ...run,
            nights: length,
            darknessHours: sumDarkness(run.first, run.last),
            status,
          },
        ]
      : [];
  });

  return {
    today,
    semesterStart,
    semesterEnd,
    currentUser: CURRENT_USER,
    proposals: PROPOSALS,
    allocations,
    maintenance,
    requests,
  };
}

export function formatRun(first: string, last: string) {
  const start = dayjs(first);
  const end = dayjs(last);
  if (first === last) {
    return start.format('D MMMM YYYY');
  }
  if (start.year() !== end.year()) {
    return `${start.format('D MMMM YYYY')} – ${end.format('D MMMM YYYY')}`;
  }
  if (start.month() !== end.month()) {
    return `${start.format('D MMMM')} – ${end.format('D MMMM YYYY')}`;
  }
  return `${start.format('D')}–${end.format('D MMMM YYYY')}`;
}
