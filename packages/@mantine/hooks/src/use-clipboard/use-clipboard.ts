import { useEffect, useRef, useState } from 'react';
import { useIsomorphicEffect } from '../use-isomorphic-effect/use-isomorphic-effect';

export interface UseClipboardInput {
  /** Time in ms after which the copied state will reset, `2000` by default */
  timeout?: number;
}

/** Value types accepted by the `copy` function returned from `useClipboard` */
export type UseClipboardCopyValue =
  | string
  | number
  | boolean
  | Blob
  | ClipboardItem
  | ClipboardItem[];

export interface UseClipboardReturnValue {
  /**
   * Copies value to the clipboard. Strings and other primitives are copied with
   * `navigator.clipboard.writeText`, `Blob`, `ClipboardItem` and `ClipboardItem[]`
   * values (for example images) are copied with `navigator.clipboard.write`.
   */
  copy: (value: UseClipboardCopyValue) => void;

  /** Function to reset copied state and error */
  reset: () => void;

  /** Error if copying failed */
  error: Error | null;

  /** Boolean indicating if the value was copied successfully */
  copied: boolean;

  /** `true` if the `navigator.clipboard.write` API (blobs and images) is available */
  supported: boolean;
}

function isClipboardItem(value: unknown): value is ClipboardItem {
  return typeof ClipboardItem !== 'undefined' && value instanceof ClipboardItem;
}

function createClipboardItems(value: Blob | ClipboardItem | ClipboardItem[]): ClipboardItem[] {
  if (Array.isArray(value)) {
    return value;
  }

  if (isClipboardItem(value)) {
    return [value];
  }

  return [new ClipboardItem({ [value.type]: value })];
}

export function useClipboard(options: UseClipboardInput = {}): UseClipboardReturnValue {
  const timeout = options.timeout ?? 2000;
  const [error, setError] = useState<Error | null>(null);
  const [copied, setCopied] = useState(false);
  const [supported, setSupported] = useState(false);
  const timeoutRef = useRef<number | null>(null);
  const copyId = useRef(0);

  useIsomorphicEffect(() => {
    setSupported(
      typeof navigator !== 'undefined' &&
        !!navigator.clipboard &&
        typeof navigator.clipboard.write === 'function' &&
        typeof window !== 'undefined' &&
        'ClipboardItem' in window
    );
  }, []);

  useEffect(
    () => () => {
      copyId.current += 1;
      window.clearTimeout(timeoutRef.current!);
    },
    []
  );

  const copy = (value: UseClipboardCopyValue) => {
    const id = ++copyId.current;

    try {
      if (typeof navigator === 'undefined' || !navigator.clipboard) {
        throw new Error('useClipboard: navigator.clipboard is not supported');
      }

      let write: Promise<void>;
      if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
        write = navigator.clipboard.writeText(String(value));
      } else if (
        typeof navigator.clipboard.write === 'function' &&
        typeof ClipboardItem !== 'undefined'
      ) {
        write = navigator.clipboard.write(createClipboardItems(value));
      } else {
        throw new Error('useClipboard: navigator.clipboard.write is not supported');
      }

      write.then(
        () => {
          if (id !== copyId.current) {
            return;
          }
          window.clearTimeout(timeoutRef.current!);
          timeoutRef.current = window.setTimeout(() => setCopied(false), timeout);
          setError(null);
          setCopied(true);
        },
        (err) => {
          if (id !== copyId.current) {
            return;
          }
          setError(err);
          setCopied(false);
        }
      );
    } catch (err) {
      setError(err instanceof Error ? err : new Error('useClipboard: failed to copy value'));
      setCopied(false);
    }
  };

  const reset = () => {
    copyId.current += 1;
    setCopied(false);
    setError(null);
    window.clearTimeout(timeoutRef.current!);
  };

  return { copy, reset, error, copied, supported };
}

export namespace useClipboard {
  export type Input = UseClipboardInput;
  export type ReturnValue = UseClipboardReturnValue;
  export type CopyValue = UseClipboardCopyValue;
}
