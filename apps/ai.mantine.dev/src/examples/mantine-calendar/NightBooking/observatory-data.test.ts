import {
  createObservatoryData,
  eachNight,
  getMoon,
  getSky,
  isBrightNight,
  PROPOSALS,
} from './observatory-data';

const nightsOf = (blocks: { first: string; last: string }[]) =>
  blocks.flatMap((block) => eachNight(block.first, block.last));

describe('moon', () => {
  it('finds the full moon of 24 November 2026', () => {
    expect(getMoon('2026-11-23').name).toBe('Full moon');
  });

  it('finds the new moon of 9 December 2026', () => {
    expect(getMoon('2026-12-08').name).toBe('New moon');
  });

  it('marks 3 nights on each side of the full moon as bright', () => {
    const bright = eachNight('2026-11-15', '2026-12-01').filter(isBrightNight);
    expect(bright).toHaveLength(7);
  });
});

describe('sky', () => {
  it('has longer nights in December than in April', () => {
    expect(getSky('2026-12-15').darknessHours).toBeGreaterThan(getSky('2027-04-15').darknessHours);
  });
});

describe('generated semester', () => {
  const data = createObservatoryData('2026-10-29');

  it('runs from the 1st of the current month for 6 months', () => {
    expect([data.semesterStart, data.semesterEnd]).toEqual(['2026-10-01', '2027-03-31']);
  });

  it('allocates about 25 nights to other proposals', () => {
    expect(nightsOf(data.allocations)).toHaveLength(25);
  });

  it('has maintenance blocks of 2 to 4 nights', () => {
    for (const block of data.maintenance) {
      expect(eachNight(block.first, block.last).length).toBeGreaterThanOrEqual(2);
      expect(eachNight(block.first, block.last).length).toBeLessThanOrEqual(4);
    }
  });

  it('never books a night twice', () => {
    const nights = nightsOf([...data.allocations, ...data.maintenance, ...data.requests]);
    expect(new Set(nights).size).toBe(nights.length);
  });

  it('keeps imaging and photometer nights away from the full moon', () => {
    const dark = [...data.allocations, ...data.requests].filter(
      (block) =>
        PROPOSALS.find((proposal) => proposal.code === block.proposal)!.instrument !==
        'spectrograph'
    );
    expect(nightsOf(dark).some(isBrightNight)).toBe(false);
  });

  it('gives the current user two proposals', () => {
    expect(data.proposals.filter((proposal) => proposal.pi === data.currentUser)).toHaveLength(2);
  });
});
