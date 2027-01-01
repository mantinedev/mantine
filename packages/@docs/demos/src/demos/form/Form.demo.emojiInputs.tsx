/* oxlint-disable no-console */
import { Button, Group } from '@mantine/core';
import { EmojiPicker, EmojiPickerInput, EmojiPickerPopover } from '@mantine/emoji';
import { useForm } from '@mantine/form';
import { MantineDemo } from '@mantinex/demo';
import { demoEmojiData } from '../emoji/_demo-data';

const codeEmojiPicker = `
import data from '@emoji-mart/data';
import { Button, Group } from '@mantine/core';
import { emojiMartAdapter, EmojiPicker } from '@mantine/emoji';
import { useForm } from '@mantine/form';

const emojiData = emojiMartAdapter(data);

function Demo() {
  const form = useForm({
    mode: 'controlled',
    initialValues: { emoji: '' },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <EmojiPicker
        data={emojiData}
        columns={7}
        onEmojiSelect={(emoji) => form.setFieldValue('emoji', emoji.emoji)}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
        <output>{form.values.emoji}</output>
      </Group>
    </form>
  );
}
`;

function DemoEmojiPicker() {
  const form = useForm({
    mode: 'controlled',
    initialValues: { emoji: '' },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <EmojiPicker
        data={demoEmojiData}
        columns={7}
        onEmojiSelect={(emoji) => form.setFieldValue('emoji', emoji.emoji)}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
        <output>{form.values.emoji}</output>
      </Group>
    </form>
  );
}

export const emojiPicker: MantineDemo = {
  type: 'code',
  component: DemoEmojiPicker,
  code: codeEmojiPicker,
};

const codeEmojiPickerInput = `
import data from '@emoji-mart/data';
import { Button, Group } from '@mantine/core';
import { emojiMartAdapter, EmojiPickerInput } from '@mantine/emoji';
import { useForm } from '@mantine/form';

const emojiData = emojiMartAdapter(data);

function Demo() {
  const form = useForm({
    initialValues: { emojiId: null as string | null },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <EmojiPickerInput
        label="Reaction"
        placeholder="Select emoji"
        data={emojiData}
        clearable
        {...form.getInputProps('emojiId')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoEmojiPickerInput() {
  const form = useForm({
    initialValues: { emojiId: null as string | null },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <EmojiPickerInput
        label="Reaction"
        placeholder="Select emoji"
        data={demoEmojiData}
        clearable
        {...form.getInputProps('emojiId')}
      />

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const emojiPickerInput: MantineDemo = {
  type: 'code',
  component: DemoEmojiPickerInput,
  code: codeEmojiPickerInput,
};

const codeEmojiPickerPopover = `
import data from '@emoji-mart/data';
import { Button, Group } from '@mantine/core';
import { emojiMartAdapter, EmojiPickerPopover } from '@mantine/emoji';
import { useForm } from '@mantine/form';

const emojiData = emojiMartAdapter(data);

function Demo() {
  const form = useForm({
    mode: 'controlled',
    initialValues: { emoji: '' },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <EmojiPickerPopover
        data={emojiData}
        onEmojiSelect={(emoji) => form.setFieldValue('emoji', emoji.emoji)}
      >
        <Button variant="default">{form.values.emoji || 'Select emoji'}</Button>
      </EmojiPickerPopover>

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}
`;

function DemoEmojiPickerPopover() {
  const form = useForm({
    mode: 'controlled',
    initialValues: { emoji: '' },
  });

  return (
    <form onSubmit={form.onSubmit((values) => console.log(values))}>
      <EmojiPickerPopover
        data={demoEmojiData}
        onEmojiSelect={(emoji) => form.setFieldValue('emoji', emoji.emoji)}
      >
        <Button variant="default">{form.values.emoji || 'Select emoji'}</Button>
      </EmojiPickerPopover>

      <Group mt="md">
        <Button type="submit">Submit</Button>
      </Group>
    </form>
  );
}

export const emojiPickerPopover: MantineDemo = {
  type: 'code',
  component: DemoEmojiPickerPopover,
  code: codeEmojiPickerPopover,
};
