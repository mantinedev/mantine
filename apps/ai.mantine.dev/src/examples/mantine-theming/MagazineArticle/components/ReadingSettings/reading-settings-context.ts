import { createContext, useContext } from 'react';

export type TextSize = 'sm' | 'md' | 'lg' | 'xl';
export type BodyFont = 'serif' | 'sans';
export type LineSpacing = 'standard' | 'relaxed';

export interface ReadingSettings {
  size: TextSize;
  font: BodyFont;
  spacing: LineSpacing;
}

export const DEFAULT_READING_SETTINGS: ReadingSettings = {
  size: 'md',
  font: 'serif',
  spacing: 'standard',
};

export interface ReadingSettingsContextValue {
  settings: ReadingSettings;
  update: (patch: Partial<ReadingSettings>) => void;
}

export const ReadingSettingsContext = createContext<ReadingSettingsContextValue | null>(null);

export function useReadingSettings() {
  const context = useContext(ReadingSettingsContext);
  if (!context) {
    throw new Error('useReadingSettings must be used inside ReadingSettingsProvider');
  }
  return context;
}
