import {
  IconBrandBluesky,
  IconBrandFacebook,
  IconBrandLinkedin,
  IconCheck,
  IconLink,
  IconMail,
} from '@tabler/icons-react';
import { ActionIcon, Button, CopyButton, Group, Tooltip } from '@mantine/core';
import { article } from '../../data/article';
import classes from './AfterArticle.module.css';

const ICON_PROPS = { size: 18, stroke: 1.75 };

function shareTargets(url: string, title: string) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  return [
    {
      label: 'Share on Bluesky',
      icon: IconBrandBluesky,
      href: `https://bsky.app/intent/compose?text=${t}%20${u}`,
    },
    {
      label: 'Share on Facebook',
      icon: IconBrandFacebook,
      href: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    },
    {
      label: 'Share on LinkedIn',
      icon: IconBrandLinkedin,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
    },
    {
      label: 'Share by email',
      icon: IconMail,
      href: `mailto:?subject=${t}&body=${u}`,
    },
  ];
}

export function ShareBar() {
  const url = window.location.href.split('#')[0];
  const title = `${article.title} · Margins`;

  return (
    <section className={classes.share} aria-labelledby="share-title">
      <p className={classes.label} id="share-title">
        Share this article
      </p>
      <Group gap="xs">
        <Tooltip.Group openDelay={300} closeDelay={100}>
          <Group gap={6}>
            {shareTargets(url, title).map(({ label, icon: Icon, href }) => (
              <Tooltip key={label} label={label}>
                <ActionIcon
                  component="a"
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                >
                  <Icon {...ICON_PROPS} />
                </ActionIcon>
              </Tooltip>
            ))}
          </Group>
        </Tooltip.Group>
        <CopyButton value={url} timeout={2000}>
          {({ copied, copy }) => (
            <Button
              variant="default"
              onClick={copy}
              leftSection={copied ? <IconCheck {...ICON_PROPS} /> : <IconLink {...ICON_PROPS} />}
              aria-live="polite"
              className={classes.copy}
            >
              {copied ? 'Link copied' : 'Copy link'}
            </Button>
          )}
        </CopyButton>
      </Group>
    </section>
  );
}
