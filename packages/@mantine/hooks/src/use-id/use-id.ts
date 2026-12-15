import { useId as useReactId, useRef, useState } from 'react';
import { useIsomorphicEffect } from '../use-isomorphic-effect/use-isomorphic-effect';
import { randomId } from '../utils';

export function useId(staticId?: string) {
  const hasStaticId = typeof staticId === 'string';
  const initializeRandomId = hasStaticId && typeof window !== 'undefined';
  const reactId = useReactId();
  const [uuid, setUuid] = useState(() =>
    initializeRandomId ? randomId() : `mantine-${reactId.replace(/:/g, '')}`
  );
  const hasRandomIdRef = useRef(initializeRandomId);

  useIsomorphicEffect(() => {
    if (hasRandomIdRef.current) {
      return;
    }
    hasRandomIdRef.current = true;
    setUuid(randomId());
  }, []);

  return hasStaticId ? staticId : uuid;
}
