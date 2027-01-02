import { useCallback, useEffect, useRef, useState } from 'react';
import { useLatestRef } from '../utils';

export interface UseDebouncedValueOptions {
  leading?: boolean;
}

export interface UseDebouncedValueHandlers {
  cancel: () => void;
  flush: () => void;
}

export type UseDebouncedValueReturnValue<T> = [T, () => void, UseDebouncedValueHandlers];

export function useDebouncedValue<T = any>(
  value: T,
  wait: number,
  options: UseDebouncedValueOptions = { leading: false }
): UseDebouncedValueReturnValue<T> {
  const [_value, setValue] = useState(() => value);
  const initialValueRef = useRef<{ value: T } | null>({ value });
  const timeoutRef = useRef<number | null>(null);
  const cooldownRef = useRef(false);

  const latestValueRef = useLatestRef(value);

  const clearTimer = useCallback(() => {
    window.clearTimeout(timeoutRef.current!);
    timeoutRef.current = null;
  }, []);

  const cancel = useCallback(() => {
    clearTimer();
    cooldownRef.current = false;
  }, []);

  const flush = useCallback(() => {
    if (timeoutRef.current) {
      cancel();
      cooldownRef.current = false;
      const latestValue = latestValueRef.current;
      setValue(() => latestValue);
    }
  }, []);

  useEffect(() => {
    if (initialValueRef.current && Object.is(initialValueRef.current.value, value)) {
      return;
    }

    initialValueRef.current = null;
    clearTimer();

    if (!cooldownRef.current && options.leading) {
      cooldownRef.current = true;
      setValue(() => value);
      timeoutRef.current = window.setTimeout(() => {
        cooldownRef.current = false;
      }, wait);
    } else {
      timeoutRef.current = window.setTimeout(() => {
        cooldownRef.current = false;
        setValue(() => value);
      }, wait);
    }
  }, [value, options.leading, wait, clearTimer]);

  useEffect(() => cancel, [cancel]);

  return [_value, cancel, { cancel, flush }];
}

export namespace useDebouncedValue {
  export type Handlers = UseDebouncedValueHandlers;
  export type Options = UseDebouncedValueOptions;
  export type ReturnValue<T> = UseDebouncedValueReturnValue<T>;
}
