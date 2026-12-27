import { useState } from 'react';
import { VoiceOverStart } from '../../../../../.storybook/VoiceOverStart';
import { CodeHighlightTabs } from './CodeHighlightTabs';

export default { title: 'VoiceOver/CodeHighlightTabs' };

const files = [
  { fileName: 'North.txt', code: 'Aurora\nPine\nSnow\nTrail\nLake\nGlacier' },
  { fileName: 'South.txt', code: 'Harbor\nSand\nWind\nReef\nTide\nLagoon' },
  { fileName: 'West.txt', code: 'Canyon\nGrove\nStone\nRidge\nRain\nForest' },
];

const attributes = { files: { 'aria-label': 'Field notes' } };

export function Sources() {
  const [active, setActive] = useState(1);
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <VoiceOverStart />
      <CodeHighlightTabs
        attributes={attributes}
        code={files}
        activeTab={active}
        onTabChange={setActive}
        expanded={expanded}
        onExpandedChange={setExpanded}
        withCopyButton={false}
        withExpandButton
        withLineNumbers
        maxCollapsedHeight={80}
        expandCodeLabel="Show source"
        collapseCodeLabel="Fold source"
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Preview() {
  return (
    <>
      <VoiceOverStart />
      <CodeHighlightTabs
        attributes={attributes}
        code={files.slice(0, 1)}
        withCopyButton={false}
        defaultExpanded={false}
        maxCollapsedHeight={80}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Files() {
  const [count, setCount] = useState(0);

  return (
    <>
      <VoiceOverStart />
      <button type="button" onClick={() => setCount(count === 0 ? 2 : count - 1)}>
        {count === 0 ? 'Load notes' : 'Remove last note'}
      </button>
      <CodeHighlightTabs
        attributes={attributes}
        code={files.slice(0, count)}
        withCopyButton={false}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Names() {
  return (
    <>
      <VoiceOverStart />
      <CodeHighlightTabs
        code={[
          { fileName: 'Log.txt', code: 'Arrival' },
          { fileName: 'Log.txt', code: 'Departure' },
          { code: 'Transfer' },
        ]}
        withCopyButton={false}
      />
      <input aria-label="After" readOnly />
    </>
  );
}
