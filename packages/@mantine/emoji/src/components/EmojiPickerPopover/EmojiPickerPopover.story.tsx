import { useState } from 'react';
import data from '@emoji-mart/data';
import { ActionIcon } from '@mantine/core';
import { emojiMartAdapter } from '../../adapters';
import { EmojiPickerPopover } from './EmojiPickerPopover';

export default { title: 'EmojiPickerPopover' };

const emojiData = emojiMartAdapter(data);

export function Usage() {
  const [opened, setOpened] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div style={{ padding: 40 }}>
      <EmojiPickerPopover
        data={emojiData}
        opened={opened}
        onOpenedChange={setOpened}
        onEmojiSelect={(emoji) => setSelected(emoji.emoji)}
      >
        <ActionIcon variant="default" size="lg" onClick={() => setOpened((o) => !o)}>
          {selected || '☺'}
        </ActionIcon>
      </EmojiPickerPopover>
    </div>
  );
}
