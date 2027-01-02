import {
  IconAlertCircle,
  IconCheck,
  IconCompass,
  IconCopy,
  IconRefresh,
  IconThumbDown,
  IconThumbDownFilled,
  IconThumbUp,
  IconThumbUpFilled,
} from '@tabler/icons-react';
import {
  ActionIcon,
  Alert,
  Button,
  CopyButton,
  Group,
  Text,
  ThemeIcon,
  Tooltip,
} from '@mantine/core';
import { formatMessageTime } from '../../data/dates';
import type { Message } from '../../data/types';
import { Markdown } from '../Markdown/Markdown';
import { ToolResults } from '../ToolResults/ToolResults';
import { TypingIndicator } from '../TypingIndicator/TypingIndicator';
import classes from './AssistantMessage.module.css';

interface AssistantMessageProps {
  message: Message;
  /** Retry and feedback are off while another answer is being written */
  busy: boolean;
  onRetry: () => void;
  onFeedback: (feedback: 'up' | 'down' | undefined) => void;
}

export function AssistantMessage({ message, busy, onRetry, onFeedback }: AssistantMessageProps) {
  const streaming = message.status === 'streaming';
  const typing = streaming && message.content.length === 0;
  const failed = message.status === 'error';
  const stopped = message.status === 'stopped';

  return (
    <div className={classes.root} aria-busy={streaming || undefined}>
      <ThemeIcon size="md" radius="xl" className={classes.avatar} aria-hidden>
        <IconCompass size={16} />
      </ThemeIcon>

      <div className={classes.content}>
        {typing && <TypingIndicator />}

        {failed && (
          <Alert
            variant="default"
            color="red"
            icon={<IconAlertCircle size={18} />}
            title="Atlas couldn’t finish this answer"
            className={classes.alert}
          >
            <Text size="sm">
              The connection dropped while the answer was being written. Your message is saved.
            </Text>
            <Button
              variant="default"
              mt="sm"
              leftSection={<IconRefresh size={16} />}
              onClick={onRetry}
              disabled={busy}
            >
              Retry
            </Button>
          </Alert>
        )}

        {!typing && !failed && message.content && <Markdown>{message.content}</Markdown>}
        {stopped && (
          <Text size="sm" className={classes.stopped}>
            {message.content
              ? 'You stopped this answer.'
              : 'You stopped this answer before it started.'}
          </Text>
        )}

        {message.tool && message.status !== 'streaming' && <ToolResults result={message.tool} />}

        {!streaming && !failed && (
          <Tooltip.Group openDelay={400}>
            <Group gap={6} className={classes.actions}>
              <CopyButton value={message.content} timeout={1500}>
                {({ copied, copy }) => (
                  <Tooltip label={copied ? 'Copied' : 'Copy'}>
                    <ActionIcon
                      variant="default"
                      onClick={copy}
                      aria-label={copied ? 'Copied' : 'Copy answer'}
                    >
                      {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
                    </ActionIcon>
                  </Tooltip>
                )}
              </CopyButton>
              <Tooltip label="Retry">
                <ActionIcon
                  variant="default"
                  onClick={onRetry}
                  disabled={busy}
                  aria-label="Retry answer"
                >
                  <IconRefresh size={16} />
                </ActionIcon>
              </Tooltip>
              <Tooltip label="Good answer">
                <ActionIcon
                  variant="default"
                  onClick={() => onFeedback(message.feedback === 'up' ? undefined : 'up')}
                  aria-label="Good answer"
                  aria-pressed={message.feedback === 'up'}
                >
                  {message.feedback === 'up' ? (
                    <IconThumbUpFilled size={16} className={classes.selected} />
                  ) : (
                    <IconThumbUp size={16} />
                  )}
                </ActionIcon>
              </Tooltip>
              <Tooltip label="Bad answer">
                <ActionIcon
                  variant="default"
                  onClick={() => onFeedback(message.feedback === 'down' ? undefined : 'down')}
                  aria-label="Bad answer"
                  aria-pressed={message.feedback === 'down'}
                >
                  {message.feedback === 'down' ? (
                    <IconThumbDownFilled size={16} className={classes.selected} />
                  ) : (
                    <IconThumbDown size={16} />
                  )}
                </ActionIcon>
              </Tooltip>
              <Text size="xs" className={classes.time}>
                <time dateTime={message.createdAt.toISOString()}>
                  {formatMessageTime(message.createdAt)}
                </time>
              </Text>
            </Group>
          </Tooltip.Group>
        )}
      </div>
    </div>
  );
}
