import { useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { Scroller } from './Scroller';

export default { title: 'VoiceOver/Scroller' };

const frame = { width: 240, maxWidth: 'none' };
const slot = (width: number) => ({ width, flex: 'none' });

function Timeline({ rtl = false, pinned = false }: { rtl?: boolean; pinned?: boolean }) {
  const [marked, setMarked] = useState(false);

  return (
    <>
      <VoiceOverStart />
      <Scroller
        role="group"
        aria-label="Daylight"
        dir={rtl ? 'rtl' : 'ltr'}
        style={frame}
        scrollAmount={pinned ? 120 : 60}
        showStartControl={pinned}
        showEndControl={pinned}
        startControlProps={pinned ? { 'aria-label': 'Earlier hours' } : undefined}
        endControlProps={pinned ? { 'aria-label': 'Later hours' } : undefined}
      >
        <button type="button" style={slot(120)} onClick={() => setMarked(true)}>
          Mark dawn
        </button>
        <span style={slot(120)}>Noon</span>
        <span style={slot(120)}>Dusk</span>
      </Scroller>
      <output aria-label="Time marker">{marked ? 'Dawn marked' : 'No marker'}</output>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Controls() {
  return <Timeline />;
}

export function Reverse() {
  return <Timeline rtl />;
}

export function Pinned() {
  return <Timeline pinned />;
}

export function Actions() {
  const [chosen, setChosen] = useState('None');

  return (
    <>
      <VoiceOverStart />
      <Scroller
        role="group"
        aria-label="Stops"
        style={frame}
        withControls={false}
        draggable={false}
      >
        <button type="button" style={slot(96)} onClick={() => setChosen('Pier')}>
          Pier
        </button>
        <span style={slot(240)}>Across the bay</span>
        <button type="button" style={slot(96)} onClick={() => setChosen('Island')}>
          Island
        </button>
      </Scroller>
      <output aria-label="Destination">Stop: {chosen}</output>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Text() {
  return (
    <>
      <VoiceOverStart />
      <Scroller role="group" aria-label="Ports" style={frame} withControls={false}>
        {['Dover', 'Calais', 'Ostend', 'Bruges'].map((port) => (
          <span key={port} style={slot(120)}>
            {port}
          </span>
        ))}
      </Scroller>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Preview() {
  const [opened, setOpened] = useState(false);

  return (
    <>
      <VoiceOverStart />
      <Scroller
        role="group"
        aria-label="Forecast"
        style={frame}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setOpened(false);
          }
        }}
      >
        <button
          type="button"
          style={slot(96)}
          aria-controls="forecast"
          aria-expanded={opened}
          onClick={() => setOpened(!opened)}
        >
          Details
        </button>
        <span id="forecast" hidden={!opened} style={slot(320)}>
          Rain at noon
        </span>
      </Scroller>
      <output aria-label="Forecast preview">{opened ? 'Preview open' : 'Preview closed'}</output>
      <input aria-label="After" readOnly />
    </>
  );
}
