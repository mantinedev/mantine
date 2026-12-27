import { useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { ScrollArea } from './ScrollArea';

export default { title: 'VoiceOver/ScrollArea' };

const entries = ['Dawn', 'Rain', 'Clouds', 'Noon', 'Sun', 'Wind', 'Dusk', 'Stars'];
const dimensions = { width: 240, height: 120 };

function Entries() {
  return entries.map((entry) => (
    <div key={entry} style={{ height: 60 }}>
      {entry}
    </div>
  ));
}

export function Reading() {
  return (
    <>
      <VoiceOverStart />
      <ScrollArea role="region" aria-label="Reading log" style={dimensions}>
        <Entries />
      </ScrollArea>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Vertical() {
  const [edge, setEdge] = useState('None');

  return (
    <>
      <VoiceOverStart />
      <ScrollArea
        style={dimensions}
        viewportProps={{ role: 'region', 'aria-label': 'Field notes', tabIndex: 0 }}
        type="always"
        scrollbars="y"
        startScrollPosition={{ y: 48 }}
        onBottomReached={() => setEdge('Bottom')}
        onTopReached={() => setEdge('Top')}
      >
        <Entries />
      </ScrollArea>
      <output aria-label="Last boundary">Boundary: {edge}</output>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Horizontal() {
  const [edge, setEdge] = useState('None');

  return (
    <>
      <VoiceOverStart />
      <ScrollArea
        style={{ width: 240, height: 64 }}
        viewportProps={{ role: 'region', 'aria-label': 'Sun times', tabIndex: 0 }}
        type="never"
        scrollbars="x"
        onLeftReached={() => setEdge('Left')}
        onRightReached={() => setEdge('Right')}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', width: 260 }}>
          <span>Dawn</span>
          <span>Noon</span>
          <span>Dusk</span>
        </div>
      </ScrollArea>
      <output aria-label="Last boundary">Boundary: {edge}</output>
      <input aria-label="After" readOnly />
    </>
  );
}

export function NoTracks() {
  return (
    <>
      <VoiceOverStart />
      <ScrollArea
        style={dimensions}
        viewportProps={{ role: 'region', 'aria-label': 'Travel log', tabIndex: 0 }}
        scrollbars={false}
      >
        <Entries />
      </ScrollArea>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Autosize() {
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);
  const [read, setRead] = useState(false);

  return (
    <>
      <VoiceOverStart />
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls="thread"
        onClick={() => setExpanded(!expanded)}
      >
        Replies
      </button>
      <ScrollArea.Autosize
        style={{ width: 240, maxHeight: 120 }}
        viewportProps={{ id: 'thread', role: 'region', 'aria-label': 'Messages', tabIndex: 0 }}
        scrollbars="y"
        onOverflowChange={setOverflowing}
      >
        <div style={{ height: 48 }}>Weather report</div>
        {expanded && (
          <>
            <Entries />
            <button type="button" onClick={() => setRead(true)}>
              Mark read
            </button>
          </>
        )}
      </ScrollArea.Autosize>
      <output aria-label="Thread extent">{overflowing ? 'Thread overflows' : 'Thread fits'}</output>
      <output aria-label="Receipt">{read ? 'Receipt saved' : 'No receipt'}</output>
      <input aria-label="After" readOnly />
    </>
  );
}
