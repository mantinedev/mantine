import Link from 'next/link';
import { useRouter } from 'next/router';
import { ArrowSquareOutIcon, CaretDownIcon } from '@phosphor-icons/react';
import { Burger, Container, Group, Menu, Text, UnstyledButton } from '@mantine/core';
import { HeaderControls, SearchMobileControl, SupportControl } from '@mantinex/mantine-header';
import { MantineLogo } from '@mantinex/mantine-logo';
import { majorVersions, meta } from '@mantinex/mantine-meta';
import { searchHandlers } from '@/components/Search';
import { ThemeControl } from '@/components/ThemeControl';
import { MDX_DATA, MdxNavCategory } from '@/mdx';
import packageJson from '../../../../../../package.json';
import { getActiveCategory } from '../get-active-category';
import { useShellContext } from '../Shell.context';
import classes from './DocsHeader.module.css';

const mainLinksData = [
  { link: 'https://themes.mantine.dev', label: 'Theme editor' },
  { link: 'https://ui.mantine.dev', label: 'Mantine UI' },
  { link: 'https://help.mantine.dev', label: 'FAQ' },
];

interface NavigationLinkData {
  link: string;
  label: string;
  category: MdxNavCategory;
}

const navigationLinksData: NavigationLinkData[] = [
  { link: MDX_DATA.GettingStarted.slug, label: 'Get started', category: 'gettingStarted' },
  { link: MDX_DATA.MantineProvider.slug, label: 'Theming & Styles', category: 'theming' },
  { link: MDX_DATA.HooksPackage.slug, label: 'Hooks', category: 'hooks' },
  { link: MDX_DATA.FormPackage.slug, label: 'Form', category: 'form' },
  { link: MDX_DATA.CorePackage.slug, label: 'Core', category: 'core' },
  { link: MDX_DATA.GettingStartedDates.slug, label: 'Dates', category: 'dates' },
  { link: MDX_DATA.DataGrid.slug, label: 'Data Grid', category: 'dataGrid' },
  { link: MDX_DATA.GettingStartedCharts.slug, label: 'Charts', category: 'charts' },
  { link: MDX_DATA.GettingStartedSchedule.slug, label: 'Schedule', category: 'schedule' },
  { link: MDX_DATA.ExtensionsPackage.slug, label: 'Extensions', category: 'extensions' },
];

interface DocsHeaderProps {
  headerControlsProps?: Partial<React.ComponentProps<typeof HeaderControls>>;
  withNav?: boolean;
  fluid?: boolean;
}

export function DocsHeader({ headerControlsProps, withNav, fluid }: DocsHeaderProps) {
  const router = useRouter();
  const activeCategory = getActiveCategory(router.pathname);
  const ctx = useShellContext();

  const mainLinks = mainLinksData.map((link) => (
    <Link key={link.label} href={link.link} prefetch={false} className={classes.mainLink}>
      {link.label}
    </Link>
  ));

  const navigationLinks = navigationLinksData.map((link) => (
    <Link
      key={link.label}
      href={link.link}
      prefetch={false}
      className={classes.navigationLink}
      data-active={activeCategory === link.category || undefined}
    >
      {link.label}
    </Link>
  ));

  const versionItems = majorVersions.map((item) => (
    <Menu.Item
      key={item.name}
      component="a"
      c="bright"
      href={item.link}
      target="_blank"
      rightSection={<ArrowSquareOutIcon size={16} className={classes.versionExternalIcon} />}
    >
      <b>{item.v}.x</b>{' '}
      <Text span c="dimmed" fz="xs">
        (v{item.name})
      </Text>
    </Menu.Item>
  ));

  return (
    <header className={classes.header} data-without-nav={!withNav || undefined}>
      <Container size={1440} fluid={fluid}>
        <div className={classes.headerMain}>
          <div className={classes.headerMainWrapper}>
            <Burger
              opened={ctx.navbarOpened}
              size={20}
              lineSize={2}
              className={classes.burger}
              onClick={ctx.toggleNavbar}
              aria-label={ctx.navbarOpened ? 'Close navigation' : 'Open navigation'}
            />

            <div className={classes.headerMainSection}>
              <Link
                href="/"
                prefetch={false}
                className={classes.logoLink}
                aria-label="Mantine home page"
              >
                <MantineLogo size={32} />
              </Link>
              <div className={classes.mainLinks}>{mainLinks}</div>
            </div>
          </div>

          <div className={classes.desktopHeaderControls}>
            <Menu
              width={180}
              withinPortal={false}
              radius="md"
              position="bottom-start"
              transitionProps={{ transition: 'pop', duration: 100 }}
            >
              <Menu.Target>
                <UnstyledButton className={classes.versionControl}>
                  <span>v{packageJson.version}</span>
                  <CaretDownIcon size={16} className={classes.versionChevron} />
                </UnstyledButton>
              </Menu.Target>

              <Menu.Dropdown>{versionItems}</Menu.Dropdown>
            </Menu>

            <HeaderControls
              className={classes.controls}
              onSearch={searchHandlers.open}
              githubLink="https://github.com/mantinedev/mantine"
              discordLink={meta.discordLink}
              withDirectionToggle={false}
              withColorScheme={false}
              {...headerControlsProps}
            >
              <ThemeControl />
            </HeaderControls>
          </div>

          <Group gap={5} className={classes.mobileHeaderControls}>
            <SearchMobileControl onSearch={searchHandlers.open} />
            <ThemeControl />
            <SupportControl />
          </Group>
        </div>

        {withNav && <nav className={classes.headerNavigation}>{navigationLinks}</nav>}
      </Container>
    </header>
  );
}
