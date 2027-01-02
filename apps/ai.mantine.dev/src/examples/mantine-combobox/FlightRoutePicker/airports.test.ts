import { AIRPORTS, airportsFor, conflicts, searchPlaces } from './airports';

describe('airports', () => {
  it('includes the required multi-airport cities', () => {
    expect(AIRPORTS.length).toBeGreaterThanOrEqual(40);
    expect(airportsFor({ kind: 'city', city: 'London' }).map((airport) => airport.code)).toEqual([
      'LHR',
      'LGW',
      'STN',
      'LTN',
      'LCY',
    ]);
    expect(airportsFor({ kind: 'city', city: 'New York' }).map((airport) => airport.code)).toEqual([
      'JFK',
      'LGA',
      'EWR',
    ]);
    expect(airportsFor({ kind: 'city', city: 'Paris' }).map((airport) => airport.code)).toEqual([
      'CDG',
      'ORY',
    ]);
    expect(airportsFor({ kind: 'city', city: 'Tokyo' }).map((airport) => airport.code)).toEqual([
      'HND',
      'NRT',
    ]);
    expect(airportsFor({ kind: 'city', city: 'Milan' }).map((airport) => airport.code)).toEqual([
      'MXP',
      'LIN',
      'BGY',
    ]);
    expect(airportsFor({ kind: 'city', city: 'São Paulo' }).map((airport) => airport.code)).toEqual(
      ['GRU', 'CGH']
    );
  });

  it('puts an exact airport code before other results', () => {
    expect(searchPlaces('LHR')[0].place).toEqual({ kind: 'airport', code: 'LHR' });
  });

  it('matches city, airport, country and case-insensitive text', () => {
    expect(
      searchPlaces('HEATHROW').some(
        (row) => row.place.kind === 'airport' && row.place.code === 'LHR'
      )
    ).toBe(true);
    expect(
      searchPlaces('japan').some((row) => row.place.kind === 'city' && row.place.city === 'Tokyo')
    ).toBe(true);
  });

  it('keeps a multi-airport city option before an airport-name match', () => {
    expect(searchPlaces('Heathrow').map((row) => row.place)).toEqual([
      { kind: 'city', city: 'London' },
      { kind: 'airport', code: 'LHR' },
    ]);
  });

  it('ignores accents for city and airport names', () => {
    expect(searchPlaces('sao').map((row) => row.place)).toContainEqual({
      kind: 'city',
      city: 'São Paulo',
    });
    expect(searchPlaces('sao').map((row) => row.place)).toContainEqual({
      kind: 'airport',
      code: 'GRU',
    });
  });

  it('conflicts a city with each of its airports, but not two distinct airports', () => {
    expect(conflicts({ kind: 'city', city: 'London' }, { kind: 'airport', code: 'LHR' })).toBe(
      true
    );
    expect(conflicts({ kind: 'airport', code: 'LGW' }, { kind: 'city', city: 'London' })).toBe(
      true
    );
    expect(conflicts({ kind: 'airport', code: 'LHR' }, { kind: 'airport', code: 'LGW' })).toBe(
      false
    );
    expect(conflicts({ kind: 'airport', code: 'LHR' }, { kind: 'airport', code: 'LHR' })).toBe(
      true
    );
  });
});
