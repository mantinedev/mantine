import { AppFrame } from './components/AppFrame/AppFrame';
import { AppStateProvider } from './components/AppState/AppStateProvider';
import { NavigationGuardProvider } from './components/NavigationGuard/NavigationGuardProvider';
import { AnalyticsPage } from './components/pages/AnalyticsPage';
import { BillingPage } from './components/pages/BillingPage';
import { DashboardPage } from './components/pages/DashboardPage';
import { EpisodesPage } from './components/pages/EpisodesPage';
import { ShowSettingsPage } from './components/ShowSettings/ShowSettingsPage';
import { usePathname } from './lib/router';

const PAGES: Record<string, React.FC> = {
  '/dashboard': DashboardPage,
  '/episodes': EpisodesPage,
  '/analytics': AnalyticsPage,
  '/settings': ShowSettingsPage,
  '/billing': BillingPage,
};

function CurrentPage() {
  const pathname = usePathname();
  const Page = PAGES[pathname] ?? ShowSettingsPage;
  return <Page />;
}

export function App({ now }: { now: number }) {
  return (
    <AppStateProvider now={now}>
      <NavigationGuardProvider>
        <AppFrame>
          <CurrentPage />
        </AppFrame>
      </NavigationGuardProvider>
    </AppStateProvider>
  );
}
