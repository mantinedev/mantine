import { useRef, useState } from 'react';
import { SetFloatingWindowPosition } from '@mantine/hooks';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { FloatingWindow, FloatingWindowSize } from './index';

export default { title: 'VoiceOver/FloatingWindow' };

const initialPosition = { left: 40, top: 90 };
const handleStyle = { width: 20, height: 20 };
const width = { minWidth: 220, maxWidth: 280 };
const height = { initialHeight: 160, minHeight: 140, maxHeight: 200 };

export function Movement() {
  const [position, setPosition] = useState<{ x: number; y: number }>();
  const setPositionRef = useRef<SetFloatingWindowPosition | null>(null);

  return (
    <>
      <VoiceOverStart />
      <FloatingWindow
        data-window="travel"
        withinPortal={false}
        initialPosition={initialPosition}
        constrainOffset={10}
        setPositionRef={setPositionRef}
        onPositionChange={setPosition}
        data-position={JSON.stringify(position)}
        dragHandleSelector="h2"
        style={{ width: 240 }}
      >
        <h2>Travel notes</h2>
        <input aria-label="Note" />
        <button type="button" onClick={() => setPositionRef.current?.(initialPosition)}>
          Restore position
        </button>
      </FloatingWindow>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Dimensions() {
  const [size, setSize] = useState<FloatingWindowSize>();

  return (
    <>
      <VoiceOverStart />
      <FloatingWindow
        data-window="itinerary"
        withinPortal={false}
        enabled={false}
        initialPosition={initialPosition}
        dimensions={{ ...width, ...height, initialWidth: 240 }}
        onSizeChange={setSize}
        data-size={JSON.stringify(size)}
      >
        <h2>Trip itinerary</h2>
        <FloatingWindow.ResizeHandle style={handleStyle} />
      </FloatingWindow>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Height() {
  const [position, setPosition] = useState<{ x: number; y: number }>();
  const [size, setSize] = useState<FloatingWindowSize>();

  return (
    <>
      <VoiceOverStart />
      <div id="notes-portal" />
      <FloatingWindow
        data-window="notes"
        portalProps={{ target: '#notes-portal' }}
        initialPosition={initialPosition}
        axis="y"
        dimensions={height}
        style={{ width: 240 }}
        onPositionChange={setPosition}
        onSizeChange={setSize}
        data-position={JSON.stringify(position)}
        data-size={JSON.stringify(size)}
      >
        <h2>Meeting notes</h2>
        <FloatingWindow.ResizeHandle aria-label="Resize notes height" style={handleStyle} />
      </FloatingWindow>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Width() {
  const [size, setSize] = useState<FloatingWindowSize>();
  const [locked, setLocked] = useState(false);

  return (
    <>
      <VoiceOverStart />
      <FloatingWindow
        data-window="transcript"
        withinPortal={false}
        enabled={false}
        initialPosition={initialPosition}
        dimensions={locked ? undefined : width}
        style={{ width: 240, height: 160 }}
        onSizeChange={setSize}
        data-size={JSON.stringify(size)}
      >
        <button type="button" aria-pressed={locked} onClick={() => setLocked(!locked)}>
          Lock transcript width
        </button>
        <FloatingWindow.ResizeHandle aria-label="Resize transcript width" style={handleStyle} />
      </FloatingWindow>
      <input aria-label="After" readOnly />
    </>
  );
}
