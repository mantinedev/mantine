import { useEffect, useState } from 'react';
import { IconSearch } from '@tabler/icons-react';
import {
  Avatar,
  Badge,
  Combobox,
  Group,
  Input,
  Pill,
  PillsInput,
  Stack,
  Surface,
  Text,
  Title,
  useCombobox,
} from '@mantine/core';
import { FILTER_KEYS, LABELS, MEMBERS, addDays, type FilterKey } from './data';
import {
  appendToken,
  commitFilters,
  getContext,
  getValues,
  matchIssues,
  resolveValue,
  serializeQuery,
  type SearchQuery,
} from './query';
import classes from './IssueSearchBar.module.css';

const EMPTY_QUERY: SearchQuery = { tokens: [], text: '' };

function readRecent(): SearchQuery[] {
  try {
    const saved = JSON.parse(window.localStorage.getItem('issue-search-recent') || '[]');
    return Array.isArray(saved)
      ? saved
          .filter((item) => item && Array.isArray(item.tokens) && typeof item.text === 'string')
          .slice(0, 5)
      : [];
  } catch {
    return [];
  }
}

export function IssueSearchBar() {
  const [query, setQuery] = useState<SearchQuery>(EMPTY_QUERY);
  const [recent, setRecent] = useState<SearchQuery[]>(readRecent);
  const combobox = useCombobox({ onDropdownClose: () => combobox.resetSelectedOption() });
  const context = getContext(query.text);
  const trailingWord = query.text.match(/(?:^|\s)([^\s:]*)$/)?.[1] ?? '';
  const keyCandidates =
    !context && (query.text === '' || /\s$/.test(query.text) || trailingWord)
      ? FILTER_KEYS.filter(({ key }) => key.startsWith(trailingWord.toLowerCase()))
      : [];
  const valueCandidates = context
    ? getValues(context.key).filter((value) => {
        const member = MEMBERS.find((person) => person.username === value);
        const matches =
          value.includes(context.value.trim().toLowerCase()) ||
          member?.name.toLowerCase().includes(context.value.trim().toLowerCase());
        const used = query.tokens.some(
          (token) => token.key === context.key && token.value === value
        );
        return matches && (!(context.key === 'label' || context.key === 'assignee') || !used);
      })
    : [];
  const showRecent = query.text === '' && recent.length > 0;
  const hasOptions = keyCandidates.length > 0 || valueCandidates.length > 0 || showRecent;
  const issues = matchIssues(query);

  useEffect(() => {
    if (!combobox.dropdownOpened) {
      return;
    }
    if (context && valueCandidates.length > 0 && !resolveValue(context.key, context.value)) {
      combobox.selectFirstOption();
    } else {
      combobox.resetSelectedOption();
    }
  }, [query.text, query.tokens, combobox.dropdownOpened]);

  const saveRecent = (value: SearchQuery) => {
    const normalized = { tokens: value.tokens, text: value.text };
    const signature = serializeQuery(normalized);
    setRecent((current) => {
      const next = [
        normalized,
        ...current.filter((item) => serializeQuery(item) !== signature),
      ].slice(0, 5);
      try {
        window.localStorage.setItem('issue-search-recent', JSON.stringify(next));
      } catch {
        return next;
      }
      return next;
    });
  };

  const runSearch = () => {
    const next = commitFilters(query, true);
    const context = getContext(next.text);
    const submitted =
      context && !resolveValue(context.key, context.value)
        ? { ...next, text: `${next.text} ` }
        : next;
    setQuery(submitted);
    saveRecent(submitted);
    combobox.closeDropdown();
  };

  const handleOption = (option: string) => {
    if (option.startsWith('recent:')) {
      const item = recent[Number(option.slice(7))];
      if (item) {
        setQuery(item);
      }
      combobox.closeDropdown();
      return;
    }
    if (option.startsWith('key:')) {
      const key = option.slice(4) as FilterKey;
      const prefix = query.text.slice(0, query.text.length - trailingWord.length);
      setQuery({ ...query, text: `${prefix}${key}:` });
      combobox.openDropdown();
      return;
    }
    if (option.startsWith('value:') && context) {
      const value = option.slice(6);
      setQuery({
        tokens: appendToken(query.tokens, { key: context.key, value }),
        text: query.text.slice(0, context.start).trim()
          ? `${query.text.slice(0, context.start).trim()} `
          : '',
      });
      combobox.openDropdown();
    }
  };

  const clear = () => {
    setQuery(EMPTY_QUERY);
    combobox.closeDropdown();
  };

  return (
    <main className={classes.page}>
      <Stack gap="xl">
        <div>
          <Title order={1} c="var(--mantine-color-bright)">
            Issues
          </Title>
          <Text size="sm" mt="xs">
            Search issues by title or add filters for people, labels, priority and due date.
          </Text>
        </div>

        <Combobox
          store={combobox}
          onOptionSubmit={handleOption}
          position="bottom-start"
          shadow="md"
        >
          <Combobox.DropdownTarget>
            <PillsInput
              label="Search issues"
              rightSection={
                query.tokens.length || query.text ? (
                  <Input.ClearButton
                    aria-label="Clear search"
                    onClick={(event) => {
                      event.stopPropagation();
                      clear();
                    }}
                  />
                ) : (
                  <IconSearch size={16} />
                )
              }
              rightSectionPointerEvents="all"
              onClick={() => combobox.openDropdown()}
            >
              <Pill.Group>
                {query.tokens.map((token, index) => (
                  <Pill
                    key={`${token.key}:${token.value}:${index}`}
                    withRemoveButton
                    removeButtonProps={{
                      'aria-label': `Remove ${token.key}:${token.value}`,
                      'aria-hidden': false,
                    }}
                    onRemove={() =>
                      setQuery((current) => ({
                        ...current,
                        tokens: current.tokens.filter((_, position) => position !== index),
                      }))
                    }
                  >
                    {token.key}:{token.value}
                  </Pill>
                ))}
                <Combobox.EventsTarget>
                  <PillsInput.Field
                    aria-label="Search issues"
                    placeholder={
                      query.tokens.length
                        ? 'Add a filter or search text'
                        : 'Search by title or type status:, label:…'
                    }
                    value={query.text}
                    onFocus={() => combobox.openDropdown()}
                    onBlur={() => combobox.closeDropdown()}
                    onChange={(event) => {
                      const text = event.currentTarget.value;
                      setQuery((current) => commitFilters({ ...current, text }));
                      combobox.resetSelectedOption();
                      combobox.openDropdown();
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Backspace' && query.text === '' && query.tokens.length) {
                        event.preventDefault();
                        setQuery((current) => ({
                          ...current,
                          tokens: current.tokens.slice(0, -1),
                        }));
                      }
                      if (event.key === ' ' && query.text) {
                        const next = commitFilters({ ...query, text: `${query.text} ` });
                        if (next.tokens !== query.tokens) {
                          event.preventDefault();
                          setQuery(next);
                        }
                      }
                      if (event.key === 'Enter' && combobox.getSelectedOptionIndex() === -1) {
                        event.preventDefault();
                        runSearch();
                      }
                    }}
                  />
                </Combobox.EventsTarget>
              </Pill.Group>
            </PillsInput>
          </Combobox.DropdownTarget>
          <Combobox.Dropdown hidden={!hasOptions}>
            <Combobox.ScrollArea mah={300} viewportProps={{ tabIndex: -1 }}>
              <Combobox.Options>
                {keyCandidates.length > 0 && (
                  <Combobox.Group label="Filters">
                    {keyCandidates.map(({ key, description }) => (
                      <Combobox.Option key={key} value={`key:${key}`} className={classes.option}>
                        <Text size="sm" className={classes.optionTitle}>
                          {key}:
                        </Text>
                        <Text size="xs" className={classes.optionMeta}>
                          {description}
                        </Text>
                      </Combobox.Option>
                    ))}
                  </Combobox.Group>
                )}
                {context && valueCandidates.length > 0 && (
                  <Combobox.Group label={`${context.key}: values`}>
                    {valueCandidates.map((value) => {
                      const member = MEMBERS.find((person) => person.username === value);
                      const label = LABELS.find((item) => item.name === value);
                      return (
                        <Combobox.Option
                          key={value}
                          value={`value:${value}`}
                          className={classes.option}
                        >
                          <Group gap="sm" wrap="nowrap">
                            {member && (
                              <Avatar size="sm" color="blue">
                                {member.initials}
                              </Avatar>
                            )}
                            {label && <span className={classes.dot} data-color={label.color} />}
                            <span className={classes.optionTitle}>{member?.name ?? value}</span>
                            {member && <span className={classes.optionMeta}>@{value}</span>}
                          </Group>
                        </Combobox.Option>
                      );
                    })}
                  </Combobox.Group>
                )}
                {showRecent && (
                  <Combobox.Group label="Recent searches">
                    {recent.slice(0, 3).map((item, index) => (
                      <Combobox.Option key={index} value={`recent:${index}`}>
                        {serializeQuery(item) || 'All issues'}
                      </Combobox.Option>
                    ))}
                  </Combobox.Group>
                )}
              </Combobox.Options>
            </Combobox.ScrollArea>
          </Combobox.Dropdown>
        </Combobox>

        <section aria-label="Matching issues">
          <Group justify="space-between" mb="sm">
            <Title order={2} c="var(--mantine-color-bright)" size="h3">
              Results
            </Title>
            <Text size="sm" aria-live="polite">
              {issues.length} {issues.length === 1 ? 'issue' : 'issues'} found
            </Text>
          </Group>
          <Stack gap="xs">
            {issues.length ? (
              issues.slice(0, 10).map((issue) => (
                <Surface key={issue.number} withBorder p="sm">
                  <Group justify="space-between" align="flex-start" gap="sm" wrap="nowrap">
                    <div className={classes.issueContent}>
                      <Text size="sm" className={classes.issueTitle}>
                        #{issue.number} · {issue.title}
                      </Text>
                      <Group gap="xs" mt={4}>
                        <Text size="xs">Opened by @{issue.author}</Text>
                        {issue.assignees.length > 0 && (
                          <Text size="xs">
                            Assigned to {issue.assignees.map((name) => `@${name}`).join(', ')}
                          </Text>
                        )}
                        <Text size="xs">
                          {issue.dueOffset === null
                            ? 'No due date'
                            : `Due ${addDays(new Date(), issue.dueOffset).toLocaleDateString()}`}
                        </Text>
                      </Group>
                      <Group gap="xs" mt="xs">
                        {issue.labels.map((name) => {
                          const label = LABELS.find((item) => item.name === name)!;
                          return (
                            <Badge
                              key={name}
                              variant="default"
                              size="sm"
                              leftSection={
                                <span className={classes.dot} data-color={label.color} />
                              }
                            >
                              {name}
                            </Badge>
                          );
                        })}
                      </Group>
                    </div>
                    <Stack gap={4} align="flex-end" className={classes.issueState}>
                      <Badge variant="default" size="sm">
                        {issue.status}
                      </Badge>
                      <Text size="xs">{issue.priority} priority</Text>
                    </Stack>
                  </Group>
                </Surface>
              ))
            ) : (
              <Text size="sm">No issues match this search.</Text>
            )}
          </Stack>
        </section>
      </Stack>
    </main>
  );
}
