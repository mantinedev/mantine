import { useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { Radio } from './Radio';

export default { title: 'VoiceOver/Radio' };

export function Required() {
  const [value, setValue] = useState<string | null>(null);

  return (
    <>
      <VoiceOverStart />
      <Radio.Group
        name="speed"
        label="Delivery speed"
        description="Choose one service"
        required
        error={!value && 'Delivery speed is missing'}
        success={value && 'Service selected'}
        value={value}
        onChange={setValue}
      >
        <Radio value="Economy" label="Economy" description="Five days" />
        <Radio value="Express" label="Express" disabled />
        <Radio value="Overnight" label="Overnight" />
      </Radio.Group>
      <div data-result>Delivery: {value || 'none'}</div>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Cards() {
  const [value, setValue] = useState<string | null>(null);

  return (
    <>
      <VoiceOverStart />
      <Radio.Group
        label="Storage plan"
        description="Choose a monthly plan"
        value={value}
        onChange={setValue}
      >
        <Radio.Card value="Trial" disabled>
          <Radio.Indicator />
          Trial
        </Radio.Card>
        <Radio.Card value="Personal">
          <Radio.Indicator />
          Personal
        </Radio.Card>
        <div hidden>
          <Radio.Card value="Legacy">Legacy</Radio.Card>
        </div>
        <Radio.Card value="Team" disabled>
          <Radio.Indicator />
          Team
        </Radio.Card>
        <Radio.Card value="Business">
          <Radio.Indicator />
          Business
        </Radio.Card>
        <Radio.Card value="Enterprise">
          <Radio.Indicator />
          Enterprise
        </Radio.Card>
      </Radio.Group>
      <div data-result>Plan: {value || 'none'}</div>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Locked() {
  return (
    <>
      <VoiceOverStart />
      <Radio.Group label="Billing interval" defaultValue="Monthly" readOnly>
        <Radio label="Monthly" value="Monthly" />
        <Radio label="Annual" value="Annual" />
      </Radio.Group>
      <Radio.Group label="Archive plan" defaultValue="Basic" disabled>
        <Radio.Card value="Basic">Basic</Radio.Card>
        <Radio.Card value="Advanced">Advanced</Radio.Card>
      </Radio.Group>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Numeric() {
  const [value, setValue] = useState(1);

  return (
    <>
      <VoiceOverStart />
      <Radio.Group<number> label="Guests" value={value} onChange={setValue}>
        <Radio value={1} label="One guest" />
        <Radio value={2} label="Two guests" />
      </Radio.Group>
      <div data-result>Guests: {value}</div>
      <input aria-label="After" readOnly />
    </>
  );
}
