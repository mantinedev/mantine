import { useState } from 'react';
import { VoiceOverStart } from '../../../../.storybook/VoiceOverStart';
import { Spotlight, SpotlightProps } from './Spotlight';
import { createSpotlight, useSpotlight } from './spotlight.store';

export default { title: 'VoiceOver/Spotlight' };

function Example({ grouped, ...props }: Partial<SpotlightProps> & { grouped?: boolean }) {
  const [instance] = useState(createSpotlight);
  const [command, setCommand] = useState('None');
  const data = ['Atlas', 'Beacon', 'Cobalt', 'Delta'].map((label) => ({
    id: label,
    label,
    keywords: label === 'Beacon' ? 'lighthouse' : '',
    onClick: () => setCommand(label),
  }));
  return (
    <>
      <VoiceOverStart />
      <button onClick={instance[1].open}>Open commands</button>
      <Spotlight
        title="Commands"
        searchProps={{ 'aria-label': 'Find command' }}
        store={instance[0]}
        actions={
          grouped
            ? [
                { group: 'Saved', actions: data.slice(0, 2) },
                { group: 'Recent', actions: data.slice(2) },
              ]
            : data
        }
        nothingFound="Nothing matched"
        {...props}
      />
      <input aria-label="After" readOnly />
      <div>Last command: {command}</div>
    </>
  );
}

export function Basic() {
  return <Example />;
}

export function Defaults() {
  return <Example title={undefined} searchProps={{ placeholder: 'Search actions' }} />;
}

export function Groups() {
  return (
    <Example
      grouped
      limit={3}
      highlightQuery
      scrollable
      maxHeight={120}
      getResultsAnnouncement={(count) => `Found ${count} commands`}
    />
  );
}

export function Persistent() {
  return <Example clearQueryOnClose={false} closeOnActionTrigger={false} withinPortal={false} />;
}

export function Unavailable() {
  return <Example disabled />;
}

export function Empty() {
  return <Example actions={[]} />;
}

export function Windowed() {
  const [instance] = useState(createSpotlight);
  const store = instance[0];
  const state = useSpotlight(store);
  const [command, setCommand] = useState('None');
  const start = Math.max(0, Math.min(97, state.selected - 1));
  return (
    <>
      <VoiceOverStart />
      <button onClick={instance[1].open}>Open commands</button>
      <Spotlight.Root title="Commands" store={store}>
        <Spotlight.Search aria-label="Find command" />
        <Spotlight.ActionsList totalActionsCount={100}>
          {[start, start + 1, start + 2].map((index) => (
            <Spotlight.Action
              key={index}
              label={`Command ${index + 1}`}
              aria-posinset={index + 1}
              aria-setsize={100}
              selected={state.selected === index}
              onClick={() => setCommand(`Command ${index + 1}`)}
            />
          ))}
        </Spotlight.ActionsList>
      </Spotlight.Root>
      <input aria-label="After" readOnly />
      <div>Last command: {command}</div>
    </>
  );
}

export function Changing() {
  const [instance] = useState(createSpotlight);
  const [command, setCommand] = useState('None');
  const [short, setShort] = useState(false);
  return (
    <>
      <VoiceOverStart />
      <button onClick={instance[1].open}>Open commands</button>
      <Spotlight
        title="Commands"
        store={instance[0]}
        searchProps={{
          'aria-label': 'Find command',
          onKeyDown: (event) => {
            if (event.key === 'PageDown') {
              event.preventDefault();
              setShort(true);
            }
          },
        }}
        actions={(short ? ['Beacon', 'Cobalt'] : ['Atlas', 'Beacon', 'Cobalt']).map((label) => ({
          id: label,
          label,
          onClick: () => setCommand(label),
        }))}
        closeOnActionTrigger={false}
        onSpotlightClose={() => setShort(false)}
        onSpotlightOpen={() => setShort(false)}
      />
      <input aria-label="After" readOnly />
      <div>Last command: {command}</div>
    </>
  );
}

export function DisabledAction() {
  const [instance] = useState(createSpotlight);
  const [calls, setCalls] = useState<string[]>([]);
  const actions = ['Atlas', 'Beacon', 'Cobalt'].map(
    (label): Spotlight.ActionData => ({
      id: label,
      label,
      disabled: label === 'Beacon',
      onClick: () => setCalls((previous) => [...previous, label]),
    })
  );

  return (
    <>
      <VoiceOverStart />
      <button type="button" onClick={instance[1].open}>
        Open commands
      </button>
      <Spotlight
        title="Commands"
        store={instance[0]}
        searchProps={{ 'aria-label': 'Find command' }}
        actions={actions}
        closeOnActionTrigger={false}
      />
      <input aria-label="After" readOnly value={`Callbacks: ${calls.join(', ') || 'none'}`} />
    </>
  );
}
