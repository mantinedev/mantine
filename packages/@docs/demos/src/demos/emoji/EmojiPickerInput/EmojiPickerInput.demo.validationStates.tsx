import { EmojiPickerInput } from '@mantine/emoji';
import { getInputValidationDemo } from '../../../shared';
import { demoEmojiData } from '../_demo-data';

const code = `
import data from '@emoji-mart/data';
import { emojiMartAdapter, EmojiPickerInput } from '@mantine/emoji';

const emojiData = emojiMartAdapter(data);

function Demo() {
  return (
    <EmojiPickerInput
      label="Status emoji"
      defaultValue="grinning"
      data={emojiData}
      {{props}}
    />
  );
}
`;

export const validationStates = getInputValidationDemo({
  code,
  error: 'This emoji is unavailable',
  warning: 'This emoji may not appear on older devices',
  success: 'Emoji accepted',
  render: (props) => (
    <EmojiPickerInput
      label="Status emoji"
      defaultValue="grinning"
      data={demoEmojiData}
      {...props}
    />
  ),
});
