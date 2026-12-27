import { useId, useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { DirectionProvider } from '../../core';
import { Slider } from './Slider/Slider';

export default { title: 'VoiceOver/Slider' };

export function Basic() {
  const help = useId();
  const [value, setValue] = useState(30);
  const [committed, setCommitted] = useState(30);
  const [saved, setSaved] = useState<number | null>(null);
  const [saves, setSaves] = useState(0);

  return (
    <>
      <VoiceOverStart />
      <p id={help}>Adjust in steps of five.</p>
      <Slider
        name="volume"
        thumbLabel="Volume"
        thumbProps={{ 'aria-describedby': help }}
        min={10}
        max={60}
        step={5}
        largeStep={15}
        value={value}
        onChange={setValue}
        onChangeEnd={setCommitted}
        data-committed={committed}
      />
      <button type="button" onClick={() => {
        setSaved(committed);
        setSaves((current) => current + 1);
      }}>
        Save volume
      </button>
      <output aria-label="Volume result">{saved === null ? 'Not saved' : `Saved ${saved}`}</output>
      <input aria-label="After" readOnly value={`Saves ${saves}, volume ${saved ?? "none"}`} />
    </>
  );
}

export function Vertical() {
  return (
    <>
      <VoiceOverStart />
      <Slider
        name="temperature"
        thumbLabel="Temperature offset"
        thumbValueText={(value) => `${value} degrees Celsius`}
        orientation="vertical"
        h={180}
        min={-2}
        max={2}
        step={0.5}
        largeStep={1.25}
        defaultValue={-1}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

const speeds = [
  { value: 10, label: 'Low' },
  { value: 35, label: 'Medium', hidden: true },
  { value: 90, label: 'High' },
];

export function RtlMarks() {
  return (
    <>
      <VoiceOverStart />
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <Slider
          dir="rtl"
          name="fan"
          thumbLabel="Fan speed"
          thumbValueText={(value) => speeds.find((speed) => speed.value === value)!.label}
          min={10}
          max={90}
          marks={speeds}
          restrictToMarks
          defaultValue={35}
        />
      </DirectionProvider>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Domain() {
  return (
    <>
      <VoiceOverStart />
      <Slider
        name="brightness"
        thumbLabel="Brightness"
        domain={[0, 100]}
        min={10}
        max={90}
        defaultValue={50}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Scaled() {
  return (
    <>
      <VoiceOverStart />
      <Slider
        name="budget"
        thumbLabel="Budget"
        min={1}
        max={5}
        defaultValue={3}
        scale={(value) => value * 10}
        thumbValueText={(value) => `${value} dollars`}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function NoChoices() {
  const [committed, setCommitted] = useState<number | null>(null);

  return (
    <>
      <VoiceOverStart />
      <Slider
        name="limit"
        thumbLabel="Download limit"
        min={10}
        max={90}
        defaultValue={50}
        marks={[{ value: 0 }, { value: 100 }]}
        restrictToMarks
        onChangeEnd={setCommitted}
        data-committed={committed ?? 'none'}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Disabled() {
  const [enabled, setEnabled] = useState(false);

  return (
    <>
      <VoiceOverStart />
      <button
        type="button"
        aria-pressed={enabled}
        onClick={() => setEnabled((current) => !current)}
      >
        Enable balance
      </button>
      <Slider name="balance" thumbLabel="Balance" defaultValue={50} disabled={!enabled} />
      <input aria-label="After" readOnly />
    </>
  );
}

function VolumeAcceptance({ rejectFirst }: { rejectFirst: boolean }) {
  const [value, setValue] = useState(20);
  const [changes, setChanges] = useState<number[]>([]);
  const [ends, setEnds] = useState<number[]>([]);

  return (
    <>
      <VoiceOverStart />
      <form
        aria-label="Audio settings"
        data-changes={JSON.stringify(changes)}
        data-ends={JSON.stringify(ends)}
      >
        <Slider
          name="volume"
          thumbLabel="Volume"
          value={value}
          largeStep={10}
          onChange={(next) => {
            setChanges((previous) => [...previous, next]);
            if (!rejectFirst || changes.length > 0) {
              setValue(next);
            }
          }}
          onChangeEnd={(next) => setEnds((previous) => [...previous, next])}
        />
      </form>
      <input aria-label="After" readOnly />
    </>
  );
}

export function AcceptVolume() {
  return <VolumeAcceptance rejectFirst={false} />;
}

export function RejectVolume() {
  return <VolumeAcceptance rejectFirst />;
}
