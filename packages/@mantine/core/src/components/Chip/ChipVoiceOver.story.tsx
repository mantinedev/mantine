import { useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { Chip } from './Chip';

export default { title: 'VoiceOver/Chip' };

export function Single() {
  const [outbound, setOutbound] = useState<string | null>(null);
  const [inbound, setInbound] = useState('Evening');

  return (
    <>
      <VoiceOverStart />
      <fieldset>
        <legend>Departure time</legend>
        <Chip.Group value={outbound} onChange={setOutbound}>
          <Chip value="Morning">Morning departure</Chip>
          <Chip value="Noon" disabled>
            Noon departure
          </Chip>
          <Chip value="Evening">Evening departure</Chip>
        </Chip.Group>
      </fieldset>
      <fieldset>
        <legend>Return time</legend>
        <Chip.Group value={inbound} onChange={setInbound}>
          <Chip value="Morning">Morning return</Chip>
          <Chip value="Evening">Evening return</Chip>
        </Chip.Group>
      </fieldset>
      <div data-result>
        Trip: {outbound || 'none'} then {inbound}
      </div>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Multiple() {
  const [value, setValue] = useState(['Bike']);

  return (
    <>
      <VoiceOverStart />
      <fieldset>
        <legend>Transport options</legend>
        <Chip.Group multiple value={value} onChange={setValue}>
          <Chip value="Train" name="rail">
            Train
          </Chip>
          <Chip value="Taxi" name="car" disabled>
            Taxi
          </Chip>
          <Chip value="Bike" name="cycle">
            Bike
          </Chip>
          <Chip value="Ferry" name="boat" readOnly>
            Ferry
          </Chip>
        </Chip.Group>
      </fieldset>
      <div data-result>Travel: {value.join(', ') || 'none'}</div>
      <input aria-label="After" readOnly />
    </>
  );
}
