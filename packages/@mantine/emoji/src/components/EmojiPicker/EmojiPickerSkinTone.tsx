import { useState } from 'react';
import {
  ElementProps,
  Popover,
  UnstyledButton,
  UnstyledButtonProps,
  useProps,
} from '@mantine/core';
import { useEmojiPickerContext } from './EmojiPicker.context';

interface EmojiPickerSkinToneProps {
  skinTone: number;
  onSkinToneChange: (skinTone: number) => void;
}

const SKIN_TONE_EMOJIS = ['👋', '👋🏻', '👋🏼', '👋🏽', '👋🏾', '👋🏿'];

const SKIN_TONE_LABEL_KEYS = [
  'skinToneDefault',
  'skinToneLight',
  'skinToneMediumLight',
  'skinToneMedium',
  'skinToneMediumDark',
  'skinToneDark',
] as const;

interface SkinToneTriggerProps
  extends UnstyledButtonProps, ElementProps<'button', keyof UnstyledButtonProps> {
  skinTone: number;
}

function SkinToneTrigger({ skinTone, ...props }: SkinToneTriggerProps) {
  const { labels } = useEmojiPickerContext();
  const trigger = useProps('UnstyledButton', null, props);
  const tone = Number.isInteger(skinTone)
    ? labels[SKIN_TONE_LABEL_KEYS[skinTone]]?.trim()
    : undefined;
  const hasContext = [trigger, trigger.attributes?.root].some(
    (source) =>
      source &&
      (source['aria-description'] !== undefined ||
        source['aria-describedby'] !== undefined ||
        source['aria-labelledby'] !== undefined ||
        ('role' in source && source.role !== undefined && source.role !== 'button') ||
        ('component' in source &&
          source.component !== undefined &&
          source.component !== 'button') ||
        ('renderRoot' in source && !!source.renderRoot))
  );
  const describeTone =
    tone &&
    !hasContext &&
    trigger['aria-label'] === labels.skinTone &&
    trigger.title === labels.skinTone &&
    labels.skinTone?.trim() &&
    tone.replace(/\s+/g, ' ') !== labels.skinTone.trim().replace(/\s+/g, ' ');

  return <UnstyledButton {...props} {...(describeTone && { 'aria-description': tone })} />;
}

export function EmojiPickerSkinTone({ skinTone, onSkinToneChange }: EmojiPickerSkinToneProps) {
  const ctx = useEmojiPickerContext();
  const [opened, setOpened] = useState(false);

  return (
    <Popover
      opened={opened}
      onChange={setOpened}
      position="top"
      withArrow
      withinPortal={false}
      trapFocus
      returnFocus
    >
      <Popover.Target>
        <SkinToneTrigger
          {...ctx.getStyles('skinToneButton')}
          skinTone={skinTone}
          aria-label={ctx.labels.skinTone}
          title={ctx.labels.skinTone}
          onClick={() => setOpened((o) => !o)}
        >
          {SKIN_TONE_EMOJIS[skinTone]}
        </SkinToneTrigger>
      </Popover.Target>
      <Popover.Dropdown {...ctx.getStyles('skinToneDropdown')}>
        <div {...ctx.getStyles('skinToneSelector')}>
          {SKIN_TONE_EMOJIS.map((emoji, index) => (
            <UnstyledButton
              key={index}
              {...ctx.getStyles('skinToneButton')}
              aria-label={ctx.labels[SKIN_TONE_LABEL_KEYS[index]]}
              title={ctx.labels[SKIN_TONE_LABEL_KEYS[index]]}
              aria-pressed={skinTone === index}
              data-active={skinTone === index || undefined}
              data-autofocus={skinTone === index || undefined}
              onClick={() => {
                onSkinToneChange(index);
                setOpened(false);
              }}
            >
              {emoji}
            </UnstyledButton>
          ))}
        </div>
      </Popover.Dropdown>
    </Popover>
  );
}
