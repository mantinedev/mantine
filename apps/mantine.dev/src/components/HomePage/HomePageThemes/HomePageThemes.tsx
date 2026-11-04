import { useEffect, useState } from 'react';
import { ArrowUpRightIcon, SwatchesIcon, TextAaIcon } from '@phosphor-icons/react';
import { Button, useComputedColorScheme } from '@mantine/core';
import { useIntersection } from '@mantine/hooks';
import { HomePageContainer } from '../shared/HomePageContainer/HomePageContainer';
import { HomePageDescription } from '../shared/HomePageDescription/HomePageDescription';
import { HomePageTitle } from '../shared/HomePageTitle/HomePageTitle';
import classes from './HomePageThemes.module.css';

const THEMES_URL = 'https://themes.mantine.dev';

interface ThemePreset {
  id: string;
  label: string;
  description: string;
}

const rows: ThemePreset[][] = [
  [
    { id: 'saltwater', label: 'Saltwater Pass', description: 'Island ferry pass' },
    { id: 'riverline', label: 'Riverline', description: 'Bike-share operations dashboard' },
    { id: 'night-shift', label: 'Night Shift', description: 'Podcast episode page' },
    { id: 'fernhill', label: 'Fernhill Physio', description: 'Clinic day view' },
    { id: 'clerk', label: 'Clerk', description: 'Legal review assistant' },
    { id: 'shelfwise', label: 'Shelfwise', description: 'Software for bookshops' },
    { id: 'inkwell', label: 'Inkwell', description: 'Order board for a print shop' },
    { id: 'low-tide', label: 'Low Tide', description: 'Long-read magazine article' },
    { id: 'tidewrack', label: 'Tidewrack', description: 'Festival timetable' },
    { id: 'second-home', label: 'Second Home', description: 'Marketplace inbox' },
    { id: 'halcyon', label: 'Halcyon', description: 'Sunrise lamp launch' },
    { id: 'quarry', label: 'Quarry', description: 'AI data analyst' },
  ],
  [
    { id: 'fieldwork', label: 'Fieldwork 2027', description: 'Design conference' },
    { id: 'hearth', label: 'Hearth', description: 'Helpdesk for smart thermostats' },
    { id: 'clay-and-wheel', label: 'Clay & Wheel', description: 'Online pottery lesson' },
    { id: 'understory', label: 'Understory', description: 'AI garden planner' },
    { id: 'piano-lessons', label: 'Anouk Verbeek', description: 'Piano lesson booking' },
    { id: 'larder', label: 'Larder', description: 'CMS for a food magazine' },
    { id: 'union-canal', label: 'Union Canal', description: 'Canal charity campaign' },
    { id: 'kestrel', label: 'Kestrel', description: 'Engineering blog index' },
    { id: 'slate', label: 'Slate', description: 'Film crew chat' },
    { id: 'benchbook', label: 'Benchbook', description: 'CRM for a joinery workshop' },
    { id: 'tern', label: 'Tern', description: 'Weather API documentation' },
  ],
];

const presetsCount = rows.flat().length;
const PRIORITY_CARDS = 3;
const PRELOAD_OPTIONS: IntersectionObserverInit = { rootMargin: '800px 0px' };

interface PresetCardProps {
  preset: ThemePreset;
  previewSrc: string | null;
  lowPriority: boolean;
  duplicate?: boolean;
}

function PresetCard({ preset, previewSrc, lowPriority, duplicate }: PresetCardProps) {
  return (
    <a
      className={classes.card}
      href={`${THEMES_URL}/?preset=${preset.id}`}
      tabIndex={duplicate ? -1 : undefined}
    >
      <span className={classes.preview}>
        {previewSrc && (
          <img
            src={previewSrc}
            alt=""
            width={1440}
            height={810}
            decoding="async"
            fetchPriority={lowPriority ? 'low' : undefined}
          />
        )}
      </span>
      <span className={classes.cardTitle}>{preset.label}</span>
      <span className={classes.cardDescription}>{preset.description}</span>
    </a>
  );
}

interface PresetsMarqueeProps {
  presets: ThemePreset[];
  scheme: 'light' | 'dark' | null;
  reverse?: boolean;
}

function PresetsMarquee({ presets, scheme, reverse }: PresetsMarqueeProps) {
  const cards = (duplicate?: boolean) =>
    presets.map((preset, index) => (
      <PresetCard
        key={preset.id}
        preset={preset}
        previewSrc={scheme && `/assets/theme-presets/${preset.id}-${scheme}.webp`}
        lowPriority={index >= PRIORITY_CARDS}
        duplicate={duplicate}
      />
    ));

  return (
    <div
      className={classes.marquee}
      data-reverse={reverse || undefined}
      style={{ '--marquee-count': presets.length } as React.CSSProperties}
    >
      <div className={classes.track}>
        <div className={classes.group}>{cards()}</div>
        <div className={classes.group} aria-hidden>
          {cards(true)}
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
      <HomePageContainer>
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
          <Button
            component="a"
            href={`${THEMES_URL}/colors-generator/`}
            variant="default"
            size="lg"
            radius="md"
            leftSection={<SwatchesIcon size={20} />}
          >
            Colors generator
          </Button>
          <Button
            component="a"
            href={`${THEMES_URL}/typography/`}
            variant="default"
            size="lg"
            radius="md"
            leftSection={<TextAaIcon size={20} />}
          >
            Typography editor
          </Button>
        </div>
      </HomePageContainer>

      <div className={classes.showcase} ref={ref}>
        {rows.map((presets, index) => (
          <PresetsMarquee
            key={index}
            presets={presets}
            scheme={previewsVisible ? colorScheme : null}
            reverse={index % 2 === 1}
          />
        ))}
      </div>
    </section>
  );
}
