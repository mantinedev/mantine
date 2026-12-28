import data from '@emoji-mart/data';
import { emojiMartAdapter } from '../../adapters';
import { EmojiPickerInput } from './EmojiPickerInput';

export default { title: 'EmojiPickerInput' };

const emojiData = emojiMartAdapter(data);

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <EmojiPickerInput data={emojiData} placeholder="Select emoji" label="Pick an emoji" />
    </div>
  );
}
