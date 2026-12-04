import { createContext, use, useMemo, useState } from 'react';

interface RouterContextValue {
  pathname: string;
  push: (href: string) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

export function RouterProvider({
  initialPath,
  children,
}: {
  initialPath: string;
  children: React.ReactNode;
}) {
  const [pathname, setPathname] = useState(initialPath);
  const value = useMemo(() => ({ pathname, push: setPathname }), [pathname]);
  return <RouterContext value={value}>{children}</RouterContext>;
}

function useRouterContext() {
  const context = use(RouterContext);
  if (!context) {
    throw new Error('Router hooks must be used inside RouterProvider');
  }
  return context;
}

export function usePathname() {
  return useRouterContext().pathname;
}

export function useRouter() {
  const { push } = useRouterContext();
  return useMemo(() => ({ push }), [push]);
}

export function Link({ ref, ...others }: React.ComponentProps<'a'>) {
  return <a ref={ref} {...others} />;
}
