export interface Airport {
  code: string;
  name: string;
  city: string;
  country: string;
}

export type Place = { kind: 'airport'; code: string } | { kind: 'city'; city: string };

export const AIRPORTS: Airport[] = [
  { code: 'LHR', name: 'London Heathrow', city: 'London', country: 'United Kingdom' },
  { code: 'LGW', name: 'London Gatwick', city: 'London', country: 'United Kingdom' },
  { code: 'STN', name: 'London Stansted', city: 'London', country: 'United Kingdom' },
  { code: 'LTN', name: 'London Luton', city: 'London', country: 'United Kingdom' },
  { code: 'LCY', name: 'London City', city: 'London', country: 'United Kingdom' },
  {
    code: 'JFK',
    name: 'John F. Kennedy International',
    city: 'New York',
    country: 'United States',
  },
  { code: 'LGA', name: 'LaGuardia', city: 'New York', country: 'United States' },
  { code: 'EWR', name: 'Newark Liberty International', city: 'New York', country: 'United States' },
  { code: 'CDG', name: 'Paris Charles de Gaulle', city: 'Paris', country: 'France' },
  { code: 'ORY', name: 'Paris Orly', city: 'Paris', country: 'France' },
  { code: 'HND', name: 'Tokyo Haneda', city: 'Tokyo', country: 'Japan' },
  { code: 'NRT', name: 'Tokyo Narita', city: 'Tokyo', country: 'Japan' },
  { code: 'MXP', name: 'Milan Malpensa', city: 'Milan', country: 'Italy' },
  { code: 'LIN', name: 'Milan Linate', city: 'Milan', country: 'Italy' },
  { code: 'BGY', name: 'Milan Bergamo', city: 'Milan', country: 'Italy' },
  { code: 'GRU', name: 'São Paulo Guarulhos', city: 'São Paulo', country: 'Brazil' },
  { code: 'CGH', name: 'São Paulo Congonhas', city: 'São Paulo', country: 'Brazil' },
  {
    code: 'SFO',
    name: 'San Francisco International',
    city: 'San Francisco',
    country: 'United States',
  },
  { code: 'LAX', name: 'Los Angeles International', city: 'Los Angeles', country: 'United States' },
  { code: 'ORD', name: "O'Hare International", city: 'Chicago', country: 'United States' },
  { code: 'MIA', name: 'Miami International', city: 'Miami', country: 'United States' },
  { code: 'SEA', name: 'Seattle–Tacoma International', city: 'Seattle', country: 'United States' },
  { code: 'BOS', name: 'Logan International', city: 'Boston', country: 'United States' },
  { code: 'YYZ', name: 'Toronto Pearson', city: 'Toronto', country: 'Canada' },
  { code: 'YVR', name: 'Vancouver International', city: 'Vancouver', country: 'Canada' },
  { code: 'MEX', name: 'Mexico City International', city: 'Mexico City', country: 'Mexico' },
  { code: 'MAD', name: 'Adolfo Suárez Madrid–Barajas', city: 'Madrid', country: 'Spain' },
  { code: 'BCN', name: 'Barcelona–El Prat', city: 'Barcelona', country: 'Spain' },
  { code: 'FCO', name: 'Rome Fiumicino', city: 'Rome', country: 'Italy' },
  { code: 'AMS', name: 'Amsterdam Schiphol', city: 'Amsterdam', country: 'Netherlands' },
  { code: 'FRA', name: 'Frankfurt Airport', city: 'Frankfurt', country: 'Germany' },
  { code: 'BER', name: 'Berlin Brandenburg', city: 'Berlin', country: 'Germany' },
  { code: 'ZRH', name: 'Zurich Airport', city: 'Zurich', country: 'Switzerland' },
  { code: 'LIS', name: 'Lisbon Humberto Delgado', city: 'Lisbon', country: 'Portugal' },
  { code: 'DXB', name: 'Dubai International', city: 'Dubai', country: 'United Arab Emirates' },
  { code: 'SIN', name: 'Singapore Changi', city: 'Singapore', country: 'Singapore' },
  { code: 'HKG', name: 'Hong Kong International', city: 'Hong Kong', country: 'Hong Kong' },
  { code: 'ICN', name: 'Seoul Incheon', city: 'Seoul', country: 'South Korea' },
  { code: 'SYD', name: 'Sydney Kingsford Smith', city: 'Sydney', country: 'Australia' },
  { code: 'MEL', name: 'Melbourne Airport', city: 'Melbourne', country: 'Australia' },
  { code: 'AKL', name: 'Auckland Airport', city: 'Auckland', country: 'New Zealand' },
  { code: 'JNB', name: 'O. R. Tambo International', city: 'Johannesburg', country: 'South Africa' },
];

export const POPULAR: Place[] = [
  { kind: 'city', city: 'London' },
  { kind: 'city', city: 'New York' },
  { kind: 'city', city: 'Paris' },
  { kind: 'city', city: 'Tokyo' },
  { kind: 'airport', code: 'SFO' },
];

const BY_CODE = new Map(AIRPORTS.map((airport) => [airport.code, airport]));
const BY_CITY = new Map<string, Airport[]>();

for (const airport of AIRPORTS) {
  BY_CITY.set(airport.city, [...(BY_CITY.get(airport.city) ?? []), airport]);
}

export function airportFor(code: string) {
  return BY_CODE.get(code)!;
}

export function airportsFor(place: Place) {
  return place.kind === 'airport' ? [airportFor(place.code)] : BY_CITY.get(place.city)!;
}

export function placeKey(place: Place) {
  return `${place.kind}:${place.kind === 'city' ? place.city : place.code}`;
}

export function placeLabel(place: Place) {
  if (place.kind === 'city') {
    return `${place.city} · All airports`;
  }
  const airport = airportFor(place.code);
  return `${airport.code} · ${airport.name}`;
}

export function conflicts(place: Place, other: Place | null) {
  if (!other) {
    return false;
  }
  if (place.kind === 'city' || other.kind === 'city') {
    return airportsFor(place)[0].city === airportsFor(other)[0].city;
  }
  return place.code === other.code;
}

export function normalize(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export interface PlaceRow {
  place: Place;
}

export function searchPlaces(query: string): PlaceRow[] {
  const normalized = normalize(query);
  if (!normalized) {
    return [];
  }

  const exact = AIRPORTS.filter((airport) => airport.code.toLowerCase() === normalized);
  const remaining = AIRPORTS.filter(
    (airport) =>
      !exact.includes(airport) &&
      normalize(`${airport.code} ${airport.name} ${airport.city} ${airport.country}`).includes(
        normalized
      )
  );
  const groups = [...new Set(remaining.map((airport) => airport.city))];
  const rows: PlaceRow[] = exact.map((airport) => ({
    place: { kind: 'airport', code: airport.code },
  }));

  for (const city of groups) {
    const airports = BY_CITY.get(city)!;
    const matchesCity = normalize(`${city} ${airports[0].country}`).includes(normalized);
    const matches = matchesCity
      ? airports.filter((airport) => !exact.includes(airport))
      : remaining.filter((airport) => airport.city === city);
    if (airports.length > 1) {
      rows.push({ place: { kind: 'city', city } });
    }
    for (const airport of matches) {
      rows.push({ place: { kind: 'airport', code: airport.code } });
    }
  }
  return rows;
}
