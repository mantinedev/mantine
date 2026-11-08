import { IconCheck, IconMoon, IconSun } from '@tabler/icons-react';
import {
  ActionIcon,
  Burger,
  Button,
  Group,
  Kbd,
  Menu,
  Tooltip,
  useMantineColorScheme,
} from '@mantine/core';
import { useDisclosure, useHotkeys, useOs } from '@mantine/hooks';
import { NAV_LINKS } from '../../lib/nav';
import { useActiveSection } from '../../lib/use-active-section';
import { Logo } from '../Logo/Logo';
import classes from './Header.module.css';

const SECTION_IDS = NAV_LINKS.map((link) => link.id);

export function Header() {
  const { toggleColorScheme } = useMantineColorScheme();
  const [menuOpened, menu] = useDisclosure(false);
  const active = useActiveSection(SECTION_IDS, 120);
  const os = useOs();

  useHotkeys([['mod+J', toggleColorScheme]]);

  return (
    <header className={classes.root}>
      <div className={classes.inner}>
        <Logo compact />
        <Group
          component="nav"
          aria-label="Sections"
          className={classes.nav}
          wrap="nowrap"
          visibleFrom="md"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className={classes.link}
              aria-current={active === link.id ? 'location' : undefined}
            >
              {link.label}
            </a>
          ))}
        </Group>
        <span className={classes.spacer} />
        <Tooltip
          label={
            <>
              Switch color scheme{' '}
              <Kbd size="xs">{os === 'macos' || os === 'ios' ? '⌘' : 'Ctrl'}</Kbd>{' '}
              <Kbd size="xs">J</Kbd>
            </>
          }
          floatingStrategy="fixed"
        >
          <ActionIcon
            className={classes.ghost}
            onClick={toggleColorScheme}
            aria-label="Switch color scheme"
          >
            <IconMoon className={classes.moon} size={20} stroke={1.8} />
            <IconSun className={classes.sun} size={20} stroke={1.8} />
          </ActionIcon>
        </Tooltip>
        <Button component="a" href="#tickets" color="aqua" size="sm" className={classes.cta}>
          Get tickets
        </Button>
        <Menu
          opened={menuOpened}
          onChange={(opened) => (opened ? menu.open() : menu.close())}
          position="bottom-end"
          floatingStrategy="fixed"
          width={240}
        >
          <Menu.Target>
            <Burger
              opened={menuOpened}
              color="#fff"
              size="sm"
              hiddenFrom="md"
              aria-label={menuOpened ? 'Close navigation' : 'Open navigation'}
            />
          </Menu.Target>
          <Menu.Dropdown hiddenFrom="md">
            {NAV_LINKS.map((link) => (
              <Menu.Item
                key={link.id}
                component="a"
                href={`#${link.id}`}
                className={classes.menuItem}
                data-active={active === link.id || undefined}
                aria-current={active === link.id ? 'location' : undefined}
                rightSection={active === link.id ? <IconCheck size={18} stroke={2} /> : null}
              >
                {link.label}
              </Menu.Item>
            ))}
          </Menu.Dropdown>
        </Menu>
      </div>
    </header>
  );
}
