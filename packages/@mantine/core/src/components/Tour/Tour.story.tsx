import { useState } from 'react';
import { Button } from '../Button';
import { TextInput } from '../TextInput';
import { Tour } from './Tour';

export default { title: 'Tour' };

export function Usage() {
  const [active, setActive] = useState(false);
  const [step, setStep] = useState(0);

  return (
    <div style={{ padding: 40 }}>
      <Button id="start-btn" onClick={() => setActive(true)}>
        Start Tour
      </Button>
      <TextInput id="search-input" placeholder="Search..." mt="md" />
      <Button id="action-btn" mt="md" variant="outline">
        Action
      </Button>

      <Tour
        active={active}
        step={step}
        onStepChange={setStep}
        onClose={() => {
          setActive(false);
          setStep(0);
        }}
      >
        <Tour.Step target="#start-btn" title="Welcome">
          Click this button to start the guided tour.
        </Tour.Step>
        <Tour.Step target="#search-input" title="Search">
          Use this input to search for items.
        </Tour.Step>
        <Tour.Step target="#action-btn" title="Take Action">
          Click here to perform an action.
        </Tour.Step>
      </Tour>
    </div>
  );
}
