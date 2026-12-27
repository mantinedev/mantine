import { useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { Switch } from './Switch';

export default { title: 'VoiceOver/Switch' };

export function Limit() {
  return (
    <>
      <VoiceOverStart />
      <Switch.Group
        label="Receipt channels"
        description="Choose up to two channels"
        name="channels"
        defaultValue={['Email']}
        maxSelectedValues={2}
      >
        <Switch value="Text" label="Text" onLabel="ON" offLabel="OFF" />
        <Switch value="Email" label="Email" />
        <Switch value="Push" label="Push" />
      </Switch.Group>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Feedback() {
  const [value, setValue] = useState<string[]>([]);

  return (
    <>
      <VoiceOverStart />
      <Switch.Group name="security" label="Security alerts" value={value} onChange={setValue}>
        <Switch
          value="Logins"
          label="Logins"
          description="From new devices"
          error={!value.includes('Logins') && 'Login alerts are required'}
          onLabel="ON"
          offLabel="OFF"
        />
        <Switch value="Payments" label="Payments" readOnly />
      </Switch.Group>
      <div data-result>Alerts: {value.join(', ') || 'none'}</div>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Locked() {
  return (
    <>
      <VoiceOverStart />
      <Switch.Group name="included" label="Included services" readOnly defaultValue={['Hosting']}>
        <Switch value="Hosting" label="Hosting" />
      </Switch.Group>
      <Switch.Group name="extras" label="Extra services" disabled>
        <Switch value="Support" label="Support" />
        <Switch value="Training" label="Training" />
      </Switch.Group>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Numeric() {
  const [value, setValue] = useState<number[]>([]);

  return (
    <>
      <VoiceOverStart />
      <Switch.Group<number> name="floor" label="Floor alerts" value={value} onChange={setValue}>
        <Switch value={1} label="First floor" />
        <Switch value={2} label="Second floor" />
      </Switch.Group>
      <div data-result>Floors: {value.join(', ') || 'none'}</div>
      <input aria-label="After" readOnly />
    </>
  );
}
