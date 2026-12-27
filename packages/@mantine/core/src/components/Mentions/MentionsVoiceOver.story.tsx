import { useLayoutEffect, useRef, useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { type ComboboxVirtualizerProps, useCombobox } from '../Combobox';
import { Modal } from '../Modal';
import { Mentions } from './Mentions';
import type { MentionDataFn, MentionItem } from './Mentions.types';

export default { title: 'VoiceOver/Mentions' };

const people = [
  { id: 'ada', display: 'Ada' },
  { id: 'alan', display: 'Alan' },
  { id: 'alma', display: 'Alma' },
  { id: 'ben', display: 'Ben' },
];

const topics = [
  { id: 'news', display: 'News' },
  { id: 'bugs', display: 'Bugs' },
];

function StoreReadback({ virtual }: { virtual: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState(false);
  const store = useCombobox({ opened, onOpenedChange: setOpened });

  useLayoutEffect(() => {
    if (opened && root.current) {
      const { dataset } = root.current;
      dataset.openings = String(Number(dataset.openings || 0) + 1);
    }
  }, [opened]);

  return (
    <div
      ref={root}
      data-store-open={store.dropdownOpened}
      onKeyDownCapture={(event) => {
        if (!event.shiftKey || (event.key !== 'PageDown' && event.key !== 'PageUp')) {
          return;
        }

        event.preventDefault();
        event.stopPropagation();
        if (event.key === 'PageDown') {
          setOpened(false);
        } else {
          const { dataset } = event.currentTarget;
          dataset.previous = store.getSelectedOptionId() ?? '';
          dataset.next = store.selectNextOption() ?? '';
        }
      }}
    >
      <VoiceOverStart />
      <Mentions
        singleLine
        label={virtual ? 'Reviewer' : 'Recipients'}
        name="entry"
        virtualizer={virtual ? SuggestionWindow : undefined}
        comboboxProps={{ store, keepMounted: false, transitionProps: { duration: 0 } }}
      >
        <Mentions.Mention
          data={people}
          renderSuggestion={({ item, highlighted }) => (
            <span data-render-highlighted={highlighted}>{item.display}</span>
          )}
        />
      </Mentions>
      <input aria-label="After" readOnly />
    </div>
  );
}

export function StoreNormal() {
  return <StoreReadback virtual={false} />;
}

export function StoreVirtual() {
  return <StoreReadback virtual />;
}

export function SuppliedStore() {
  const [opened, setOpened] = useState(false);
  const store = useCombobox({ opened });
  return (
    <div
      onKeyDownCapture={(event) => {
        if (event.shiftKey && (event.key === 'PageUp' || event.key === 'PageDown')) {
          event.preventDefault();
          event.stopPropagation();
          setOpened(event.key === 'PageUp');
        }
      }}
    >
      <VoiceOverStart />
      <Mentions singleLine label="Recipients" comboboxProps={{ store }}>
        <Mentions.Mention data={people} />
      </Mentions>
      <input aria-label="After" readOnly />
    </div>
  );
}

export function DelayedModal() {
  const [opened, setOpened] = useState(false);
  const [enters, setEnters] = useState(0);
  return (
    <div data-enters={enters}>
      <VoiceOverStart />
      <button type="button" onClick={() => setOpened(true)}>
        Compose
      </button>
      <Modal
        title="Message"
        opened={opened}
        withCloseButton={false}
        transitionProps={{ duration: 0 }}
        onClose={() => setOpened(false)}
      >
        <Mentions
          label="Comment"
          comboboxProps={{
            keepMounted: false,
            transitionProps: {
              duration: 100,
              enterDelay: 6000,
              onEnter: () => setEnters((value) => value + 1),
            },
          }}
        >
          <Mentions.Mention data={people} />
        </Mentions>
      </Modal>
      <input aria-label="After" readOnly />
    </div>
  );
}

export function Composer() {
  return (
    <>
      <VoiceOverStart />
      <Mentions
        label="Comment"
        description="Use @ for people and # for topics"
        name="entry"
        minRows={2}
        a11ySuggestionsListLabel="People and topics"
      >
        <Mentions.Mention data={people} />
        <Mentions.Mention trigger="#" data={topics} withTrigger appendSpaceOnAdd />
      </Mentions>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Recipient() {
  const [value, setValue] = useState('');
  const [chosen, setChosen] = useState(false);
  const [touched, setTouched] = useState(false);

  return (
    <>
      <VoiceOverStart />
      <Mentions
        label="Recipient"
        description="Type @ to find a person"
        name="entry"
        singleLine
        required
        value={value}
        onChange={(payload) => {
          setValue(payload.value);
          setChosen(payload.mentions.length === 1);
        }}
        onBlur={() => setTouched(true)}
        error={touched && !chosen ? 'Choose a suggested person' : undefined}
        success={chosen ? 'Recipient confirmed' : undefined}
        nothingFoundMessage="No matching people"
      >
        <Mentions.Mention data={people} />
      </Mentions>
      <input aria-label="After" readOnly />
    </>
  );
}

function Booking({
  singleLine,
  guidance,
}: {
  singleLine: boolean;
  guidance: 'direct' | 'attribute' | 'linked';
}) {
  const [selected, setSelected] = useState(false);
  return (
    <>
      <VoiceOverStart />
      <span id="hours">Office hours</span>
      <Mentions
        label="Booking"
        description="Local time"
        descriptionProps={{ id: 'time' }}
        error={!selected && 'Check booking'}
        errorProps={{ id: 'feedback' }}
        success={selected && 'Valid booking'}
        successProps={{ id: 'feedback' }}
        aria-describedby={
          guidance === 'linked'
            ? 'feedback time hours'
            : guidance === 'direct'
              ? 'hours'
              : undefined
        }
        attributes={
          guidance === 'attribute' ? { field: { 'aria-describedby': 'hours' } } : undefined
        }
        singleLine={singleLine}
        nothingFoundMessage="No guests"
        onChange={(payload) => setSelected(payload.mentions.length === 1)}
      >
        <Mentions.Mention data={people} />
      </Mentions>
      <input aria-label="After" readOnly />
    </>
  );
}

export function DirectHint() {
  return <Booking singleLine guidance="direct" />;
}

export function AttributeHint() {
  return <Booking singleLine={false} guidance="attribute" />;
}

export function LinkedHint() {
  return <Booking singleLine guidance="linked" />;
}

export function LinkedNote() {
  return <Booking singleLine={false} guidance="linked" />;
}

const searchDirectory: MentionDataFn = async (query, { signal }) => {
  if (!query) {
    return new Promise<MentionItem[]>((resolve) => {
      signal.addEventListener('abort', () => resolve([{ id: 'old', display: 'Old result' }]), {
        once: true,
      });
    });
  }
  if (query === 'x') {
    throw new Error('Directory unavailable');
  }
  const matches = people.filter((person) => person.display.toLowerCase().startsWith(query));
  return query.length > 1 ? matches.reverse() : matches;
};

export function Directory() {
  return (
    <>
      <VoiceOverStart />
      <Mentions
        label="Directory"
        name="entry"
        singleLine
        loadingMessage="Looking up people"
        errorMessage="Directory unavailable"
        nothingFoundMessage="No directory matches"
      >
        <Mentions.Mention data={searchDirectory} />
      </Mentions>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Inline() {
  return (
    <>
      <VoiceOverStart />
      <Mentions
        label="Draft"
        name="entry"
        suggestionsDisplay="inline"
        classNames={{ inlineSuggestionText: 'draft-completion' }}
      >
        <Mentions.Mention data={people} />
      </Mentions>
      <input aria-label="After" readOnly />
    </>
  );
}

function SuggestionWindow({ selectedRowIndex, renderRow }: ComboboxVirtualizerProps) {
  return renderRow(Math.max(0, selectedRowIndex));
}

export function Windowed() {
  return (
    <>
      <VoiceOverStart />
      <Mentions label="Reviewer" name="entry" singleLine virtualizer={SuggestionWindow}>
        <Mentions.Mention data={people} />
      </Mentions>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Locked() {
  return (
    <>
      <VoiceOverStart />
      <Mentions label="Discarded" disabled defaultValue="Ask @[Ada](ada)">
        <Mentions.Mention data={people} />
      </Mentions>
      <Mentions label="Owner" readOnly singleLine defaultValue="@[Alan](alan)">
        <Mentions.Mention data={people} />
      </Mentions>
      <Mentions label="Archive" mode="static" defaultValue="From @[Ben](ben)">
        <Mentions.Mention data={people} withTrigger />
      </Mentions>
      <input aria-label="After" readOnly />
    </>
  );
}

function LookupStoreProbe({ disabled }: { disabled: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const after = useRef<HTMLInputElement>(null);
  const release = useRef<(() => void) | null>(null);
  const [opened, setOpened] = useState(false);
  const [requests, setRequests] = useState(0);
  const store = useCombobox({
    opened: disabled ? undefined : opened,
    onOpenedChange: disabled ? undefined : setOpened,
    onDropdownOpen: () => setRequests((count) => count + 1),
  });

  useLayoutEffect(() => {
    if (store.dropdownOpened && root.current) {
      const { dataset } = root.current;
      dataset.openings = String(Number(dataset.openings || 0) + 1);
    }
  }, [store.dropdownOpened]);

  useLayoutEffect(
    () =>
      store.subscribeToSelectedOptionId(() => {
        if (root.current) {
          root.current.dataset.selected = store.getSelectedOptionId() ?? '';
        }
      }),
    [store]
  );

  const record = (action: string) => {
    const { dataset } = root.current!;
    dataset.actions = dataset.actions ? `${dataset.actions}, ${action}` : action;
  };

  const lookup: MentionDataFn = (query, { signal }) =>
    new Promise<MentionItem[]>((resolve) => {
      record(`lookup @${query}`);
      release.current = () => {
        record(signal.aborted ? 'aborted' : `reply @${query}`);
        resolve(
          people.filter((person) => (query ? person.id.includes(query) : person.id === 'ben'))
        );
      };
    });

  useLayoutEffect(() => {
    const onCapture = (event: KeyboardEvent) => {
      if (!event.shiftKey || (event.key !== 'PageDown' && event.key !== 'PageUp')) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      if (event.key === 'PageDown') {
        record('close');
        store.closeDropdown();
      } else {
        release.current?.();
        release.current = null;
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === 'Escape') {
        record(`${event.key} ${event.defaultPrevented ? 'used' : 'free'}`);
      }
      if (
        event.key === 'Tab' &&
        event.target instanceof HTMLInputElement &&
        event.target.getAttribute('role') === 'combobox' &&
        after.current &&
        root.current
      ) {
        const { openings, actions } = root.current.dataset;
        after.current.value = `${requests} requests, ${openings || 0} opens, ${actions}`;
      }
    };
    window.addEventListener('keydown', onCapture, true);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onCapture, true);
      window.removeEventListener('keydown', onKeyDown);
    };
  });

  return (
    <div ref={root} data-store-open={store.dropdownOpened} data-requests={requests}>
      <VoiceOverStart />
      <Mentions
        singleLine
        label={disabled ? 'Reviewer' : 'Recipients'}
        description="Type @"
        name="entry"
        loadingMessage="Looking up people"
        nothingFoundMessage="No matching people"
        comboboxProps={{ store, disabled, keepMounted: true, transitionProps: { duration: 0 } }}
      >
        <Mentions.Mention
          data={disabled ? people : lookup}
          onAdd={({ id }) => {
            root.current!.dataset.added = id;
          }}
          renderSuggestion={({ item, highlighted }) => (
            <span data-person={item.id} data-render-highlighted={highlighted}>
              {item.display}
            </span>
          )}
        />
      </Mentions>
      <input ref={after} aria-label="After" readOnly />
    </div>
  );
}

export function PendingStoreDismissal() {
  return <LookupStoreProbe disabled={false} />;
}

export function DisabledStoreAttempts() {
  return <LookupStoreProbe disabled />;
}
