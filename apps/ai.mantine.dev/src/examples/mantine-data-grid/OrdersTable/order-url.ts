import { STATUSES, type OrderQuery, type OrderStatus, type SortKey } from './orders-api';

const SORT_KEYS: SortKey[] = ['number', 'total', 'created'];

export function readOrderQuery(search = window.location.search): OrderQuery {
  const params = new URLSearchParams(search);
  const page = Number(params.get('page'));
  const pageSize = Number(params.get('size'));
  const sort = params.get('sort');
  const status = params.get('status');
  const date = /^\d{4}-\d{2}-\d{2}$/;
  const from = params.get('from');
  const to = params.get('to');
  return {
    page: Number.isInteger(page) && page > 0 ? page - 1 : 0,
    pageSize: [10, 20, 25, 50, 100].includes(pageSize) ? pageSize : 20,
    sort: SORT_KEYS.includes(sort as SortKey) ? (sort as SortKey) : null,
    desc: params.get('dir') === 'desc',
    status: STATUSES.includes(status as OrderStatus) ? (status as OrderStatus) : null,
    from: from && date.test(from) ? from : null,
    to: to && date.test(to) ? to : null,
    search: params.get('q') ?? '',
  };
}

export function writeOrderQuery(query: OrderQuery, replace = false) {
  const params = new URLSearchParams();
  if (query.search) {
    params.set('q', query.search);
  }
  if (query.status) {
    params.set('status', query.status);
  }
  if (query.from) {
    params.set('from', query.from);
  }
  if (query.to) {
    params.set('to', query.to);
  }
  if (query.sort) {
    params.set('sort', query.sort);
    if (query.desc) {
      params.set('dir', 'desc');
    }
  }
  if (query.page) {
    params.set('page', String(query.page + 1));
  }
  if (query.pageSize !== 20) {
    params.set('size', String(query.pageSize));
  }
  const url = `${window.location.pathname}${params.size ? `?${params}` : ''}`;
  window.history[replace ? 'replaceState' : 'pushState']({}, '', url);
}
