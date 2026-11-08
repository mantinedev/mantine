import { IconCheck, IconMenu2, IconSearch } from '@tabler/icons-react';
import { ActionIcon, Button, Input, Kbd, Menu, Progress } from '@mantine/core';
import { useOs } from '@mantine/hooks';
import { spotlight } from '@mantine/spotlight';
import { article } from '../../data/article';
import { issue, sections } from '../../data/issue';
import { Logo } from '../Logo/Logo';
import { ReadingSettingsMenu } from '../ReadingSettings/ReadingSettings';
import classes from './Masthead.module.css';

interface MastheadProps {
  compact: boolean;
  progress: number;
}

const ICON_PROPS = { size: 18, stroke: 1.75 };

const preventNavigation = (event: React.MouseEvent) => event.preventDefault();

export function Masthead({ compact, progress }: MastheadProps) {
  const os = useOs();
  const mod = os === 'macos' || os === 'ios' ? '⌘' : 'Ctrl';
  const issueLine = `Issue ${issue.number} · ${issue.season}`;

  return (
    <>
      <header className={classes.root} data-compact={compact || undefined} data-print="hide">
        {/* Full masthead, shown above the article */}
        <div className={classes.full} inert={compact}>
          <div className={classes.top}>
            <Menu position="bottom-start" floatingStrategy="fixed" width={220}>
              <Menu.Target>
                <ActionIcon hiddenFrom="md" aria-label="Menu">
                  <IconMenu2 {...ICON_PROPS} />
                </ActionIcon>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item
                  hiddenFrom="xs"
                  leftSection={<IconSearch size={16} stroke={1.75} />}
                  onClick={() => spotlight.open()}
                >
                  Search Margins
                </Menu.Item>
                <Menu.Divider hiddenFrom="xs" />
                <Menu.Label>Sections</Menu.Label>
                {sections.map((section) => (
                  <Menu.Item
                    key={section}
                    component="a"
                    href="#"
                    onClick={preventNavigation}
                    aria-current={section === article.section ? 'page' : undefined}
                    rightSection={
                      section === article.section ? <IconCheck size={16} stroke={1.75} /> : null
                    }
                  >
                    {section}
                  </Menu.Item>
                ))}
              </Menu.Dropdown>
            </Menu>

            <a className={classes.brand} href="#" onClick={preventNavigation}>
              <Logo />
              <span className={classes.issue}>
                {issueLine}
                <span className={classes.issueTheme}> · {issue.theme}</span>
              </span>
            </a>

            <div className={classes.actions}>
              <Input
                component="button"
                type="button"
                pointer
                visibleFrom="md"
                className={classes.search}
                onClick={() => spotlight.open()}
                leftSection={<IconSearch size={16} stroke={1.75} />}
                rightSection={<Kbd size="xs">{mod} K</Kbd>}
                rightSectionWidth={56}
                aria-label="Search Margins"
              >
                Search Margins
              </Input>
              <ActionIcon
                visibleFrom="xs"
                hiddenFrom="md"
                aria-label="Search"
                onClick={() => spotlight.open()}
              >
                <IconSearch {...ICON_PROPS} />
              </ActionIcon>
              <ReadingSettingsMenu />
              <Button component="a" href="#newsletter" className={classes.subscribe}>
                Subscribe
              </Button>
            </div>
          </div>

          <nav className={classes.sections} aria-label="Sections">
            {sections.map((section) => (
              <a
                key={section}
                href="#"
                onClick={preventNavigation}
                className={classes.section}
                aria-current={section === article.section ? 'page' : undefined}
              >
                {section}
              </a>
            ))}
          </nav>
        </div>

        {/* Thin bar, shown once the reader has scrolled into the article */}
        <div className={classes.bar} inert={!compact}>
          <a className={classes.barLogo} href="#top" aria-label="Margins, back to the top">
            <Logo size="sm" />
          </a>
          <span className={classes.barDivider} aria-hidden />
          <p className={classes.barTitle}>
            <span className={classes.barSection}>{article.section}</span>
            {article.title}
          </p>
          <div className={classes.actions}>
            <ReadingSettingsMenu />
            <Button component="a" href="#newsletter" variant="default" visibleFrom="sm">
              Subscribe
            </Button>
          </div>
        </div>

        <Progress
          className={classes.progress}
          value={progress * 100}
          size={3}
          radius={0}
          transitionDuration={0}
          aria-label="Reading progress"
          aria-hidden={!compact}
        />
      </header>
      <div className={classes.spacer} id="top" aria-hidden />
    </>
  );
}
