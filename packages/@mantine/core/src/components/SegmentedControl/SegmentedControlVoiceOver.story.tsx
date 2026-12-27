import { useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { SegmentedControl } from './SegmentedControl';

export default { title: 'VoiceOver/SegmentedControl' };

export function Basic() {
  const [value, setValue] = useState('List');

  return (
    <>
      <VoiceOverStart />
      <div id="view-label">Results view</div>
      <div id="view-help">Choose a layout</div>
      <SegmentedControl<string>
        aria-labelledby="view-label"
        aria-describedby="view-help"
        name="layout"
        data={[
          { value: 'Map', label: 'Map', disabled: true },
          'List',
          { value: 'Grid', label: 'Grid', disabled: true },
          'Table',
          'Timeline',
        ]}
        onChange={setValue}
      />
      <div data-result>View: {value}</div>
      <input aria-label="After" readOnly />
    </>
  );
}

const levels = [
  { value: 0, label: 'Quiet' },
  { value: 1, label: 'Normal' },
  { value: 2, label: 'Loud' },
];

export function Dynamic() {
  const [stage, setStage] = useState(0);
  const [value, setValue] = useState(0);

  return (
    <>
      <VoiceOverStart />
      <button type="button" onClick={() => setStage((current) => (current + 1) % 3)}>
        {['Load levels', 'Reverse levels', 'Clear levels'][stage]}
      </button>
      <SegmentedControl<number>
        aria-label="Alert volume"
        orientation="vertical"
        data={stage === 0 ? [] : stage === 1 ? levels : [...levels].reverse()}
        value={value}
        onChange={setValue}
      />
      <div data-result>Volume: {stage === 0 ? 'none' : levels[value].label}</div>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Locked() {
  return (
    <>
      <VoiceOverStart />
      <SegmentedControl aria-label="Billing interval" data={['Monthly', 'Annual']} readOnly />
      <SegmentedControl aria-label="Archive plan" data={['Basic', 'Advanced']} disabled />
      <input aria-label="After" readOnly />
    </>
  );
}
