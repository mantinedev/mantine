import { IconFileText } from '@tabler/icons-react';
import { Group, Image, Text, ThemeIcon } from '@mantine/core';
import { formatMessageTime } from '../../data/dates';
import type { Message } from '../../data/types';
import { formatFileSize } from '../../utils/format-file-size';
import classes from './UserMessage.module.css';

export function UserMessage({ message }: { message: Message }) {
  const images = message.attachments?.filter((file) => file.kind === 'image' && file.url) ?? [];
  const files = message.attachments?.filter((file) => file.kind === 'file' || !file.url) ?? [];

  return (
    <div className={classes.root}>
      {images.length > 0 && (
        <div className={classes.images}>
          {images.map((image) => (
            <Image
              key={image.id}
              src={image.url}
              alt={image.name}
              radius="md"
              className={classes.image}
            />
          ))}
        </div>
      )}

      {files.map((file) => (
        <Group key={file.id} gap="sm" wrap="nowrap" className={classes.file}>
          <ThemeIcon variant="default" size="lg" aria-hidden>
            <IconFileText size={18} />
          </ThemeIcon>
          <div className={classes.fileTexts}>
            <Text size="sm" truncate>
              {file.name}
            </Text>
            <Text size="xs">{formatFileSize(file.size)}</Text>
          </div>
        </Group>
      ))}

      {message.content && <div className={classes.bubble}>{message.content}</div>}

      <Text size="xs" className={classes.time}>
        <time dateTime={message.createdAt.toISOString()}>
          {formatMessageTime(message.createdAt)}
        </time>
      </Text>
    </div>
  );
}
