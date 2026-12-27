import { useState } from 'react';
import { VoiceOverStart } from '../../../../../.storybook/VoiceOverStart';
import { JsonViewer, serializePath } from './JsonViewer';

export default { title: 'VoiceOver/JsonViewer' };

const response = { profile: { city: 'Oslo', active: true }, pending: [], count: 7 };

export function Branches() {
  const [result, setResult] = useState('No value chosen');

  return (
    <>
      <VoiceOverStart />
      <JsonViewer
        rootName="Response"
        value={response}
        withLineNumbers
        withChevrons
        withSize
        withTypes
        highlightItems={{
          [serializePath(['profile', 'city'])]: 'added',
          [serializePath(['profile', 'active'])]: 'removed',
        }}
        onValueSelect={(path, value) => setResult(`${path.join('.')}: ${value}`)}
      />
      <p data-result>{result}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Ranges() {
  const [paths, setPaths] = useState<string[]>([]);

  return (
    <>
      <VoiceOverStart />
      <JsonViewer
        value={['Birch', 'Cedar', 'Maple']}
        expandedPaths={paths}
        onExpandedPathsChange={setPaths}
        groupArraysAfterLength={2}
        withSize
        withControls
        expandAllLabel="Open ranges"
        collapseAllLabel="Close ranges"
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Message() {
  const [result, setResult] = useState('No message chosen');

  return (
    <>
      <VoiceOverStart />
      <JsonViewer
        rootName="Message"
        value="North station ready"
        collapseStringsAfterLength={5}
        showMoreLabel="Read message"
        showLessLabel="Shorten message"
        onValueSelect={(_, value) => setResult(`Chosen: ${value}`)}
      />
      <p data-result>{result}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Frozen() {
  return (
    <>
      <VoiceOverStart />
      <JsonViewer
        rootName="Archive"
        value={{ empty: {}, cache: { red: 9, blue: 2, green: 5 } }}
        allExpanded
        withControls
        withSize
        sortKeys
        maxDisplayLength={2}
        truncatedLabel={(count) => `${count} omitted key`}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Empty() {
  return (
    <>
      <VoiceOverStart />
      <JsonViewer value={[]} />
      <input aria-label="After" readOnly />
    </>
  );
}
