import { useState } from 'react';
import data from '@emoji-mart/data';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { emojiMartAdapter } from '../../adapters';
import { EmojiPickerInput } from './EmojiPickerInput';

export default { title: 'VoiceOver/EmojiPickerInput' };

const choices = {
  emojis: emojiMartAdapter(data).emojis,
  categories: [
    { id: 'people', label: 'Hands', emojis: ['wave', '+1'] },
    { id: 'nature', label: 'Pets', emojis: ['dog', 'cat'] },
  ],
};

export function Validation() {
  const [value, setValue] = useState<string | null>(null);

  return (
    <>
      <VoiceOverStart />
      <EmojiPickerInput
        data={choices}
        label="Reaction"
        description="Shown on your profile"
        placeholder="Choose an emoji"
        required
        error={value ? undefined : 'Pick a reaction'}
        success={value ? 'Reaction accepted' : undefined}
        value={value}
        onChange={setValue}
        pickerProps={{ columns: 4, defaultSkinTone: 3 }}
        clearable
      />
      <p>Value: {value ?? 'none'}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Persistent() {
  const [opened, setOpened] = useState(false);
  const [picks, setPicks] = useState<string[]>([]);

  return (
    <>
      <VoiceOverStart />
      <EmojiPickerInput
        data={choices}
        label="Badge"
        defaultValue="dog"
        opened={opened}
        onOpenedChange={setOpened}
        closeOnSelect={false}
        pickerProps={{ columns: 4, withCategoryNav: false, withSkinToneSelector: false }}
        onEmojiSelect={(emoji) => setPicks((items) => [...items, `${emoji.name} ${emoji.emoji}`])}
      />
      <p>Picked: {picks.join(', ') || 'none'}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Unavailable() {
  return (
    <>
      <VoiceOverStart />
      <EmojiPickerInput data={choices} label="Archived" defaultValue="cat" clearable disabled />
      <EmojiPickerInput data={choices} label="Signature" defaultValue="dog" clearable readOnly />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Pending() {
  const [value, setValue] = useState<string | null>('retired');
  const [pending, setPending] = useState<string | null>(null);

  return (
    <>
      <VoiceOverStart />
      <EmojiPickerInput
        data={choices}
        label="Team icon"
        placeholder="Choose an icon"
        error={value === 'retired' ? 'Icon unavailable' : undefined}
        loading={pending !== null}
        value={value}
        onChange={setPending}
        pickerProps={{ columns: 4, defaultSkinTone: 1 }}
      />
      <button
        type="button"
        onClick={() => {
          setValue(pending);
          setPending(null);
        }}
      >
        {pending ? 'Finish saving' : 'Reset icon'}
      </button>
      <button type="button" onClick={() => setValue('wave')}>
        Use wave
      </button>
      <p>Value: {value ?? 'none'}</p>
      <input aria-label="After" readOnly />
    </>
  );
}
