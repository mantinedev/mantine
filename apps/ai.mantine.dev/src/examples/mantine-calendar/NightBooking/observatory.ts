import dayjs from 'dayjs';

export type Instrument = 'imaging camera' | 'spectrograph' | 'photometer';
export type RequestStatus = 'pending' | 'approved';

export interface Proposal {
  code: string;
  pi: string;
  instrument: Instrument;
  quota: number;
}

export interface NightRequest {
  id: string;
  proposal: string;
  first: string;
  last: string;
  status: RequestStatus;
}

export interface Night {
  date: string;
  moonPhase: number;
  illumination: number;
  moonName: string;
  moonSymbol: string;
  bright: boolean;
  sunset: string;
  dusk: string;
  dawn: string;
  darknessHours: number;
  allocation?: string;
  maintenance?: string;
  request?: NightRequest;
}

export interface Observatory {
  today: string;
  semesterStart: string;
  semesterEnd: string;
  proposals: Proposal[];
  requests: NightRequest[];
  nights: Record<string, Night>;
}

const key = (date: dayjs.Dayjs) => date.format('YYYY-MM-DD');
const lunarCycle = 29.530588853;
const newMoonEpoch = Date.UTC(2000, 0, 6, 18, 14);
const skyByMonth = [
  { sunset: '18:10', dusk: '19:35', dawn: '04:50' },
  { sunset: '17:45', dusk: '19:05', dawn: '05:10' },
  { sunset: '17:20', dusk: '18:40', dawn: '05:30' },
  { sunset: '17:05', dusk: '18:25', dawn: '05:45' },
  { sunset: '17:30', dusk: '18:50', dawn: '05:25' },
  { sunset: '18:00', dusk: '19:20', dawn: '05:00' },
];
const moonSymbols = ['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'];
const moonNames = [
  'New moon',
  'Waxing crescent',
  'First quarter',
  'Waxing gibbous',
  'Full moon',
  'Waning gibbous',
  'Last quarter',
  'Waning crescent',
];

export function eachNight(first: string, last: string) {
  const dates: string[] = [];
  for (let date = dayjs(first); !date.isAfter(last); date = date.add(1, 'day')) {
    dates.push(key(date));
  }
  return dates;
}

export function getMoon(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  const days = (Date.UTC(year, month - 1, day, 12) - newMoonEpoch) / 86_400_000;
  const phase = (((days % lunarCycle) + lunarCycle) % lunarCycle) / lunarCycle;
  const illumination = (1 - Math.cos(2 * Math.PI * phase)) / 2;
  const index = Math.round(phase * 8) % 8;
  return {
    phase,
    illumination,
    name: moonNames[index],
    symbol: moonSymbols[index],
    bright: Math.abs(phase - 0.5) * lunarCycle <= 3,
  };
}

export function createObservatory(now = dayjs()): Observatory {
  const today = key(now.startOf('day'));
  const semesterStart = key(now.startOf('month'));
  const semesterEnd = key(now.startOf('month').add(6, 'month').subtract(1, 'day'));
  const proposals: Proposal[] = [
    { code: 'AST-104', pi: 'Dr. Mira Chen', instrument: 'imaging camera', quota: 9 },
    { code: 'AST-205', pi: 'Dr. Mira Chen', instrument: 'spectrograph', quota: 7 },
    { code: 'AST-118', pi: 'Prof. Luis Ortega', instrument: 'photometer', quota: 10 },
    { code: 'AST-301', pi: 'Dr. Leila Rahman', instrument: 'imaging camera', quota: 11 },
    { code: 'AST-404', pi: 'Prof. Tomas Vale', instrument: 'spectrograph', quota: 8 },
  ];
  const requests: NightRequest[] = [];
  const nights: Record<string, Night> = {};
  for (const date of eachNight(semesterStart, semesterEnd)) {
    const monthIndex = dayjs(date).diff(dayjs(semesterStart), 'month');
    const sky = skyByMonth[monthIndex];
    const moon = getMoon(date);
    const dusk = Number(sky.dusk.slice(0, 2)) + Number(sky.dusk.slice(3)) / 60;
    const dawn = Number(sky.dawn.slice(0, 2)) + Number(sky.dawn.slice(3)) / 60;
    nights[date] = {
      date,
      moonPhase: moon.phase,
      illumination: moon.illumination,
      moonName: moon.name,
      moonSymbol: moon.symbol,
      bright: moon.bright,
      ...sky,
      darknessHours: Math.round((24 - dusk + dawn) * 10) / 10,
    };
  }

  for (const [start, length, reason] of [
    [7, 3, 'Mirror recoating'],
    [27, 2, 'Dome repair'],
    [55, 4, 'Camera calibration'],
  ] as const) {
    for (let offset = start; offset < start + length; offset += 1) {
      const night = nights[key(now.add(offset, 'day'))];
      if (night) {
        night.maintenance = reason;
      }
    }
  }

  for (const [code, offset, length, status] of [
    ['AST-104', 18, 2, 'approved'],
    ['AST-205', 35, 1, 'pending'],
  ] as const) {
    const proposal = proposals.find((item) => item.code === code)!;
    let request: NightRequest | null = null;
    for (let start = offset; start < 170; start += 1) {
      const first = key(now.add(start, 'day'));
      const last = key(now.add(start + length - 1, 'day'));
      const dates = eachNight(first, last);
      if (
        first >= today &&
        last <= semesterEnd &&
        dates.every(
          (date) =>
            nights[date] &&
            !nights[date].maintenance &&
            !nights[date].request &&
            (!nights[date].bright || proposal.instrument === 'spectrograph')
        )
      ) {
        request = {
          id: `REQ-${String(requests.length + 1).padStart(3, '0')}`,
          proposal: code,
          first,
          last,
          status,
        };
        requests.push(request);
        for (const date of dates) {
          nights[date].request = request;
        }
        break;
      }
    }
    if (!request) {
      throw new Error(`No available nights for ${code}`);
    }
  }

  let allocated = 0;
  for (let offset = 4; allocated < 25 && offset < 160; offset += 4) {
    const night = nights[key(now.add(offset, 'day'))];
    if (night && !night.maintenance && !night.request) {
      night.allocation = proposals[2 + (allocated % 3)].code;
      allocated += 1;
    }
  }

  return { today, semesterStart, semesterEnd, proposals, requests, nights };
}

export function remainingQuota(proposal: Proposal, requests: NightRequest[]) {
  return (
    proposal.quota -
    requests
      .filter((request) => request.proposal === proposal.code)
      .reduce((sum, request) => sum + eachNight(request.first, request.last).length, 0)
  );
}

export function nightRestriction(night: Night | undefined, proposal: Proposal | null) {
  if (!night) {
    return 'Outside the observing semester';
  }
  if (night.maintenance) {
    return `Maintenance: ${night.maintenance}`;
  }
  if (night.allocation) {
    return `Allocated to ${night.allocation}`;
  }
  if (night.request) {
    return `Your ${night.request.status} request for ${night.request.proposal}`;
  }
  if (night.bright && proposal && proposal.instrument !== 'spectrograph') {
    return 'Bright night: spectrograph only';
  }
  return null;
}

export function getRun(
  observatory: Observatory,
  proposal: Proposal,
  requests: NightRequest[],
  first: string,
  last: string
) {
  const dates = first <= last ? eachNight(first, last) : [];
  const remaining = remainingQuota(proposal, requests);
  if (!dates.length || dates.length > remaining || first < observatory.today) {
    return null;
  }
  const nights = dates.map((date) => observatory.nights[date]);
  if (nights.some((night) => nightRestriction(night, proposal))) {
    return null;
  }
  return {
    first,
    last,
    nights: dates.length,
    darknessHours:
      Math.round(nights.reduce((sum, night) => sum + night.darknessHours, 0) * 10) / 10,
  };
}
