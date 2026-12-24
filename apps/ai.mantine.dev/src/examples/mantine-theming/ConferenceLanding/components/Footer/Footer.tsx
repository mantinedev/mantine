import {
  IconBrandBluesky,
  IconBrandGithub,
  IconBrandLinkedin,
  IconBrandMastodon,
  IconBrandYoutube,
} from '@tabler/icons-react';
import { ActionIcon, Group, Title, Tooltip, UnstyledButton, useModal } from '@mantine/core';
import { CONTACTS, PREVIOUS_EDITIONS } from '../../data/content';
import { CONFERENCE } from '../../data/event';
import { NAV_LINKS } from '../../lib/nav';
import { CodeOfConduct } from '../CodeOfConduct/CodeOfConduct';
import { Logo } from '../Logo/Logo';
import classes from './Footer.module.css';

const SOCIALS = [
  { label: 'Bluesky', href: 'https://bsky.app/profile/northbound.example', icon: IconBrandBluesky },
  { label: 'Mastodon', href: 'https://mastodon.example/@northbound', icon: IconBrandMastodon },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/company/northbound-example',
    icon: IconBrandLinkedin,
  },
  { label: 'YouTube', href: 'https://www.youtube.com/@northbound-example', icon: IconBrandYoutube },
  { label: 'GitHub', href: 'https://github.com/northbound-example', icon: IconBrandGithub },
];

export function Footer() {
  const modal = useModal({ size: 'lg', fullScreenBelow: 'xs' });
  const openCodeOfConduct = () =>
    modal.open({ title: 'Code of conduct', children: <CodeOfConduct /> });

  return (
    <footer className={classes.root}>
      <div className={classes.inner}>
        <div className={classes.brand}>
          <Logo />
          <p className={classes.blurb}>
            A one-day conference for frontend engineers, run by a small team of volunteers in Oslo
            since {CONFERENCE.year - 3}. Non-profit: what is left after the day funds next year’s
            student tickets.
          </p>
          <Group gap={6} className={classes.socials}>
            {SOCIALS.map((social) => (
              <Tooltip key={social.label} label={social.label}>
                <ActionIcon
                  component="a"
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  size="lg"
                  className={classes.social}
                  aria-label={`Northbound on ${social.label}`}
                >
                  <social.icon size={18} stroke={1.8} />
                </ActionIcon>
              </Tooltip>
            ))}
          </Group>
        </div>

        <nav aria-labelledby="footer-conference">
          <Title order={4} id="footer-conference" className={classes.columnTitle}>
            Conference
          </Title>
          <ul className={classes.links}>
            {NAV_LINKS.map((link) => (
              <li key={link.id}>
                <a className={classes.link} href={`#${link.id}`}>
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <UnstyledButton
                className={classes.link}
                onClick={openCodeOfConduct}
                aria-haspopup="dialog"
              >
                Code of conduct
              </UnstyledButton>
            </li>
          </ul>
        </nav>

        <div>
          <Title order={4} className={classes.columnTitle}>
            Contact
          </Title>
          <ul className={classes.links}>
            {CONTACTS.map((contact) => (
              <li key={contact.email}>
                <span className={classes.edition}>{contact.label}</span>
                <a className={classes.link} href={`mailto:${contact.email}`}>
                  {contact.email}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <Title order={4} className={classes.columnTitle}>
            Previous editions
          </Title>
          <ul className={classes.links}>
            {PREVIOUS_EDITIONS.map((edition) => (
              <li key={edition.year}>
                <a className={classes.link} href={`https://${edition.year}.northbound.example`}>
                  Northbound {edition.year}
                </a>
                <span className={classes.edition}>{edition.note}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={classes.bottom}>
          <span>
            © {CONFERENCE.year} Northbound. Northbound is a fictional conference, and its speakers
            and sponsors are made up.
          </span>
          <span>Photos from Unsplash.</span>
        </div>
      </div>
    </footer>
  );
}
