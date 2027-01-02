import dayjs from 'dayjs';
import {
  createObservatory,
  eachNight,
  getMoon,
  getRun,
  nightRestriction,
  remainingQuota,
} from './observatory';

const data = createObservatory(dayjs('2026-11-04'));
const mine = data.proposals.slice(0, 2);

it('generates six months, five proposals, two existing requests and 25 allocations', () => {
  expect(data.semesterStart).toBe('2026-11-01');
  expect(data.semesterEnd).toBe('2027-04-30');
  expect(Object.keys(data.nights)).toHaveLength(181);
  expect(data.proposals).toHaveLength(5);
  expect(mine.map((item) => item.pi)).toEqual(['Dr. Mira Chen', 'Dr. Mira Chen']);
  expect(data.requests.map((request) => request.status)).toEqual(['approved', 'pending']);
  expect(Object.values(data.nights).filter((night) => night.allocation)).toHaveLength(25);
  expect(
    Object.values(data.nights).filter((night) => night.maintenance).length
  ).toBeGreaterThanOrEqual(6);
});

it('computes moon phase and changing night hours from the date without a moon library', () => {
  expect(getMoon('2000-01-07').illumination).toBeLessThan(0.01);
  expect(getMoon('2000-01-21').bright).toBe(true);
  expect(data.nights['2026-11-04'].darknessHours).not.toBe(data.nights['2027-01-04'].darknessHours);
  expect(data.nights['2026-11-04'].dawn).toMatch(/^\d{2}:\d{2}$/);
});

it('counts the final night and rejects runs that exceed the remaining quota', () => {
  const proposal = mine[1];
  const first = Object.keys(data.nights).find((date) =>
    getRun(data, proposal, data.requests, date, dayjs(date).add(1, 'day').format('YYYY-MM-DD'))
  )!;
  const last = dayjs(first).add(1, 'day').format('YYYY-MM-DD');
  expect(getRun(data, proposal, data.requests, first, last)).toEqual({
    first,
    last,
    nights: 2,
    darknessHours: data.nights[first].darknessHours + data.nights[last].darknessHours,
  });
  expect(
    getRun(data, proposal, data.requests, first, dayjs(first).add(7, 'day').format('YYYY-MM-DD'))
  ).toBeNull();
  expect(remainingQuota(proposal, data.requests)).toBe(6);
});

it('blocks maintenance and existing requests, and reserves bright nights for the spectrograph', () => {
  const maintenance = Object.values(data.nights).find((night) => night.maintenance)!;
  expect(nightRestriction(maintenance, mine[0])).toContain('Maintenance');
  const existing = data.nights[data.requests[0].first];
  expect(nightRestriction(existing, mine[0])).toContain('approved request');
  const bright = Object.values(data.nights).find(
    (night) =>
      night.date >= data.today &&
      night.bright &&
      !night.maintenance &&
      !night.request &&
      !night.allocation
  )!;
  expect(nightRestriction(bright, mine[0])).toContain('spectrograph only');
  expect(nightRestriction(bright, mine[1])).toBeNull();
});

it('seeds requests only on nights allowed for their instruments', () => {
  for (const today of ['2026-11-04', '2026-11-20', '2027-01-29']) {
    const observatory = createObservatory(dayjs(today));
    for (const request of observatory.requests) {
      for (const date of eachNight(request.first, request.last)) {
        const night = observatory.nights[date];
        expect(night.maintenance).toBeUndefined();
        expect(night.allocation).toBeUndefined();
      }
    }
    const imagingRequests = observatory.requests.filter(
      (request) =>
        observatory.proposals.find((item) => item.code === request.proposal)?.instrument !==
        'spectrograph'
    );
    expect(
      imagingRequests
        .flatMap((request) => eachNight(request.first, request.last))
        .every((date) => !observatory.nights[date].bright)
    ).toBe(true);
  }
});

it('iterates through consecutive nights including both endpoints', () => {
  expect(eachNight('2026-12-31', '2027-01-02')).toEqual(['2026-12-31', '2027-01-01', '2027-01-02']);
});
