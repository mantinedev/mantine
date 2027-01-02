'use client';

import { createContext, useContext, useMemo, useState } from 'react';
import {
  createEpisodes,
  createShowSettings,
  SHOWS,
  type Episode,
  type Show,
  type ShowSettings,
} from '../../lib/mock-data';

interface AppStateContextValue {
  now: number;
  shows: Show[];
  episodes: Episode[];
  currentShow: Show;
  setCurrentShowId: (id: string) => void;
  getSettings: (showId: string) => ShowSettings;
  updateSettings: (showId: string, update: (settings: ShowSettings) => ShowSettings) => void;
  deleteShow: (showId: string) => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ now, children }: { now: number; children: React.ReactNode }) {
  const [settings, setSettings] = useState(() => createShowSettings(now));
  const [showIds, setShowIds] = useState(() => SHOWS.map((show) => show.id));
  const [currentShowId, setCurrentShowId] = useState(SHOWS[0].id);
  const episodes = useMemo(() => createEpisodes(now), [now]);

  const value = useMemo<AppStateContextValue>(() => {
    // The switcher, breadcrumb and search read the saved title and cover
    const shows = showIds.map((id) => {
      const show = SHOWS.find((item) => item.id === id)!;
      return { ...show, title: settings[id].title, cover: settings[id].cover };
    });

    return {
      now,
      shows,
      episodes: episodes.filter((episode) => showIds.includes(episode.showId)),
      currentShow: shows.find((show) => show.id === currentShowId) ?? shows[0],
      setCurrentShowId,
      getSettings: (showId) => settings[showId],
      updateSettings: (showId, update) =>
        setSettings((current) => ({ ...current, [showId]: update(current[showId]) })),
      deleteShow: (showId) => {
        const remaining = showIds.filter((id) => id !== showId);
        setShowIds(remaining);
        if (currentShowId === showId) {
          setCurrentShowId(remaining[0]);
        }
      },
    };
  }, [now, settings, showIds, currentShowId, episodes]);

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used inside AppStateProvider');
  }
  return context;
}
