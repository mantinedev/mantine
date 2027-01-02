import { useState } from 'react';
import data from '@emoji-mart/data';
import { emojiMartAdapter } from '../../adapters';
import { EmojiPicker } from './EmojiPicker';

export default { title: 'EmojiPicker' };

const emojiData = emojiMartAdapter(data);

export function Usage() {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div style={{ padding: 40 }}>
      <EmojiPicker
        data={emojiData}
        onEmojiSelect={(emoji) => setSelected(`${emoji.emoji} ${emoji.name}`)}
      />
      {selected && <div style={{ marginTop: 16 }}>Selected: {selected}</div>}
    </div>
  );
}
