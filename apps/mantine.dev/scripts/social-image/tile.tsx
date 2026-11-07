import '@mantine/core/styles.css';
import '@mantine/charts/styles.css';
import '@mantine/data-grid/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/schedule/styles.css';

import type { ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { MantineProvider } from '@mantine/core';
import { TrainingActivity } from '../../../ai.mantine.dev/src/examples/mantine-calendar/TrainingActivity/TrainingActivity';
import { BudgetReport } from '../../../ai.mantine.dev/src/examples/mantine-data-grid/BudgetReport/BudgetReport';
import { LogExplorer } from '../../../ai.mantine.dev/src/examples/mantine-data-grid/LogExplorer/LogExplorer';
import { ConferenceProgram } from '../../../ai.mantine.dev/src/examples/mantine-schedule/ConferenceProgram/ConferenceProgram';
import { ContentCalendar } from '../../../ai.mantine.dev/src/examples/mantine-schedule/ContentCalendar/ContentCalendar';
import { ShiftRota } from '../../../ai.mantine.dev/src/examples/mantine-schedule/ShiftRota/ShiftRota';
import { theme } from '../../../ai.mantine.dev/src/theme';
import { FlowDashboard, RevenueDashboard } from './charts';
import layout from './layout.json';
import './tile.css';

interface TileLayout {
  width: number;
  height: number;
  trim?: number;
}

const COMPONENTS: Record<string, ComponentType> = {
  conference: ConferenceProgram,
  contentCalendar: ContentCalendar,
  shiftRota: ShiftRota,
  training: TrainingActivity,
  budget: BudgetReport,
  logs: LogExplorer,
  revenue: RevenueDashboard,
  flow: FlowDashboard,
};

const tiles: Record<string, TileLayout> = layout.tiles;
const key = new URLSearchParams(window.location.search).get('tile') ?? '';
const tile = tiles[key];
const Component = COMPONENTS[key];

createRoot(document.getElementById('root')!).render(
  <MantineProvider theme={theme} forceColorScheme="light">
    <div className="tile" style={{ width: tile.width, height: tile.height }}>
      <div style={{ marginTop: -(tile.trim ?? 0) }}>
        <Component />
      </div>
    </div>
  </MantineProvider>
);
