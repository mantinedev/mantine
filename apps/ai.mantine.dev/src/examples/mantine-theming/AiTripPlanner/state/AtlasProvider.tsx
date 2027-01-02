import { useCallback, useEffect, useRef, useState } from 'react';
import { notifications } from '@mantine/notifications';
import {
  CURRENT_CONVERSATION_ID,
  conversations as initialConversations,
  currentMessages,
  getStubMessages,
  initialItinerary,
} from '../data/mock';
import { getReply } from '../data/replies';
import type {
  Attachment,
  Conversation,
  Flight,
  Hotel,
  ItineraryDay,
  ItineraryItem,
  Message,
  ModelChoice,
} from '../data/types';
import { AtlasContext, type AtlasContextValue, type GenerationPhase } from './atlas-context';

const SPEED: Record<ModelChoice, { typing: number; word: number }> = {
  fast: { typing: 700, word: 28 },
  thorough: { typing: 1600, word: 55 },
};

/** The third message sent in a session fails once. */
const FAILING_MESSAGE_NUMBER = 3;

const uid = () => crypto.randomUUID();

function makeTitle(text: string, attachments: Attachment[]) {
  const source = text.trim() || attachments[0]?.name || 'New conversation';
  const firstLine = source.split('\n')[0];
  return firstLine.length > 48 ? `${firstLine.slice(0, 47).trimEnd()}…` : firstLine;
}

/** Items keep the time slots of their positions when the order changes. */
function reorderWithSlots(items: ItineraryItem[], from: number, to: number) {
  const slots = items.map((item) => item.slot);
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next.map((item, index) => ({ ...item, slot: slots[index] }));
}

interface Generation {
  conversationId: string;
  messageId: string;
}

export function AtlasProvider({ children }: { children: React.ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>(initialConversations);
  const [messagesById, setMessagesById] = useState<Record<string, Message[]>>({
    [CURRENT_CONVERSATION_ID]: currentMessages,
  });
  const [activeId, setActiveId] = useState<string | null>(CURRENT_CONVERSATION_ID);
  const [phase, setPhase] = useState<GenerationPhase>('idle');
  const [model, setModel] = useState<ModelChoice>('fast');
  const [itinerary, setItinerary] = useState<ItineraryDay[]>(initialItinerary);

  const timers = useRef<number[]>([]);
  const generation = useRef<Generation | null>(null);
  const sentCount = useRef(0);
  const failedOnce = useRef(false);

  const clearTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };

  useEffect(() => clearTimers, []);

  const updateMessages = useCallback(
    (conversationId: string, update: (messages: Message[]) => Message[]) => {
      setMessagesById((current) => ({
        ...current,
        [conversationId]: update(current[conversationId] ?? []),
      }));
    },
    []
  );

  const patchMessage = useCallback(
    (conversationId: string, messageId: string, patch: Partial<Message>) => {
      updateMessages(conversationId, (messages) =>
        messages.map((message) => (message.id === messageId ? { ...message, ...patch } : message))
      );
    },
    [updateMessages]
  );

  const touchConversation = (conversationId: string) => {
    setConversations((current) =>
      current.map((item) =>
        item.id === conversationId ? { ...item, updatedAt: new Date() } : item
      )
    );
  };

  const stop = useCallback(() => {
    clearTimers();
    const current = generation.current;
    if (current) {
      patchMessage(current.conversationId, current.messageId, { status: 'stopped' });
    }
    generation.current = null;
    setPhase('idle');
  }, [patchMessage]);

  const generate = (
    conversationId: string,
    prompt: string,
    attachments: Attachment[],
    options: { replaceId?: string; fail?: boolean } = {}
  ) => {
    clearTimers();
    const messageId = options.replaceId ?? uid();
    const placeholder: Message = {
      id: messageId,
      role: 'assistant',
      content: '',
      createdAt: new Date(),
      status: 'streaming',
    };

    updateMessages(conversationId, (messages) =>
      options.replaceId
        ? messages.map((message) => (message.id === messageId ? placeholder : message))
        : [...messages, placeholder]
    );
    generation.current = { conversationId, messageId };
    setPhase('typing');

    const speed = SPEED[model];
    const reply = getReply(prompt, attachments);
    const words = reply.content.match(/\S+\s*/g) ?? [];

    const start = window.setTimeout(() => {
      if (options.fail) {
        patchMessage(conversationId, messageId, { status: 'error' });
        generation.current = null;
        setPhase('idle');
        return;
      }

      setPhase('streaming');
      let index = 0;
      const tick = () => {
        index += 1;
        const content = words.slice(0, index).join('');
        if (index >= words.length) {
          patchMessage(conversationId, messageId, {
            content,
            tool: reply.tool,
            status: 'done',
            createdAt: new Date(),
          });
          generation.current = null;
          setPhase('idle');
          touchConversation(conversationId);
          return;
        }
        patchMessage(conversationId, messageId, { content });
        timers.current.push(window.setTimeout(tick, speed.word));
      };
      tick();
    }, speed.typing);
    timers.current.push(start);
  };

  const sendMessage = (text: string, attachments: Attachment[]) => {
    if (phase !== 'idle') {
      return;
    }

    let conversationId = activeId;
    if (!conversationId) {
      conversationId = uid();
      const conversation: Conversation = {
        id: conversationId,
        title: makeTitle(text, attachments),
        updatedAt: new Date(),
        pinned: false,
      };
      setConversations((current) => [conversation, ...current]);
      setActiveId(conversationId);
    }

    const message: Message = {
      id: uid(),
      role: 'user',
      content: text.trim(),
      createdAt: new Date(),
      attachments: attachments.length > 0 ? attachments : undefined,
    };
    updateMessages(conversationId, (messages) => [...messages, message]);
    touchConversation(conversationId);

    sentCount.current += 1;
    const fail = sentCount.current === FAILING_MESSAGE_NUMBER && !failedOnce.current;
    if (fail) {
      failedOnce.current = true;
    }
    generate(conversationId, text, attachments, { fail });
  };

  const retry = (assistantMessageId: string) => {
    if (!activeId || phase !== 'idle') {
      return;
    }
    const messages = messagesById[activeId] ?? [];
    const index = messages.findIndex((message) => message.id === assistantMessageId);
    const question = messages
      .slice(0, index)
      .reverse()
      .find((message) => message.role === 'user');
    generate(activeId, question?.content ?? '', question?.attachments ?? [], {
      replaceId: assistantMessageId,
    });
  };

  const selectConversation = (id: string) => {
    if (id === activeId) {
      return;
    }
    stop();
    const conversation = conversations.find((item) => item.id === id);
    if (conversation && !messagesById[id]) {
      setMessagesById((current) => ({ ...current, [id]: getStubMessages(conversation) }));
    }
    setActiveId(id);
  };

  const newChat = () => {
    stop();
    setActiveId(null);
  };

  const renameConversation = (id: string, title: string) => {
    setConversations((current) =>
      current.map((item) => (item.id === id ? { ...item, title } : item))
    );
  };

  const togglePin = (id: string) => {
    setConversations((current) =>
      current.map((item) => (item.id === id ? { ...item, pinned: !item.pinned } : item))
    );
  };

  const deleteConversation = (id: string) => {
    if (id === activeId) {
      stop();
      setActiveId(null);
    }
    setConversations((current) => current.filter((item) => item.id !== id));
  };

  const setFeedback = (messageId: string, feedback: 'up' | 'down' | undefined) => {
    if (activeId) {
      patchMessage(activeId, messageId, { feedback });
    }
  };

  const addFlight = (flight: Flight) => {
    setItinerary((days) =>
      days.map((day, dayIndex) => {
        if (dayIndex !== 0) {
          return day;
        }
        const items = day.items.filter((item) => item.source?.kind !== 'flight');
        const item: ItineraryItem = {
          id: uid(),
          slot: 'morning',
          title: `Flight ${flight.flightNumber} ${flight.from} → ${flight.to}`,
          detail: flight.airline,
          cost: flight.price * 2,
          source: { kind: 'flight', id: flight.id },
        };
        return { ...day, items: [item, ...items] };
      })
    );
    notifications.show({
      title: 'Flight added to your trip',
      message: `${flight.airline} ${flight.flightNumber} is on day 1`,
    });
  };

  const addHotel = (hotel: Hotel, nights: number) => {
    setItinerary((days) =>
      days.map((day, dayIndex) => {
        if (dayIndex !== 0) {
          return day;
        }
        const items = day.items.filter((item) => item.source?.kind !== 'hotel');
        const flightIndex = items.findIndex((item) => item.source?.kind === 'flight');
        const item: ItineraryItem = {
          id: uid(),
          slot: 'afternoon',
          title: `Check in at ${hotel.name}`,
          detail: `${hotel.neighborhood}, ${nights} nights`,
          cost: hotel.pricePerNight * nights,
          source: { kind: 'hotel', id: hotel.id },
        };
        const next = [...items];
        next.splice(flightIndex + 1, 0, item);
        return { ...day, items: next };
      })
    );
    notifications.show({
      title: 'Hotel added to your trip',
      message: `${hotel.name} for ${nights} nights, check-in on day 1`,
    });
  };

  const moveItem = (dayId: string, fromIndex: number, toIndex: number) => {
    setItinerary((days) =>
      days.map((day) =>
        day.id === dayId ? { ...day, items: reorderWithSlots(day.items, fromIndex, toIndex) } : day
      )
    );
  };

  const activeConversation = conversations.find((item) => item.id === activeId) ?? null;
  const messages = (activeId && messagesById[activeId]) || [];

  const value: AtlasContextValue = {
    conversations,
    activeId,
    activeConversation,
    messages,
    phase,
    model,
    itinerary,
    setModel,
    selectConversation,
    newChat,
    renameConversation,
    togglePin,
    deleteConversation,
    sendMessage,
    stop,
    retry,
    setFeedback,
    addFlight,
    addHotel,
    moveItem,
  };

  return <AtlasContext.Provider value={value}>{children}</AtlasContext.Provider>;
}
