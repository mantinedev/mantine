import { ArrowUpRightIcon } from '@phosphor-icons/react';
import { Button } from '@mantine/core';
import { HomePageDescription } from '../shared/HomePageDescription/HomePageDescription';
import { HomePageShowcase } from '../shared/HomePageShowcase/HomePageShowcase';
import { HomePageTitle } from '../shared/HomePageTitle/HomePageTitle';
import classes from './HomePageThemes.module.css';

const THEMES_URL = 'https://themes.mantine.dev';

const rows = [
  [
    'saltwater',
    'riverline',
    'night-shift',
    'fernhill',
    'clerk',
    'shelfwise',
    'inkwell',
    'low-tide',
    'tidewrack',
    'second-home',
    'halcyon',
    'quarry',
  ],
  [
    'fieldwork',
    'hearth',
    'clay-and-wheel',
    'understory',
    'piano-lessons',
    'larder',
    'union-canal',
    'kestrel',
    'slate',
    'benchbook',
    'tern',
  ],
];

const presetsCount = rows.flat().length;

export function HomePageThemes() {
  return (
    <HomePageShowcase
      rows={rows}
      getImageSrc={(preset, colorScheme) => `/assets/theme-presets/${preset}-${colorScheme}.webp`}
    >
      <HomePageTitle order={2}>Theme editor</HomePageTitle>
      <HomePageDescription className={classes.description}>
        Pick colors, fonts, spacing, radius and shadows and see them applied to {presetsCount}{' '}
        realistic apps: dashboards, articles, landing pages, calendars, chats and AI assistants.
        Check both color schemes, then copy the theme code into your project.
      </HomePageDescription>

      <div className={classes.actions}>
        <Button
          component="a"
          href={`${THEMES_URL}/`}
          size="lg"
          radius="md"
          className={classes.primaryAction}
          rightSection={<ArrowUpRightIcon size={20} />}
        >
          Open theme editor
        </Button>
      </div>
    </HomePageShowcase>
  );
}
