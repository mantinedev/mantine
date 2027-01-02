import type { MantineThemeSurfaceValues } from './theme.types';

export const surfaceColors = {
  page: 'surface-page',
  panel: 'surface-panel',
  panel2: 'surface-panel-2',
  sunken: 'surface-sunken',
  muted: 'surface-muted',
  input: 'surface-input',
} as const satisfies Record<keyof MantineThemeSurfaceValues, string>;

export type SurfaceColor = (typeof surfaceColors)[keyof typeof surfaceColors];
