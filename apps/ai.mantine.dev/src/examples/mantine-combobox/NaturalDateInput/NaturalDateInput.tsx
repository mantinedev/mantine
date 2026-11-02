import { useEffect, useState } from 'react';
import { IconCalendarEvent, IconCheck, IconClock, IconX } from '@tabler/icons-react';
import { Combobox, Group, Input, Text, TextInput, useCombobox } from '@mantine/core';
import { distanceFrom, formatDate, parseNaturalDate, suggestDates } from './date-language';
import styles from './NaturalDateInput.module.css';

export interface NaturalDateInputProps {
  label: string;
  value: Date | null;
  onChange: (date: Date | null) => void;
}

function valueLabel(value: Date | null): string {
  return value
    ? formatDate({
        date: value,
        hasTime: !(
          value.getHours() === 23 &&
          value.getMinutes() === 59 &&
          value.getSeconds() === 59
        ),
      })
    : '';
}

export function NaturalDateInput({ label, value, onChange }: NaturalDateInputProps) {
  const [query, setQuery] = useState(() => valueLabel(value));
  const [error, setError] = useState('');
  const [dirty, setDirty] = useState(false);
  const valueTime = value?.getTime() ?? null;
  useEffect(() => {
    setQuery(valueLabel(value));
    setDirty(false);
    setError('');
  }, [valueTime]);
  const now = new Date();
  const display = dirty || error ? query : valueLabel(value);
  const options = suggestDates(display === valueLabel(value) ? '' : display, now);
  const resolved = parseNaturalDate(display, now);
  const combobox = useCombobox({
    onDropdownClose: () => combobox.resetSelectedOption(),
  });

  useEffect(() => {
    if (!combobox.dropdownOpened) {
      return;
    }
    if (resolved || options.length === 0) {
      combobox.resetSelectedOption();
    } else {
      combobox.selectFirstOption();
    }
  }, [display, combobox.dropdownOpened]);

  function commit(text: string) {
    const result = parseNaturalDate(text, new Date());
    if (!result) {
      setError(`Could not understand “${text.trim()}”`);
      combobox.closeDropdown();
      return;
    }
    onChange(result.date);
    setQuery(formatDate(result));
    setError('');
    setDirty(false);
    combobox.closeDropdown();
  }

  function clear() {
    onChange(null);
    setQuery('');
    setError('');
    setDirty(false);
    combobox.closeDropdown();
  }

  const past = value && value.getTime() < Date.now();

  return (
    <div className={styles.field}>
      <Combobox
        store={combobox}
        position="bottom-start"
        offset={6}
        shadow="md"
        classNames={{ dropdown: styles.dropdown, option: styles.option }}
        onOptionSubmit={(phrase) => commit(phrase)}
      >
        <Combobox.Target>
          <TextInput
            label={label}
            placeholder="Tomorrow at 3pm"
            leftSection={<IconCalendarEvent size={18} stroke={1.7} />}
            rightSection={
              display ? (
                <Input.ClearButton
                  aria-label="Clear due date"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={clear}
                />
              ) : null
            }
            rightSectionPointerEvents={display ? 'all' : 'none'}
            value={display}
            error={error}
            onFocus={(event) => {
              setQuery(display);
              if (value) {
                event.currentTarget.select();
              }
              combobox.openDropdown();
            }}
            onClick={() => combobox.openDropdown()}
            onChange={(event) => {
              setQuery(event.currentTarget.value);
              setDirty(true);
              setError('');
              combobox.openDropdown();
            }}
            onKeyDown={(event) => {
              if (
                event.nativeEvent.isComposing ||
                Reflect.get(event.nativeEvent, 'keyCode') === 229
              ) {
                return;
              }
              if (event.key === 'Escape') {
                setQuery(valueLabel(value));
                setError('');
                setDirty(false);
                combobox.closeDropdown();
              } else if (event.key === 'Enter' && combobox.getSelectedOptionIndex() === -1) {
                event.preventDefault();
                if (!dirty && value) {
                  combobox.closeDropdown();
                } else if (display.trim()) {
                  commit(display);
                } else {
                  clear();
                }
              }
            }}
            onBlur={() => {
              if (combobox.dropdownOpened) {
                if (dirty && display.trim()) {
                  commit(display);
                } else if (dirty && !display.trim()) {
                  clear();
                }
                combobox.closeDropdown();
              }
            }}
          />
        </Combobox.Target>
        <Combobox.Dropdown>
          <Combobox.ScrollArea mah={300} viewportProps={{ tabIndex: -1 }}>
            <Combobox.Options>
              {options.length ? (
                options.map((option) => (
                  <Combobox.Option value={option.phrase} key={option.phrase}>
                    <Group
                      justify="space-between"
                      gap="md"
                      wrap="nowrap"
                      className={styles.optionContent}
                    >
                      <div className={styles.phrase}>
                        <Text size="sm" fw={500} className={styles.optionTitle}>
                          {option.phrase}
                        </Text>
                        <Text size="xs" className={styles.optionDate}>
                          {formatDate(option)}
                        </Text>
                      </div>
                      <Text size="xs" className={styles.distance}>
                        {distanceFrom(option.date, now)}
                      </Text>
                    </Group>
                  </Combobox.Option>
                ))
              ) : (
                <Combobox.Empty role="status" aria-live="polite">
                  Could not understand “{display.trim()}”
                </Combobox.Empty>
              )}
            </Combobox.Options>
          </Combobox.ScrollArea>
        </Combobox.Dropdown>
      </Combobox>
      {past && !error ? (
        <Text size="xs" className={styles.warning} role="status">
          <IconClock size={14} stroke={1.8} /> This date is in the past
        </Text>
      ) : null}
    </div>
  );
}

export function NaturalDateInputDemo() {
  const [date, setDate] = useState<Date | null>(null);
  return (
    <div className={styles.preview}>
      <div className={styles.card}>
        <div className={styles.headingIcon}>
          <IconCalendarEvent size={22} stroke={1.6} />
        </div>
        <Text className={styles.eyebrow} size="xs" fw={700}>
          TASK DETAILS
        </Text>
        <Text component="h1" className={styles.title} fw={650}>
          Set a due date
        </Text>
        <Text size="sm" className={styles.description}>
          Write it the way you would say it — “next Friday” or “in 3 weeks at noon”.
        </Text>
        <NaturalDateInput label="Due date" value={date} onChange={setDate} />
        <div className={styles.selection} aria-live="polite">
          {date ? (
            <>
              <IconCheck size={16} /> <span>Due date selected</span>
            </>
          ) : (
            <>
              <IconX size={16} /> <span>No due date yet</span>
            </>
          )}
        </div>
        <div className={styles.jsonBlock}>
          <Text size="xs" fw={600}>
            Selected value
          </Text>
          <pre aria-label="Selected due date JSON">
            {JSON.stringify(date?.toISOString() ?? null, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}
