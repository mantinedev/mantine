import { useEffect, useRef } from 'react';
import { DateStringValue } from '../../types';
import { watchFocusRequest } from './watch-focus-request';

interface PageRequest<T> {
  origin: HTMLElement;
  root: Document | ShadowRoot;
  source: DateStringValue;
  destination: DateStringValue;
  gridKey: string;
  target: T;
  cancel: () => void;
}

interface UsePendingPageFocusInput<T> {
  period: DateStringValue;
  gridKey: string;
  onAccept: (target: T, owner: HTMLElement) => void;
}

export function usePendingPageFocus<T>({ period, gridKey, onAccept }: UsePendingPageFocusInput<T>) {
  const pending = useRef<PageRequest<T> | null>(null);

  useEffect(() => () => pending.current?.cancel(), []);

  useEffect(() => {
    const request = pending.current;
    if (!request) {
      return;
    }

    const { origin, root, source, destination, target, cancel } = request;
    const doc = origin.ownerDocument;
    const active = root.activeElement ?? doc.activeElement;

    if (
      gridKey === request.gridKey &&
      period === source &&
      active === origin &&
      !origin.matches(':disabled')
    ) {
      return;
    }

    cancel();
    if (gridKey !== request.gridKey || period !== destination) {
      return;
    }

    if (active === origin) {
      onAccept(target, origin);
    } else if (active === doc.body && (!origin.isConnected || origin.matches(':disabled'))) {
      onAccept(target, doc.body);
    }
  });

  const requestFocus = (
    origin: HTMLElement | undefined,
    nextPeriod: DateStringValue,
    target: T
  ) => {
    pending.current?.cancel();
    if (!origin?.isConnected || period === nextPeriod) {
      return;
    }

    const root = origin.getRootNode() as Document | ShadowRoot;
    if (root.activeElement !== origin) {
      return;
    }

    const cancel = watchFocusRequest(origin, () => {
      pending.current = null;
    });

    pending.current = {
      origin,
      root,
      source: period,
      destination: nextPeriod,
      gridKey,
      target,
      cancel,
    };
  };

  const cancelOnBlur = (target: EventTarget) => {
    const request = pending.current;
    if (request?.origin === target && !request.origin.matches(':disabled')) {
      request.cancel();
    }
  };

  return { requestFocus, cancelOnBlur };
}
