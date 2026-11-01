'use client';

import { localStorageColorSchemeManager } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { PresetFrame } from '@/components/PresetFrame';
import { PresetProvider } from '@/components/PresetProvider';
import { usePresetNotifications } from '@/components/use-preset-notifications';
import { About } from './About';
import { Booking } from './Booking';
import { Faq } from './Faq';
import { FirstLesson } from './FirstLesson';
import { Footer } from './Footer';
import { Header } from './Header';
import { Hero } from './Hero';
import { Reviews } from './Reviews';
import { cssVariablesResolver, theme } from './theme';
import classes from './PianoLessons.module.css';

const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Golos+Text:wght@400;500;600;700&display=swap';

const colorSchemeManager = localStorageColorSchemeManager({ key: 'piano-lessons-color-scheme' });

function LessonsPage() {
  const { store: snackbarStore, show: showToast } = usePresetNotifications();

  return (
    <div className={classes.root}>
      <Header />
      <Hero />
      <Booking onToast={showToast} />
      <About />
      <FirstLesson />
      <Reviews />
      <Faq />
      <Footer />

      <Notifications
        store={snackbarStore}
        presentation="snackbar"
        limit={1}
        autoClose={2400}
        transitionDuration={160}
        classNames={{ root: classes.snackbarRoot }}
      />
    </div>
  );
}

export function PianoLessons() {
  return (
    <>
      <link rel="stylesheet" href={FONTS_URL} precedence="default" />
      <PresetProvider
        theme={theme}
        cssVariablesResolver={cssVariablesResolver}
        colorSchemeManager={colorSchemeManager}
      >
        <PresetFrame>
          <LessonsPage />
        </PresetFrame>
      </PresetProvider>
    </>
  );
}
