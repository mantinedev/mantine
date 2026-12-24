import type { SyncReactNode } from '../types';

function getHtmlText(input: string): string {
  return input
    .replace(/&(?:nbsp|NonBreakingSpace|#0*160|#[xX]0*[aA]0);/g, ' ')
    .replace(/<\/?[^>]+(>|$)/g, '');
}

export function isNotEmptyHTML(error?: SyncReactNode) {
  const _error = error || true;

  return (value: unknown): SyncReactNode => {
    if (typeof value === 'string') {
      return getHtmlText(value).trim().length > 0 ? null : _error;
    }

    return _error;
  };
}
