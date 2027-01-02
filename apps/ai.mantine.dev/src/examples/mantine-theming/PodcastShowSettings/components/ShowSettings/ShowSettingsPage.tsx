'use client';

import { useAppState } from '../AppState/AppStateProvider';
import { ShowSettingsForm } from './ShowSettingsForm/ShowSettingsForm';

export function ShowSettingsPage() {
  const { currentShow } = useAppState();
  // A new form for every show, so switching shows starts from that show's saved settings
  return <ShowSettingsForm key={currentShow.id} showId={currentShow.id} />;
}
