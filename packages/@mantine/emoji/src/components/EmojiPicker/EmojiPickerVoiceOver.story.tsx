import { useState } from 'react';
import data from '@emoji-mart/data';
import { DirectionProvider } from '@mantine/core';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { emojiMartAdapter } from '../../adapters';
import { EmojiPicker, EmojiPickerProps } from './EmojiPicker';

export default { title: 'VoiceOver/EmojiPicker' };

const { categories, emojis } = emojiMartAdapter(data);
const animals = {
  id: 'nature',
  label: 'Animals',
  emojis: ['dog', 'cat', 'mouse', 'bear', 'rabbit'],
};
const choices = {
  emojis,
  categories: [
    { id: 'frequent', label: 'Recent', emojis: [] },
    { id: 'people', label: 'Hands', emojis: ['wave', '+1', 'clap', 'v', 'ok_hand'] },
    animals,
    { id: 'places', label: 'Travel', emojis: ['rocket'] },
  ],
};
const catalog = {
  emojis,
  categories: [
    {
      id: 'foods',
      label: 'Food',
      emojis: categories.find((category) => category.id === 'foods')!.emojis.slice(0, 80),
    },
    { id: 'places', label: 'Travel', emojis: ['rocket', 'car'] },
  ],
};

function Picker(props: Partial<EmojiPickerProps>) {
  const [picked, setPicked] = useState<string[]>([]);

  return (
    <>
      <EmojiPicker
        data={choices}
        columns={4}
        onEmojiSelect={(emoji) => setPicked((items) => [...items, `${emoji.name} ${emoji.emoji}`])}
        {...props}
      />
      <p>Picked: {picked.join(', ') || 'none'}</p>
    </>
  );
}

export function Basic() {
  const [query, setQuery] = useState('');

  return (
    <>
      <VoiceOverStart />
      <Picker searchValue={query} onSearchChange={setQuery} />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Virtual() {
  return (
    <>
      <VoiceOverStart />
      <Picker
        data={catalog}
        scrollAreaProps={{ style: { height: 96 } }}
        withSkinToneSelector={false}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Mirrored() {
  return (
    <>
      <VoiceOverStart />
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <Picker
          dir="rtl"
          withSearch={false}
          withPreview={false}
          withSkinToneSelector={false}
          categoryLabels={{ nature: 'Pets' }}
          labels={{ emojis: 'Reactions' }}
        />
      </DirectionProvider>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Tone() {
  const [tone, setTone] = useState(3);

  return (
    <>
      <VoiceOverStart />
      <Picker
        withSearch={false}
        withCategoryNav={false}
        skinTone={tone}
        onSkinToneChange={setTone}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Empty() {
  return (
    <>
      <VoiceOverStart />
      <Picker
        data={{ categories: [], emojis: {} }}
        labels={{ search: 'Find a reaction', clearSearch: 'Reset query' }}
        emptySearchContent="No reactions available"
        withPreview={false}
        withSkinToneSelector={false}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Changing() {
  const [reversed, setReversed] = useState(false);
  const category = reversed ? { ...animals, emojis: [...animals.emojis].reverse() } : animals;

  return (
    <>
      <VoiceOverStart />
      <button type="button" onClick={() => setReversed((current) => !current)}>
        Reverse animals
      </button>
      <Picker
        data={{ emojis, categories: [category] }}
        withCategoryNav={false}
        withSkinToneSelector={false}
      />
      <input aria-label="After" readOnly />
    </>
  );
}
