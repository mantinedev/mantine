import { useState } from 'react';
import data from '@emoji-mart/data';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { emojiMartAdapter } from '../../adapters';
import { EmojiPickerPopover } from './EmojiPickerPopover';

export default { title: 'VoiceOver/EmojiPickerPopover' };

const choices = {
  emojis: emojiMartAdapter(data).emojis,
  categories: [
    { id: 'people', label: 'Hands', emojis: ['wave', '+1'] },
    { id: 'nature', label: 'Pets', emojis: ['dog', 'cat'] },
  ],
};

export function Basic() {
  const [picked, setPicked] = useState<string[]>([]);

  return (
    <>
      <VoiceOverStart />
      <EmojiPickerPopover
        data={choices}
        columns={4}
        onEmojiSelect={(emoji) => setPicked((items) => [...items, `${emoji.name} ${emoji.emoji}`])}
      >
        <button type="button">Add reaction</button>
      </EmojiPickerPopover>
      <p>Picked: {picked.join(', ') || 'none'}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Multiple() {
  const [opened, setOpened] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);

  return (
    <>
      <VoiceOverStart />
      <EmojiPickerPopover
        data={choices}
        columns={4}
        opened={opened}
        onOpenedChange={setOpened}
        closeOnSelect={false}
        popoverProps={{ withinPortal: false }}
        withSearch={false}
        withCategoryNav={false}
        withPreview={false}
        withSkinToneSelector={false}
        onEmojiSelect={(emoji) => setPicked((items) => [...items, `${emoji.name} ${emoji.emoji}`])}
      >
        <button type="button" onClick={() => setOpened((current) => !current)}>
          Add reactions
        </button>
      </EmojiPickerPopover>
      <p>Picked: {picked.join(', ') || 'none'}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Empty() {
  return (
    <>
      <VoiceOverStart />
      <EmojiPickerPopover
        data={{ categories: [], emojis: {} }}
        withSearch={false}
        withPreview={false}
        withSkinToneSelector={false}
      >
        <button type="button">Saved reactions</button>
      </EmojiPickerPopover>
      <input aria-label="After" readOnly />
    </>
  );
}
