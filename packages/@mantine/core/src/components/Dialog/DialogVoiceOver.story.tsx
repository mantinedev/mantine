import { useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { Dialog } from './Dialog';

export default { title: 'VoiceOver/Dialog' };

export function Defaults() {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <VoiceOverStart />
      <button onClick={() => setOpened(!opened)}>Toggle reminder</button>
      <Dialog opened={opened} withCloseButton onClose={() => setOpened(false)}>
        Optional reminder
      </Dialog>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Feedback() {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <VoiceOverStart />
      <button onClick={() => setOpened(!opened)} aria-expanded={opened}>
        Give feedback
      </button>
      <Dialog
        opened={opened}
        role="region"
        aria-label="Feedback"
        withCloseButton
        closeButtonProps={{ 'aria-label': 'Close feedback' }}
        onClose={() => setOpened(false)}
        withinPortal={false}
        keepMounted
      >
        <input aria-label="Suggestions" />
      </Dialog>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Message() {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <VoiceOverStart />
      <button onClick={() => setOpened(!opened)}>Toggle information</button>
      <Dialog opened={opened} withinPortal={false}>
        Delivery in two days
      </Dialog>
      <input aria-label="After" readOnly />
    </>
  );
}
