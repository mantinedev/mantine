import { IconCalendarEvent, IconMapPin } from '@tabler/icons-react';
import { Button, Image, Text, Title } from '@mantine/core';
import { CONFERENCE, DATE_LABEL } from '../../data/event';
import { TOPICS } from '../../data/speakers';
import { Countdown } from '../Countdown/Countdown';
import classes from './Hero.module.css';

const HERO_PHOTO =
  'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=2000&auto=format&fit=crop&q=70';

function Wave() {
  return (
    <svg viewBox="0 0 26 10" aria-hidden="true" className={classes.wave}>
      <path
        d="M1 5c3-4 5-4 8 0s5 4 8 0 5-4 8 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Hero() {
  return (
    <>
      <section className={classes.hero} id="top" aria-labelledby="hero-title">
        <Image className={classes.image} src={HERO_PHOTO} alt="" />
        <div className={classes.inner}>
          <div className={classes.copy}>
            <div className={classes.facts}>
              <span className={classes.fact}>
                <IconCalendarEvent size={18} stroke={1.8} aria-hidden />
                {DATE_LABEL}
              </span>
              <span className={classes.fact}>
                <IconMapPin size={18} stroke={1.8} aria-hidden />
                {CONFERENCE.venue}, {CONFERENCE.city}
              </span>
            </div>
            <Title order={1} id="hero-title" className={classes.title}>
              Frontend, <em>further north</em>
            </Title>
            <Text className={classes.lead}>
              Northbound is one day of talks for people who build the web: CSS, performance,
              accessibility, React, tooling and design systems. Twelve speakers, two rooms by the
              Oslofjord and an after-party on the water.
            </Text>
            <div className={classes.ctas}>
              <Button component="a" href="#tickets" color="aqua">
                Get tickets
              </Button>
              <Button component="a" href="#schedule" variant="default" className={classes.ghost}>
                See the schedule
              </Button>
            </div>
          </div>
          <Countdown />
        </div>
      </section>

      <div className={classes.strip}>
        <div className={classes.stripInner} aria-label="Topics">
          {TOPICS.map((topic, index) => (
            <span key={topic.value} className={classes.topic}>
              {index > 0 && <Wave />}
              {topic.label}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
