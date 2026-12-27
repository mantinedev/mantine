import { useRef, useState } from 'react';
import { SplitterPaneSize, UseSplitterReturnValue } from '@mantine/hooks';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { DirectionProvider } from '../../core';
import { Splitter, useSplitterContext } from './index';

export default { title: 'VoiceOver/Splitter' };

export function Primary() {
  const [sizes, setSizes] = useState<SplitterPaneSize[]>([35, 65]);
  const [change, setChange] = useState('initial');

  return (
    <>
      <VoiceOverStart />
      <Splitter
        h={200}
        sizes={sizes}
        onSizeChange={setSizes}
        onCollapseChange={(index, collapsed) => setChange(`${index}:${collapsed}`)}
        data-change={change}
        data-sizes={sizes.join(',')}
        getHandleProps={() => ({ 'aria-label': 'Outline' })}
      >
        <Splitter.Pane defaultSize={35} min={20} max={70} collapsible>
          <h2>Outline</h2>
          <input aria-label="Find chapter" />
        </Splitter.Pane>
        <Splitter.Pane defaultSize={65} min={30}>
          <input aria-label="Draft" />
        </Splitter.Pane>
      </Splitter>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Stack() {
  const [sizes, setSizes] = useState<SplitterPaneSize[]>([20, 50, 30]);
  const [change, setChange] = useState('initial');

  return (
    <>
      <VoiceOverStart />
      <Splitter
        h={480}
        orientation="vertical"
        onSizeChange={setSizes}
        onCollapseChange={(index, collapsed) => setChange(`${index}:${collapsed}`)}
        data-sizes={sizes.join(',')}
        data-change={change}
        getHandleProps={(index) => ({
          'aria-label': index === 0 ? 'Summary' : 'Editor',
          disabled: index === 0,
        })}
      >
        <Splitter.Pane defaultSize={20} min={10}>
          <input aria-label="Project summary" />
        </Splitter.Pane>
        <Splitter.Pane defaultSize={50} min={20} id="article-pane">
          <input aria-label="Article editor" />
        </Splitter.Pane>
        <Splitter.Pane defaultSize={30} min={10} collapsible>
          <input aria-label="Find log" />
        </Splitter.Pane>
      </Splitter>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Pixels() {
  const [sizes, setSizes] = useState<SplitterPaneSize[]>(['180px', 100]);

  return (
    <>
      <VoiceOverStart />
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <Splitter
          dir="rtl"
          style={{ width: 600, height: 200 }}
          step="10px"
          shiftStep="40px"
          onSizeChange={setSizes}
          data-width={sizes[0]}
          getHandleProps={() => ({ 'aria-labelledby': 'index-title' })}
        >
          <Splitter.Pane defaultSize="180px" min="140px" max="220px">
            <h2 id="index-title">Index</h2>
          </Splitter.Pane>
          <Splitter.Pane defaultSize={100}>Article</Splitter.Pane>
        </Splitter>
      </DirectionProvider>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Zero() {
  return (
    <>
      <VoiceOverStart />
      <Splitter h={200} getHandleProps={() => ({ 'aria-label': 'Bookmarks' })}>
        <Splitter.Pane defaultSize={0}>
          <input aria-label="Bookmark" size={4} />
        </Splitter.Pane>
        <Splitter.Pane defaultSize={100} min={20}>
          <input aria-label="Comments" />
        </Splitter.Pane>
      </Splitter>
      <input aria-label="After" readOnly />
    </>
  );
}

function ExitField({ label }: { label: string }) {
  const { sizes } = useSplitterContext();
  return <input aria-label={label} data-sizes={sizes.join(',')} />;
}

function PaneExit({ mode }: { mode: 'leading' | 'trailing' | 'rejected' | 'ref' }) {
  const splitterRef = useRef<UseSplitterReturnValue | null>(null);
  const [sizes, setSizes] = useState<SplitterPaneSize[]>([35, 65]);
  const [requests, setRequests] = useState<string[]>([]);
  const record = (request: string) => setRequests((current) => [...current, request]);
  const trailing = mode === 'trailing';

  return (
    <>
      <VoiceOverStart />
      <Splitter
        h={200}
        splitterRef={splitterRef}
        sizes={mode === 'ref' ? undefined : sizes}
        data-exit={mode}
        data-requests={JSON.stringify(requests)}
        onCollapseChange={(index, collapsed) => record(`collapse:${index}:${collapsed}`)}
        onSizeChange={(next) => {
          record(`size:${next.join(',')}`);
          if (mode === 'leading') {
            setSizes(next);
          }
        }}
        getHandleProps={() => ({ 'aria-label': 'Outline' })}
      >
        <Splitter.Pane defaultSize={35} collapsible={!trailing}>
          {trailing ? (
            <ExitField label="Find chapter" />
          ) : (
            <button type="button" onClick={() => splitterRef.current?.collapse(0)}>
              Hide Outline
            </button>
          )}
        </Splitter.Pane>
        <Splitter.Pane defaultSize={65}>
          {trailing ? (
            <button type="button" onClick={() => setSizes([100, 0])}>
              Hide Draft
            </button>
          ) : (
            <ExitField label="Draft" />
          )}
        </Splitter.Pane>
      </Splitter>
      <input aria-label="After" readOnly />
    </>
  );
}

export function ExitLeading() {
  return <PaneExit mode="leading" />;
}

export function ExitTrailing() {
  return <PaneExit mode="trailing" />;
}

export function ExitRejected() {
  return <PaneExit mode="rejected" />;
}

export function ExitRef() {
  return <PaneExit mode="ref" />;
}
