import { useLocalStorage } from '@mantine/hooks';
import {
  DEFAULT_READING_SETTINGS,
  ReadingSettingsContext,
  type ReadingSettings,
} from './reading-settings-context';

export function ReadingSettingsProvider({ children }: { children: React.ReactNode }) {
  const [stored, setStored] = useLocalStorage<ReadingSettings>({
    key: 'margins-reading-settings',
    defaultValue: DEFAULT_READING_SETTINGS,
    // Client-only app: read the saved value on the first render so the text never jumps
    getInitialValueInEffect: false,
  });

  // Values saved by an older version may miss keys
  const settings = { ...DEFAULT_READING_SETTINGS, ...stored };
  const update = (patch: Partial<ReadingSettings>) =>
    setStored((current) => ({ ...DEFAULT_READING_SETTINGS, ...current, ...patch }));

  return (
    <ReadingSettingsContext.Provider value={{ settings, update }}>
      {children}
    </ReadingSettingsContext.Provider>
  );
}
