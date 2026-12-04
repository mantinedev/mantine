export type ModelChoice = 'fast' | 'thorough';

export interface Conversation {
  id: string;
  title: string;
  updatedAt: Date;
  pinned: boolean;
}

export interface Attachment {
  id: string;
  name: string;
  kind: 'image' | 'file';
  size: number;
  /** Object URL or remote URL of an image */
  url?: string;
}

export interface Flight {
  id: string;
  airline: string;
  flightNumber: string;
  from: string;
  to: string;
  departAt: Date;
  arriveAt: Date;
  stops: number;
  stopover?: string;
  /** Price per person in EUR */
  price: number;
}

export interface Hotel {
  id: string;
  name: string;
  neighborhood: string;
  photo: string;
  rating: number;
  reviews: number;
  /** Price per night in EUR */
  pricePerNight: number;
}

export type ToolResult =
  | { kind: 'flights'; items: Flight[] }
  | { kind: 'hotels'; items: Hotel[]; nights: number };

export type MessageStatus = 'done' | 'streaming' | 'stopped' | 'error';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: Date;
  attachments?: Attachment[];
  tool?: ToolResult;
  status?: MessageStatus;
  feedback?: 'up' | 'down';
}

export type DaySlot = 'morning' | 'afternoon' | 'evening';

export interface ItineraryItem {
  id: string;
  slot: DaySlot;
  title: string;
  detail?: string;
  /** Estimated cost for both travellers in EUR */
  cost?: number;
  /** Set for items added from a tool result */
  source?: { kind: 'flight' | 'hotel'; id: string };
}

export interface ItineraryDay {
  id: string;
  date: Date;
  title: string;
  items: ItineraryItem[];
}

export interface SuggestedPrompt {
  id: string;
  title: string;
  prompt: string;
  icon: 'beach' | 'city' | 'train' | 'family';
}
