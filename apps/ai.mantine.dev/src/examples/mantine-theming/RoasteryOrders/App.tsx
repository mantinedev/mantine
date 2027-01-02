import { useState } from 'react';
import { AppLayout, type PageId } from './components/AppLayout/AppLayout';
import { OrdersPage } from './pages/OrdersPage/OrdersPage';
import { PlaceholderPage } from './pages/PlaceholderPage';
import { OrderUiProvider } from './state/OrderUiContext';
import { RoasteryProvider } from './state/RoasteryContext';

export function App() {
  const [page, setPage] = useState<PageId>('orders');

  return (
    <RoasteryProvider>
      <OrderUiProvider>
        <AppLayout page={page} onPageChange={setPage}>
          {page === 'orders' ? (
            <OrdersPage />
          ) : (
            <PlaceholderPage page={page} onBack={() => setPage('orders')} />
          )}
        </AppLayout>
      </OrderUiProvider>
    </RoasteryProvider>
  );
}
