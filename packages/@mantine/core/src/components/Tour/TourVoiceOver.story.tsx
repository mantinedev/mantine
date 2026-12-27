import { useRef, useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { DirectionProvider } from '../../core';
import { Modal } from '../Modal';
import { Select } from '../Select';
import { Slider } from '../Slider';
import { Tour } from './Tour';

export default { title: 'VoiceOver/Tour' };

function useGuide(persistent = false) {
  const [active, setActive] = useState(false);
  const [events, setEvents] = useState<string[]>([]);
  const record = (event: string) => setEvents((current) => [...current, event]);

  return {
    record,
    setActive,
    trigger: (
      <button type="button" data-events={events.join(' ')} onClick={() => setActive(!active)}>
        {active ? 'Stop guide' : 'Start guide'}
      </button>
    ),
    props: {
      id: 'guide',
      active,
      onStepChange: (index: number) => record(`set${index + 1}`),
      onStepOpen: (index: number) => record(`open${index + 1}`),
      onStepClose: (index: number) => record(`close${index + 1}`),
      onClose: () => {
        record('dismiss');
        if (!persistent) {
          setActive(false);
        }
      },
    },
  };
}

export function Guided() {
  const guide = useGuide();
  const pin = useRef<HTMLButtonElement>(null);
  const [pinned, setPinned] = useState(false);

  return (
    <>
      <VoiceOverStart />
      {guide.trigger}
      <button type="button" ref={pin} aria-pressed={pinned} onClick={() => setPinned(!pinned)}>
        Pin report
      </button>
      <button type="button" id="publish" disabled>
        Publish
      </button>
      <Tour {...guide.props}>
        <Tour.Step title="Welcome">Review reports in this workspace.</Tour.Step>
        <Tour.Step
          target={pin}
          title="Pinned reports"
          onStepOpen={() => guide.record('pin-in')}
          onStepClose={() => guide.record('pin-out')}
        >
          Pin a report for quick access.
        </Tour.Step>
        <Tour.Step target="#publish" title="Publishing requires approval" />
      </Tour>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Controlled() {
  const guide = useGuide();
  const [step, setStep] = useState(0);

  return (
    <>
      <VoiceOverStart />
      {guide.trigger}
      <Tour
        {...guide.props}
        withinPortal={false}
        step={step}
        onStepChange={(index) => {
          guide.props.onStepChange(index);
          setStep(index);
        }}
        withOverlay={false}
        withCloseButton={false}
        withKeyboardNavigation={false}
        closeOnEscape={false}
        labels={{
          skip: 'Leave',
          back: 'Previous',
          next: 'Continue',
          close: 'Finish',
          stepCounter: (current, total) => `Part ${current} of ${total}`,
        }}
      >
        <Tour.Step>Choose a delivery method.</Tour.Step>
        <Tour.Step title="Delivery summary">
          <button type="button" onClick={() => guide.setActive(false)}>
            Pause guide
          </button>
        </Tour.Step>
      </Tour>
      <p>Saved position: {step + 1}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Reversed() {
  const guide = useGuide();
  return (
    <>
      <VoiceOverStart />
      {guide.trigger}
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <Tour {...guide.props} dir="rtl" defaultStep={1}>
          <Tour.Step title="Overview">Browse the catalog.</Tour.Step>
          <Tour.Step>Save an item.</Tour.Step>
          <Tour.Step title="Checkout">Review the order.</Tour.Step>
        </Tour>
      </DirectionProvider>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Interactive() {
  const guide = useGuide();
  const [volume, setVolume] = useState(40);
  const [digest, setDigest] = useState<string | null>('Daily');

  return (
    <>
      <VoiceOverStart />
      {guide.trigger}
      <Select
        id="digest"
        label="Digest"
        data={['Daily', 'Weekly']}
        value={digest}
        onChange={setDigest}
        comboboxProps={{ zIndex: 10001 }}
      />
      <div id="volume">
        <Slider thumbLabel="Alert volume" value={volume} onChange={setVolume} />
      </div>
      <Tour {...guide.props} withinPortal={false} withOverlayInteraction closeOnOverlayClick>
        <Tour.Step target="#volume" title="Sound">
          Adjust the alert volume.
        </Tour.Step>
        <Tour.Step target="#digest" title="Updates">
          Choose a digest frequency.
        </Tour.Step>
      </Tour>
      <p>
        Preferences: {volume}, {digest}
      </p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Preview() {
  const guide = useGuide();
  const [shown, setShown] = useState(false);
  return (
    <>
      <VoiceOverStart />
      {guide.trigger}
      {shown && <input id="draft" aria-label="Draft name" />}
      <Tour {...guide.props} withinPortal={false}>
        <Tour.Step title="Drafts">Learn to edit a draft.</Tour.Step>
        <Tour.Step target="#draft" title="Editor" withOverlay={false}>
          <label>
            <input
              type="checkbox"
              checked={shown}
              onChange={(event) => setShown(event.currentTarget.checked)}
            />
            Show draft
          </label>
        </Tour.Step>
        <Tour.Step title="Preview ready">You can review the draft now.</Tour.Step>
      </Tour>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Content() {
  const guide = useGuide();
  const [opened, setOpened] = useState(false);
  const [volume, setVolume] = useState(30);
  const [title, setTitle] = useState('');
  return (
    <>
      <VoiceOverStart />
      {guide.trigger}
      <Tour {...guide.props} withCloseButton={false}>
        <Tour.Step title="Audio settings">
          <button type="button" onClick={() => setOpened(true)}>
            Inspect sample
          </button>
          <Slider thumbLabel="Sample volume" label={null} value={volume} onChange={setVolume} />
          <input
            aria-label="Sample title"
            value={title}
            onChange={(event) => setTitle(event.currentTarget.value)}
          />
        </Tour.Step>
        <Tour.Step title="Audio complete">Your changes are saved.</Tour.Step>
      </Tour>
      <Modal
        opened={opened}
        onClose={() => setOpened(false)}
        title="Sound sample"
        withCloseButton={false}
        zIndex={10001}
      >
        <button type="button" onClick={() => setOpened(false)}>
          Return to settings
        </button>
      </Modal>
      <p>Sample volume: {volume}</p>
      <p>Sample title: {title || 'Untitled'}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Compound() {
  const guide = useGuide();
  const [step, setStep] = useState(0);
  const [target, setTarget] = useState<HTMLParagraphElement | null>(null);
  return (
    <>
      <VoiceOverStart />
      {guide.trigger}
      <p ref={setTarget}>Account settings</p>
      <Tour.Root
        {...guide.props}
        stepsCount={2}
        step={step}
        onStepChange={(index) => {
          guide.props.onStepChange(index);
          setStep(index);
        }}
      >
        <Tour.Overlay targetRect={target?.getBoundingClientRect()} />
        <Tour.Tooltip mounted targetElement={target}>
          <Tour.CloseButton disabled={step === 0} onClick={() => guide.record('icon')} />
          {step === 0 ? (
            <>
              <Tour.Title id="profile-title">Profile</Tour.Title>
              <Tour.Body id="profile-details">Check your name.</Tour.Body>
            </>
          ) : (
            <Tour.Body id="privacy-details">Review account privacy.</Tour.Body>
          )}
          <Tour.Navigation />
        </Tour.Tooltip>
      </Tour.Root>
      <input aria-label="After" readOnly />
    </>
  );
}

function PlaybackGuide({ local }: { local: boolean }) {
  const guide = useGuide();
  const [target, setTarget] = useState<HTMLDivElement | null>(null);
  return (
    <>
      <VoiceOverStart />
      {guide.trigger}
      <div ref={setTarget}>
        <Slider thumbLabel="Playback level" defaultValue={50} />
      </div>
      <Tour.Root
        {...guide.props}
        withinPortal={false}
        stepsCount={1}
        withOverlayInteraction={!local}
      >
        <Tour.Overlay targetRect={target?.getBoundingClientRect()} withInteraction={local} />
        <Tour.Tooltip mounted targetElement={target}>
          <Tour.CloseButton data-disabled />
          <Tour.Title>Playback</Tour.Title>
          <Tour.Body>Try the level control.</Tour.Body>
          <Tour.Navigation />
        </Tour.Tooltip>
      </Tour.Root>
      <input aria-label="After" readOnly />
    </>
  );
}

export function RootInteraction() {
  return <PlaybackGuide local={false} />;
}

export function OverlayInteraction() {
  return <PlaybackGuide local />;
}

export function CompoundBeacon() {
  const guide = useGuide();
  const [shown, setShown] = useState(false);
  return (
    <>
      <VoiceOverStart />
      {guide.trigger}
      <p id="pickup">Pickup location</p>
      <Tour.Root
        {...guide.props}
        withinPortal={false}
        stepsCount={1}
        withOverlay={false}
        withKeyboardNavigation={false}
        onClose={() => {
          setShown(false);
          guide.props.onClose();
        }}
      >
        <Tour.Overlay />
        {!shown && (
          <>
            <Tour.Beacon
              target="#pickup"
              aria-label="Show pickup tips"
              onClick={() => setShown(true)}
            />
            <Tour.Beacon target="#missing" aria-label="Show delivery tips" />
          </>
        )}
        <Tour.Tooltip mounted={shown} aria-label="Pickup tips" aria-describedby="pickup-body">
          <p id="pickup-body">Bring your receipt.</p>
          <Tour.Navigation />
        </Tour.Tooltip>
      </Tour.Root>
      <input aria-label="After" readOnly />
    </>
  );
}

function BeaconGuide({ persistent }: { persistent: boolean }) {
  const guide = useGuide(persistent);
  return (
    <>
      <VoiceOverStart />
      {guide.trigger}
      <p id="folders">Folder list</p>
      <p id="files">File list</p>
      <p id="labels">Label list</p>
      <Tour
        {...guide.props}
        mode="beacon"
        defaultStep={-1}
        withinPortal={false}
        withOverlay={!persistent}
        labels={persistent ? undefined : { beacon: 'Explore' }}
      >
        <Tour.Step target="#folders" title="Folders">
          Organize your files.
        </Tour.Step>
        <Tour.Step target="#files" title="Files" withBeacon={false}>
          Open a file.
        </Tour.Step>
        <Tour.Step target="#missing" title="Archive">
          No archive is available.
        </Tour.Step>
        <Tour.Step target="#labels" title={<strong>Labels</strong>}>
          Group related files.
        </Tour.Step>
      </Tour>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Beacons() {
  return <BeaconGuide persistent />;
}

export function Dismissible() {
  return <BeaconGuide persistent={false} />;
}

export function Removed() {
  const guide = useGuide();
  const [available, setAvailable] = useState(true);
  return (
    <>
      <VoiceOverStart />
      {guide.trigger}
      <Tour {...guide.props} withCloseButton={false}>
        <Tour.Step title="Workspace">Check your shared notes.</Tour.Step>
        {available && (
          <Tour.Step title="Last note">
            <button type="button" onClick={() => setAvailable(false)}>
              Archive note
            </button>
          </Tour.Step>
        )}
      </Tour>
      <p>{available ? 'One note' : 'No notes'}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Empty() {
  const guide = useGuide();
  return (
    <>
      <VoiceOverStart />
      {guide.trigger}
      <Tour {...guide.props} />
      <p>No tips available</p>
      <input aria-label="After" readOnly />
    </>
  );
}
