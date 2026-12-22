import type { SyncReactNode } from '../types';

const NBSP_ENTITY_REGEX = /&(nbsp|#160|#x0*a0);/gi;

function removeHtmlTags(input: string): string {
  return input.replace(/<\/?[^>]+(>|$)/g, '');
}

export function isNotEmptyHTML(error?: SyncReactNode) {
  const _error = error || true;

  return (value: unknown): SyncReactNode => {
    if (typeof value === 'string') {
      return removeHtmlTags(value).replace(NBSP_ENTITY_REGEX, ' ').trim().length > 0
        ? null
        : _error;
    }

    return _error;
  };
}
