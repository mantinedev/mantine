import { forwardRef, useState } from 'react';
import {
  IconArrowUp,
  IconBolt,
  IconBrain,
  IconCheck,
  IconChevronDown,
  IconFileText,
  IconPaperclip,
  IconPhoto,
  IconPlayerStopFilled,
} from '@tabler/icons-react';
import { ActionIcon, Button, Group, Menu, Pill, Text, Textarea, Tooltip } from '@mantine/core';
import { useFileDialog } from '@mantine/hooks';
import type { Attachment, ModelChoice } from '../../data/types';
import { useAtlas } from '../../state/atlas-context';
import classes from './Composer.module.css';

const MODELS: { value: ModelChoice; label: string; description: string; icon: typeof IconBolt }[] =
  [
    {
      value: 'fast',
      label: 'Fast',
      description: 'Quick answers for everyday questions',
      icon: IconBolt,
    },
    {
      value: 'thorough',
      label: 'Thorough',
      description: 'Takes longer, compares more options',
      icon: IconBrain,
    },
  ];

function toAttachments(files: FileList | null): Attachment[] {
  return Array.from(files ?? []).map((file) => {
    const isImage = file.type.startsWith('image/');
    return {
      id: crypto.randomUUID(),
      name: file.name,
      size: file.size,
      kind: isImage ? 'image' : 'file',
      url: isImage ? URL.createObjectURL(file) : undefined,
    };
  });
}

interface ComposerProps {
  onSend: (text: string, attachments: Attachment[]) => void;
}

export const Composer = forwardRef<HTMLTextAreaElement, ComposerProps>(function Composer(
  { onSend },
  ref
) {
  const { phase, stop, model, setModel } = useAtlas();
  const [value, setValue] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const busy = phase !== 'idle';

  const addFiles = (files: FileList | null) =>
    setAttachments((current) => [...current, ...toAttachments(files)]);
  const photoDialog = useFileDialog({ accept: 'image/*', resetOnOpen: true, onChange: addFiles });
  const fileDialog = useFileDialog({
    accept: '.pdf,.doc,.docx,.txt,.csv,.ics,.eml',
    resetOnOpen: true,
    onChange: addFiles,
  });

  const removeAttachment = (attachment: Attachment) => {
    if (attachment.url) {
      URL.revokeObjectURL(attachment.url);
    }
    setAttachments((current) => current.filter((item) => item.id !== attachment.id));
  };

  const submit = () => {
    if (busy || (!value.trim() && attachments.length === 0)) {
      return;
    }
    onSend(value, attachments);
    setValue('');
    setAttachments([]);
  };

  const current = MODELS.find((item) => item.value === model)!;

  return (
    <form
      className={classes.composer}
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <div className={classes.box}>
        {attachments.length > 0 && (
          <Pill.Group className={classes.attachments}>
            {attachments.map((attachment) => (
              <Pill
                key={attachment.id}
                size="lg"
                withRemoveButton
                onRemove={() => removeAttachment(attachment)}
                removeButtonProps={{ 'aria-label': `Remove ${attachment.name}` }}
                className={classes.pill}
              >
                <span className={classes.pillContent}>
                  {attachment.url ? (
                    <img src={attachment.url} alt="" className={classes.thumb} />
                  ) : (
                    <IconFileText size={16} className={classes.fileIcon} />
                  )}
                  <span className={classes.pillName}>{attachment.name}</span>
                </span>
              </Pill>
            ))}
          </Pill.Group>
        )}

        <Textarea
          ref={ref}
          variant="unstyled"
          autosize
          minRows={1}
          maxRows={8}
          placeholder="Ask Atlas about your trip"
          aria-label="Message"
          value={value}
          onChange={(event) => setValue(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              submit();
            }
          }}
          classNames={{ input: classes.input }}
        />

        <Group justify="space-between" wrap="nowrap" className={classes.toolbar}>
          <Group gap={6} wrap="nowrap">
            <Menu position="top-start" width={180}>
              <Menu.Target>
                <Tooltip label="Attach photos or files">
                  <ActionIcon variant="default" size="input-sm" aria-label="Attach photos or files">
                    <IconPaperclip size={18} />
                  </ActionIcon>
                </Tooltip>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item leftSection={<IconPhoto size={16} />} onClick={photoDialog.open}>
                  Photos
                </Menu.Item>
                <Menu.Item leftSection={<IconFileText size={16} />} onClick={fileDialog.open}>
                  Files
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>

            <Menu position="top-start" width={280}>
              <Menu.Target>
                <Button
                  variant="default"
                  leftSection={<current.icon size={16} />}
                  rightSection={<IconChevronDown size={14} />}
                  aria-label={`Model: ${current.label}`}
                >
                  {current.label}
                </Button>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Label>Answer style</Menu.Label>
                {MODELS.map((item) => (
                  <Menu.Item
                    key={item.value}
                    leftSection={<item.icon size={16} />}
                    rightSection={item.value === model ? <IconCheck size={16} /> : null}
                    onClick={() => setModel(item.value)}
                    description={item.description}
                    aria-checked={item.value === model}
                    role="menuitemradio"
                  >
                    {item.label}
                  </Menu.Item>
                ))}
              </Menu.Dropdown>
            </Menu>
          </Group>

          {busy ? (
            <Tooltip label="Stop">
              <ActionIcon variant="default" size="input-sm" onClick={stop} aria-label="Stop answer">
                <IconPlayerStopFilled size={16} />
              </ActionIcon>
            </Tooltip>
          ) : (
            <ActionIcon type="submit" size="input-sm" aria-label="Send message">
              <IconArrowUp size={18} />
            </ActionIcon>
          )}
        </Group>
      </div>

      <Text size="xs" className={classes.hint} visibleFrom="sm">
        Enter to send, Shift+Enter for a new line. Atlas can make mistakes, check prices before
        booking.
      </Text>
    </form>
  );
});
