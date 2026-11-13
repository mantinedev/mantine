import { useEffect, useState } from 'react';
import { ArrowUpRightIcon } from '@phosphor-icons/react';
import { Button, useComputedColorScheme } from '@mantine/core';
import { useIntersection } from '@mantine/hooks';
import { HomePageContainer } from '../shared/HomePageContainer/HomePageContainer';
import { HomePageDescription } from '../shared/HomePageDescription/HomePageDescription';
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
const PRIORITY_CARDS = 3;
const PRELOAD_OPTIONS: IntersectionObserverInit = { rootMargin: '800px 0px' };

interface PresetCardProps {
  previewSrc: string | null;
  lowPriority: boolean;
}

function PresetCard({ previewSrc, lowPriority }: PresetCardProps) {
  return (
    <div className={classes.preview}>
      {previewSrc && (
        <img
          className={classes.image}
          src={previewSrc}
          alt=""
          width={1440}
          height={810}
          decoding="async"
          fetchPriority={lowPriority ? 'low' : undefined}
        />
      )}
    </div>
  );
}

interface PresetsMarqueeProps {
  presets: string[];
  scheme: 'light' | 'dark' | null;
  reverse?: boolean;
}

function PresetsMarquee({ presets, scheme, reverse }: PresetsMarqueeProps) {
  const cards = presets.map((preset, index) => (
    <PresetCard
      key={preset}
      previewSrc={scheme && `/assets/theme-presets/${preset}-${scheme}.webp`}
      lowPriority={index >= PRIORITY_CARDS}
    />
  ));

  return (
    <div
      className={classes.marquee}
      data-reverse={reverse || undefined}
      style={{ '--marquee-count': presets.length } as React.CSSProperties}
    >
      <div className={classes.track}>
        <div className={classes.group}>{cards}</div>
        <div className={classes.group} data-duplicate>
          {cards}
        </div>
      </div>
    </div>
  );
}

export function HomePageThemes() {
  const colorScheme = useComputedColorScheme('light', { getInitialValueInEffect: true });
  const { ref, entry } = useIntersection<HTMLDivElement>(PRELOAD_OPTIONS);
  const [previewsVisible, setPreviewsVisible] = useState(false);

  useEffect(() => {
    if (entry?.isIntersecting) {
      setPreviewsVisible(true);
    }
  }, [entry?.isIntersecting]);

  return (
    <section className={classes.root}>
      <div className={classes.showcase} ref={ref} aria-hidden>
        {rows.map((presets, index) => (
          <PresetsMarquee
            key={index}
            presets={presets}
            scheme={previewsVisible ? colorScheme : null}
            reverse={index % 2 === 1}
          />
        ))}
      </div>
      <div className={classes.overlay} />
      <HomePageContainer className={classes.content}>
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
      </HomePageContainer>
    </section>
  );
}
