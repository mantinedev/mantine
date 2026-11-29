'use client';

import { useState } from 'react';
import { Button, Text, Title } from '@mantine/core';
import { useLocalStorage } from '@mantine/hooks';
import { Notifications } from '@mantine/notifications';
import { PresetFrame } from '@/components/PresetFrame';
import { PresetProvider } from '@/components/PresetProvider';
import { usePresetNotifications } from '@/components/use-preset-notifications';
import { audiences, footerColumns, type Speaker, sponsorTiers, trackColor } from './data';
import { Hero } from './Hero';
import { Logo } from './Logo';
import { Nav } from './Nav';
import { Newsletter } from './Newsletter';
import { Schedule } from './Schedule';
import { SpeakerModal } from './SpeakerModal';
import { Speakers } from './Speakers';
import { cssVariablesResolver, theme } from './theme';
import { Tickets } from './Tickets';
import { Venue } from './Venue';
import classes from './Fieldwork.module.css';

const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Anton&family=Rubik:wght@400;500;600;700&display=swap';

const DEFAULT_STARRED = ['thu-1', 'fri-3'];

function deserializeStarred(value: string | undefined): string[] {
  try {
    const ids: unknown = JSON.parse(value ?? 'null');
    return Array.isArray(ids) && ids.every((id) => typeof id === 'string') ? ids : DEFAULT_STARRED;
  } catch {
    return DEFAULT_STARRED;
  }
}

const preventDefault = (event: React.MouseEvent) => event.preventDefault();

function Audiences() {
  return (
    <div className={`${classes.who} ${classes.wrap}`} aria-label="Who it is for">
      {audiences.map((audience) => (
        <div key={audience.title}>
          <Title order={3} className={classes.whoTitle}>
            <i style={{ background: trackColor[audience.track] }} />
            {audience.title}
          </Title>
          <p>{audience.description}</p>
        </div>
      ))}
    </div>
  );
}

function Sponsors() {
  return (
    <section
      className={`${classes.wrap} ${classes.sponsorsSection}`}
      aria-labelledby="fw-sponsors-title"
    >
      <div className={classes.sectionHead}>
        <div>
          <Title order={2} id="fw-sponsors-title" className={classes.sectionTitle}>
            Supported by
          </Title>
        </div>
        <Button component="a" href="#" variant="default" size="sm" onClick={preventDefault}>
          Become a sponsor
        </Button>
      </div>
      <div className={classes.sponsors}>
        {sponsorTiers.map((tier) => (
          <div key={tier.name} className={classes.tierRow} data-size={tier.size}>
            <Title order={3} className={classes.tierRowTitle}>
              {tier.name}
            </Title>
            <div className={classes.logos}>
              {tier.sponsors.map((sponsor) => (
                <span key={sponsor.name} className={classes.sponsorLogo}>
                  {'mark' in sponsor && (
                    <i
                      data-mark={sponsor.mark}
                      style={{
                        background:
                          sponsor.mark === 'circle'
                            ? 'var(--mantine-color-flamingo-filled)'
                            : 'var(--mantine-color-lagoon-filled)',
                      }}
                    />
                  )}
                  {sponsor.name}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className={`${classes.footer} ${classes.wrap}`}>
      <div className={classes.footerBrand}>
        <Logo />
        <Text size="sm" mt="sm" className={classes.footerAbout}>
          Run by a small not-for-profit in Bristol. Any money left over pays for free tickets the
          following year.
        </Text>
      </div>
      {footerColumns.map((column) => (
        <div key={column.title}>
          <Title order={4} mb="sm">
            {column.title}
          </Title>
          <ul className={classes.footerLinks}>
            {column.links.map((link) => (
              <li key={link.label}>
                <a href={link.href} onClick={link.href === '#' ? preventDefault : undefined}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className={classes.legal}>
        <span>© 2026 Fieldwork Events CIC</span>
        <span>
          <a href="#" onClick={preventDefault}>
            Privacy
          </a>
          {'  '}
          <a href="#" onClick={preventDefault}>
            Terms
          </a>
        </span>
      </div>
    </footer>
  );
}

function Site() {
  const [starred, setStarred] = useLocalStorage<string[]>({
    key: 'fieldwork-starred-talks',
    defaultValue: DEFAULT_STARRED,
    deserialize: deserializeStarred,
  });
  const [speaker, setSpeaker] = useState<Speaker | null>(null);
  const [modalOpened, setModalOpened] = useState(false);
  const { store: snackbarStore, show: showToast } = usePresetNotifications();

  const toggleStar = (slotId: string) => {
    const isStarred = starred.includes(slotId);
    setStarred((current) =>
      isStarred ? current.filter((id) => id !== slotId) : [...current, slotId]
    );
    showToast(isStarred ? 'Removed from your schedule' : 'Added to your schedule');
  };

  const openSpeaker = (item: Speaker) => {
    setSpeaker(item);
    setModalOpened(true);
  };

  return (
    <div className={classes.root}>
      <Nav />
      <Hero />
      <Audiences />
      <Speakers onOpen={openSpeaker} />
      <Schedule starred={starred} onToggleStar={toggleStar} />
      <Tickets onCheckout={() => showToast('Checkout opens in a new step')} />
      <Venue />
      <Sponsors />
      <Newsletter />
      <Footer />

      <SpeakerModal
        speaker={speaker}
        opened={modalOpened}
        starred={!!speaker && starred.includes(speaker.slot)}
        onClose={() => setModalOpened(false)}
        onToggleStar={toggleStar}
      />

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

export function Fieldwork() {
  return (
    <>
      <link rel="stylesheet" href={FONTS_URL} precedence="default" />
      <PresetProvider theme={theme} cssVariablesResolver={cssVariablesResolver}>
        <PresetFrame>
          <Site />
        </PresetFrame>
      </PresetProvider>
    </>
  );
}
