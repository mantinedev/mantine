import { createContext, useContext } from 'react';
import type {
  Attachment,
  Conversation,
  Flight,
  Hotel,
  ItineraryDay,
  Message,
  ModelChoice,
} from '../data/types';

export type GenerationPhase = 'idle' | 'typing' | 'streaming';

export interface AtlasContextValue {
  conversations: Conversation[];
  /** `null` is a new, empty chat */
  activeId: string | null;
  activeConversation: Conversation | null;
  messages: Message[];
  phase: GenerationPhase;
  model: ModelChoice;
  itinerary: ItineraryDay[];

  setModel: (model: ModelChoice) => void;
  selectConversation: (id: string) => void;
  newChat: () => void;
  renameConversation: (id: string, title: string) => void;
  togglePin: (id: string) => void;
  deleteConversation: (id: string) => void;

  sendMessage: (text: string, attachments: Attachment[]) => void;
  stop: () => void;
  retry: (assistantMessageId: string) => void;
  setFeedback: (messageId: string, feedback: 'up' | 'down' | undefined) => void;

  addFlight: (flight: Flight) => void;
  addHotel: (hotel: Hotel, nights: number) => void;
  moveItem: (dayId: string, fromIndex: number, toIndex: number) => void;
}

export const AtlasContext = createContext<AtlasContextValue | null>(null);

export function useAtlas() {
  const ctx = useContext(AtlasContext);
  if (!ctx) {
    throw new Error('useAtlas must be used inside AtlasProvider');
  }
  return ctx;
}
