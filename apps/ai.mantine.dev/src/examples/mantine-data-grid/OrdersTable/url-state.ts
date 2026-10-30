import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { ORDER_STATUSES, OrderSortField, OrderStatus } from './orders-api';

export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];
export const DEFAULT_PAGE_SIZE = 25;
const SORT_FIELDS: OrderSortField[] = ['number', 'total', 'createdAt'];
const DEFAULT_SORT: OrdersView['sort'] = { field: 'createdAt', direction: 'desc' };
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export interface OrdersView {
  search: string;
  status: OrderStatus | null;
  createdFrom: string | null;
  createdTo: string | null;
  sort: { field: OrderSortField; direction: 'asc' | 'desc' };
  /** 1-based */
  page: number;
  pageSize: number;
}

function parseDate(value: string | null) {
  return value && DATE_PATTERN.test(value) ? value : null;
}

export function parseView(params: URLSearchParams): OrdersView {
  const status = params.get('status');
  const [sortField, sortDirection] = (params.get('sort') ?? '').split('.');
  const page = Number(params.get('page'));
  const pageSize = Number(params.get('size'));
  let createdFrom = parseDate(params.get('from'));
  let createdTo = parseDate(params.get('to'));
  if (!createdFrom || !createdTo) {
    createdFrom = null;
    createdTo = null;
  } else if (createdFrom > createdTo) {
    [createdFrom, createdTo] = [createdTo, createdFrom];
  }

  return {
    search: params.get('q')?.trim() ?? '',
    status: ORDER_STATUSES.includes(status as OrderStatus) ? (status as OrderStatus) : null,
    createdFrom,
    createdTo,
    sort:
      SORT_FIELDS.includes(sortField as OrderSortField) &&
      (sortDirection === 'asc' || sortDirection === 'desc')
        ? { field: sortField as OrderSortField, direction: sortDirection }
        : DEFAULT_SORT,
    page: Number.isInteger(page) && page > 0 ? page : 1,
    pageSize: PAGE_SIZE_OPTIONS.includes(pageSize) ? pageSize : DEFAULT_PAGE_SIZE,
  };
}

/** Default values are left out so a fresh view has a clean URL */
export function serializeView(view: OrdersView) {
  const params = new URLSearchParams();
  if (view.search) {
    params.set('q', view.search);
  }
  if (view.status) {
    params.set('status', view.status);
  }
  if (view.createdFrom && view.createdTo) {
    params.set('from', view.createdFrom);
    params.set('to', view.createdTo);
  }
  if (view.sort.field !== DEFAULT_SORT.field || view.sort.direction !== DEFAULT_SORT.direction) {
    params.set('sort', `${view.sort.field}.${view.sort.direction}`);
  }
  if (view.page > 1) {
    params.set('page', String(view.page));
  }
  if (view.pageSize !== DEFAULT_PAGE_SIZE) {
    params.set('size', String(view.pageSize));
  }
  return params;
}

export function hasActiveFilters(view: OrdersView) {
  return Boolean(view.search || view.status || view.createdFrom);
}

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('popstate', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('popstate', listener);
  };
}

function useSearchParams() {
  const search = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => ''
  );
  const params = useMemo(() => new URLSearchParams(search), [search]);

  const setParams = useCallback((next: URLSearchParams, options: { replace?: boolean } = {}) => {
    const query = next.toString();
    const url = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
    if (options.replace) {
      window.history.replaceState(window.history.state, '', url);
    } else {
      window.history.pushState(window.history.state, '', url);
    }
    listeners.forEach((listener) => listener());
  }, []);

  return [params, setParams] as const;
}

export function useOrdersView() {
  const [params, setParams] = useSearchParams();
  const view = parseView(params);

  /** Changes to filters, search, sort or page size go back to the first page */
  const updateView = (patch: Partial<OrdersView>, options: { replace?: boolean } = {}) => {
    const resetsPage = Object.keys(patch).some((key) => key !== 'page');
    const next = { ...view, ...patch, ...(resetsPage ? { page: 1 } : null) };
    setParams(serializeView(next), { replace: options.replace });
  };

  return { view, updateView };
}
