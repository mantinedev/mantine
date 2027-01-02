import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { IconArrowDown } from '@tabler/icons-react';
import { Button, ScrollArea, Transition } from '@mantine/core';
import type { Attachment } from '../../data/types';
import { useAtlas } from '../../state/atlas-context';
import { AssistantMessage } from '../AssistantMessage/AssistantMessage';
import { Composer } from '../Composer/Composer';
import { EmptyChat } from '../EmptyChat/EmptyChat';
import { UserMessage } from '../UserMessage/UserMessage';
import classes from './ChatView.module.css';

/** Distance from the bottom, in px, that still counts as "at the latest message" */
const BOTTOM_THRESHOLD = 48;

export function ChatView() {
  const { activeId, messages, phase, sendMessage, retry, setFeedback } = useAtlas();
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const following = useRef(true);
  /** scrollTop after the last automatic scroll, to tell the reader's scrolling from ours */
  const autoTop = useRef(0);
  const [showJump, setShowJump] = useState(false);
  const busy = phase !== 'idle';

  const scrollToBottom = () => {
    const viewport = viewportRef.current;
    if (viewport) {
      viewport.scrollTop = viewport.scrollHeight;
      autoTop.current = viewport.scrollTop;
    }
  };

  const unfollow = () => {
    following.current = false;
    setShowJump(true);
  };

  /** The reader moved up since our last automatic scroll, even if no scroll event has run yet. */
  const readerScrolledUp = () => {
    const viewport = viewportRef.current;
    return !!viewport && viewport.scrollTop < autoTop.current - 2;
  };

  const follow = () => {
    following.current = true;
    setShowJump(false);
  };

  // A new conversation opens at its latest message, with the composer focused.
  useLayoutEffect(() => {
    follow();
    scrollToBottom();
    // Phones would open the keyboard over the conversation.
    if (window.matchMedia('(hover: hover)').matches) {
      composerRef.current?.focus({ preventScroll: true });
    }
  }, [activeId]);

  // While following, every new word keeps the latest message in view.
  useLayoutEffect(() => {
    if (!following.current) {
      return;
    }
    if (readerScrolledUp()) {
      unfollow();
    } else {
      scrollToBottom();
    }
  }, [messages]);

  // Content can also grow without a state change (images loading).
  useEffect(() => {
    const content = contentRef.current;
    if (!content) {
      return undefined;
    }
    const observer = new ResizeObserver(() => {
      if (following.current && !readerScrolledUp()) {
        scrollToBottom();
      }
    });
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  const handleScroll = () => {
    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }
    const distance = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight;
    const atBottom = distance <= BOTTOM_THRESHOLD;
    if (atBottom) {
      autoTop.current = viewport.scrollTop;
    }
    following.current = atBottom;
    setShowJump(!atBottom);
  };

  const handleSend = (text: string, attachments: Attachment[]) => {
    follow();
    sendMessage(text, attachments);
  };

  return (
    <div className={classes.root}>
      <ScrollArea
        className={classes.scroll}
        viewportRef={viewportRef}
        onScrollPositionChange={handleScroll}
        viewportProps={{
          // Scrolling up with the wheel stops following at once, before the next word lands.
          onWheel: (event) => {
            const viewport = event.currentTarget;
            const scrollable = viewport.scrollHeight > viewport.clientHeight;
            if (event.deltaY < 0 && scrollable && viewport.scrollTop > 0 && following.current) {
              unfollow();
            }
          },
        }}
        scrollbars="y"
        type="auto"
      >
        <div ref={contentRef} className={classes.column}>
          {messages.length === 0 ? (
            <EmptyChat onPick={(prompt) => handleSend(prompt, [])} />
          ) : (
            <div
              className={classes.messages}
              role="log"
              aria-live="polite"
              aria-relevant="additions"
            >
              {messages.map((message) =>
                message.role === 'user' ? (
                  <UserMessage key={message.id} message={message} />
                ) : (
                  <AssistantMessage
                    key={message.id}
                    message={message}
                    busy={busy}
                    onRetry={() => retry(message.id)}
                    onFeedback={(feedback) => setFeedback(message.id, feedback)}
                  />
                )
              )}
            </div>
          )}
        </div>
      </ScrollArea>

      <div className={classes.bottom}>
        <Transition mounted={showJump && messages.length > 0} transition="slide-up" duration={150}>
          {(styles) => (
            <Button
              style={styles}
              variant="default"
              size="sm"
              leftSection={<IconArrowDown size={16} />}
              className={classes.jump}
              onClick={() => {
                follow();
                scrollToBottom();
              }}
            >
              Jump to latest
            </Button>
          )}
        </Transition>
        <div className={classes.column}>
          <Composer ref={composerRef} onSend={handleSend} />
        </div>
      </div>
    </div>
  );
}
