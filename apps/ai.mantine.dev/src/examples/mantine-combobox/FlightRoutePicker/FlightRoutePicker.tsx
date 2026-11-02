import { useRef, useState } from 'react';
import { IconArrowsExchange, IconCheck, IconMapPin, IconPlaneDeparture } from '@tabler/icons-react';
import {
  ActionIcon,
  Button,
  Combobox,
  Group,
  Stack,
  Text,
  TextInput,
  useCombobox,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  AIRPORTS,
  POPULAR,
  airportFor,
  airportsFor,
  conflicts,
  placeKey,
  placeLabel,
  searchPlaces,
  type Place,
  type PlaceRow,
} from './airports';
import classes from './FlightRoutePicker.module.css';

function optionTitle(place: Place) {
  if (place.kind === 'city') {
    const airport = airportsFor(place)[0];
    return `${place.city}, ${airport.country} · All airports`;
  }
  return `${place.code} · ${airportFor(place.code).name}`;
}

function optionSubtitle(place: Place) {
  if (place.kind === 'city') {
    const airports = airportsFor(place);
    return `${airports.map((airport) => airport.code).join(', ')} · ${airports.length} airports`;
  }
  const airport = airportFor(place.code);
  return `${airport.city}, ${airport.country}`;
}

interface AirportFieldProps {
  label: 'From' | 'To';
  value: Place | null;
  other: Place | null;
  recent: Place[];
  error: string | null;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onPick: (place: Place) => void;
  onEdit: () => void;
}

function AirportField({
  label,
  value,
  other,
  recent,
  error,
  inputRef,
  onPick,
  onEdit,
}: AirportFieldProps) {
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(false);
  const combobox = useCombobox({ onDropdownClose: () => combobox.resetSelectedOption() });
  const rows =
    editing && query.trim()
      ? [{ title: 'Results', entries: searchPlaces(query) }]
      : [
          { title: 'Recent', entries: recent.map((place) => ({ place })) },
          {
            title: 'Popular destinations',
            entries: POPULAR.filter(
              (place) => !recent.some((item) => placeKey(item) === placeKey(place))
            ).map((place) => ({ place })),
          },
        ];

  function pick(place: Place) {
    if (conflicts(place, other)) {
      return;
    }
    combobox.closeDropdown();
    setEditing(false);
    setQuery('');
    onPick(place);
  }

  function renderOption(row: PlaceRow) {
    const { place } = row;
    const disabled = conflicts(place, other);
    return (
      <Combobox.Option
        key={placeKey(place)}
        value={placeKey(place)}
        disabled={disabled}
        active={value !== null && placeKey(value) === placeKey(place)}
        className={classes.option}
      >
        {value && placeKey(value) === placeKey(place) ? (
          <IconCheck size={16} className={classes.optionIcon} aria-hidden="true" />
        ) : (
          <IconMapPin size={16} className={classes.optionIcon} aria-hidden="true" />
        )}
        <span className={classes.optionCopy}>
          <span className={classes.optionTitle}>{optionTitle(place)}</span>
          <span className={classes.optionSubtitle}>
            {disabled
              ? `Selected as ${label === 'From' ? 'destination' : 'departure'}`
              : optionSubtitle(place)}
          </span>
        </span>
      </Combobox.Option>
    );
  }

  return (
    <Combobox
      store={combobox}
      width={360}
      position="bottom-start"
      onOptionSubmit={(key) => {
        const place = rows
          .flatMap((group) => group.entries)
          .find((row) => placeKey(row.place) === key)?.place;
        if (place) {
          pick(place);
        }
      }}
    >
      <Combobox.Target>
        <TextInput
          label={label}
          withAsterisk
          ref={inputRef}
          placeholder={
            label === 'From' ? 'City or departure airport' : 'City or destination airport'
          }
          autoComplete="off"
          value={editing ? query : value ? placeLabel(value) : ''}
          error={error}
          onFocus={(event) => {
            if (value && !editing) {
              event.currentTarget.select();
            }
            combobox.openDropdown();
          }}
          onClick={() => combobox.openDropdown()}
          onChange={(event) => {
            setEditing(true);
            setQuery(event.currentTarget.value);
            combobox.updateSelectedOptionIndex();
            combobox.openDropdown();
            onEdit();
          }}
          onBlur={() => {
            combobox.closeDropdown();
            setEditing(false);
            setQuery('');
          }}
        />
      </Combobox.Target>
      <Combobox.Dropdown className={classes.dropdown}>
        <Combobox.ScrollArea mah={300} viewportProps={{ tabIndex: -1 }}>
          <Combobox.Options>
            {rows.some((group) => group.entries.length > 0) ? (
              rows.map(
                (group) =>
                  group.entries.length > 0 && (
                    <Combobox.Group key={group.title} label={group.title}>
                      {group.entries.map(renderOption)}
                    </Combobox.Group>
                  )
              )
            ) : (
              <Combobox.Empty>No airports found</Combobox.Empty>
            )}
          </Combobox.Options>
        </Combobox.ScrollArea>
      </Combobox.Dropdown>
    </Combobox>
  );
}

export function FlightRoutePicker() {
  const [from, setFrom] = useState<Place | null>(null);
  const [to, setTo] = useState<Place | null>(null);
  const [recent, setRecent] = useState<Place[]>([]);
  const [errors, setErrors] = useState<{ from: string | null; to: string | null }>({
    from: null,
    to: null,
  });
  const [search, setSearch] = useState<{ from: string[]; to: string[] } | null>(null);
  const fromInput = useRef<HTMLInputElement>(null);
  const toInput = useRef<HTMLInputElement>(null);

  function remember(place: Place) {
    setRecent((items) =>
      [place, ...items.filter((item) => placeKey(item) !== placeKey(place))].slice(0, 5)
    );
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!from || !to) {
      setErrors({
        from: from ? null : 'Choose a departure airport',
        to: to ? null : 'Choose a destination airport',
      });
      (from ? toInput : fromInput).current?.focus();
      return;
    }
    const result = {
      from: airportsFor(from).map((airport) => airport.code),
      to: airportsFor(to).map((airport) => airport.code),
    };
    setErrors({ from: null, to: null });
    setSearch(result);
    notifications.show({
      title: 'Searching flights',
      message: `${placeLabel(from)} → ${placeLabel(to)}`,
    });
  }

  return (
    <main className={classes.page}>
      <div className={classes.layout}>
        <div className={classes.intro}>
          <div className={classes.eyebrow}>
            <IconPlaneDeparture size={16} aria-hidden="true" /> PLAN YOUR ROUTE
          </div>
          <h1>Where to next?</h1>
          <Text className={classes.lead}>
            Find a flight between cities or choose a specific airport. We’ll take care of the rest.
          </Text>
        </div>
        <form onSubmit={handleSubmit} noValidate className={classes.form}>
          <div className={classes.fields}>
            <AirportField
              label="From"
              value={from}
              other={to}
              recent={recent}
              error={errors.from}
              inputRef={fromInput}
              onPick={(place) => {
                setFrom(place);
                remember(place);
                setErrors((current) => ({ ...current, from: null }));
                toInput.current?.focus();
              }}
              onEdit={() => {
                setFrom(null);
                setErrors((current) => ({ ...current, from: null }));
              }}
            />
            <ActionIcon
              aria-label="Swap departure and destination"
              title="Swap departure and destination"
              variant="default"
              size="input-sm"
              disabled={!from && !to}
              className={classes.swap}
              onClick={() => {
                setFrom(to);
                setTo(from);
                setErrors({ from: null, to: null });
              }}
            >
              <IconArrowsExchange size={16} aria-hidden="true" />
            </ActionIcon>
            <AirportField
              label="To"
              value={to}
              other={from}
              recent={recent}
              error={errors.to}
              inputRef={toInput}
              onPick={(place) => {
                setTo(place);
                remember(place);
                setErrors((current) => ({ ...current, to: null }));
              }}
              onEdit={() => {
                setTo(null);
                setErrors((current) => ({ ...current, to: null }));
              }}
            />
          </div>
          <Group justify="space-between" align="center" mt="lg" className={classes.footer}>
            <Text size="sm">Choose a city to search all its airports.</Text>
            <Button type="submit">Search flights</Button>
          </Group>
        </form>
        {search && (
          <Stack gap="xs" className={classes.output}>
            <Text fw={600}>Your search</Text>
            <pre aria-label="Flight search JSON">{JSON.stringify(search, null, 2)}</pre>
          </Stack>
        )}
        <Text size="xs" className={classes.footnote}>
          {AIRPORTS.length} airports · 6 multi-airport cities · One easy way to get there
        </Text>
      </div>
    </main>
  );
}
