import { useCallback, useEffect, useInsertionEffect, useMemo, useRef, useState } from 'react';

export interface UseFetchOptions extends RequestInit {
  autoInvoke?: boolean;
}

export interface UseFetchReturnValue<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<any>;
  abort: () => void;
}

export function useFetch<T>(
  url: string,
  { autoInvoke = true, ...options }: UseFetchOptions = {}
): UseFetchReturnValue<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const controller = useRef<AbortController | null>(null);
  const optionsRef = useMemo(() => ({ current: options }), [url, JSON.stringify(options)]);

  useInsertionEffect(() => {
    optionsRef.current = options;
  });

  const refetch = useCallback(() => {
    if (controller.current) {
      controller.current.abort();
    }

    const requestController = new AbortController();
    controller.current = requestController;
    const requestOptions = optionsRef.current;
    const callerSignal = requestOptions.signal;
    const abortFromCaller = () => requestController.abort(callerSignal?.reason);

    if (callerSignal?.aborted) {
      abortFromCaller();
    } else {
      callerSignal?.addEventListener('abort', abortFromCaller, {
        signal: requestController.signal,
      });
    }

    setLoading(true);

    return fetch(url, { ...requestOptions, signal: requestController.signal })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Request failed with status ${res.status}`);
        }
        return res.json();
      })
      .then((res) => {
        if (controller.current === requestController) {
          setData(res);
          setError(null);
          setLoading(false);
        }
        return res as T;
      })
      .catch((err) => {
        if (controller.current === requestController) {
          setLoading(false);

          if (!requestController.signal.aborted) {
            setError(err);
          }
        }

        return err;
      })
      .finally(() => callerSignal?.removeEventListener('abort', abortFromCaller));
  }, [url, optionsRef]);

  const abort = useCallback(() => {
    if (controller.current) {
      controller.current?.abort('');
    }
  }, []);

  useEffect(() => {
    if (autoInvoke) {
      refetch();
    }

    return () => {
      if (controller.current) {
        controller.current.abort('');
      }
    };
  }, [refetch, autoInvoke]);

  return { data, loading, error, refetch, abort };
}

export namespace useFetch {
  export type Options = UseFetchOptions;
  export type ReturnValue<T> = UseFetchReturnValue<T>;
}
