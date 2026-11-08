import { IconArrowUpRight } from '@tabler/icons-react';
import { Button, Stack, Surface, Text, Title } from '@mantine/core';
import { SPONSOR_EMAIL, SPONSOR_TIERS, SPONSORS } from '../../data/content';
import { SectionHead } from '../SectionHead/SectionHead';
import classes from './Sponsors.module.css';

export function Sponsors() {
  return (
    <section className={classes.root} id="sponsors" aria-labelledby="sponsors-title">
      <div className={classes.head}>
        <SectionHead
          id="sponsors-title"
          kicker="Sponsors"
          title="Made possible by"
          description="Companies and communities that keep ticket prices down and the coffee flowing."
        />
        <Button
          component="a"
          href={`mailto:${SPONSOR_EMAIL}?subject=Sponsoring%20Northbound`}
          variant="default"
          rightSection={<IconArrowUpRight size={18} stroke={1.8} />}
        >
          Become a sponsor
        </Button>
      </div>

      <Stack gap="2xl" className={classes.tiers}>
        {SPONSOR_TIERS.map((tier) => {
          return (
            <div key={tier.value}>
              <div className={classes.tierHead}>
                <Title order={3}>{tier.label}</Title>
                <Text className={classes.tierDescription}>{tier.description}</Text>
              </div>
              <div className={classes.grid} data-tier={tier.value}>
                {SPONSORS.filter((sponsor) => sponsor.tier === tier.value).map((sponsor) => (
                  <Surface
                    key={sponsor.name}
                    component="a"
                    href={sponsor.url}
                    target="_blank"
                    rel="noreferrer"
                    withBorder
                    className={classes.tile}
                  >
                    <span className={classes.wordmark}>{sponsor.name}</span>
                    <span className={classes.tagline}>{sponsor.tagline}</span>
                  </Surface>
                ))}
              </div>
            </div>
          );
        })}
      </Stack>
    </section>
  );
}
