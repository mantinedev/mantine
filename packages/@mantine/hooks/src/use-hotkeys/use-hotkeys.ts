import { useEffect, useEffectEvent } from 'react';
import {
  fireHotkeys,
  getHotkeyHandler,
  getMatchPrecision,
  HotkeyItemOptions,
} from './parse-hotkey';

export type { HotkeyItemOptions };
export { getHotkeyHandler };

export type HotkeyItem = [string, (event: KeyboardEvent) => void, HotkeyItemOptions?];

const registry = new Set<(event: KeyboardEvent) => HotkeyItem[]>();
const eventPrecision = new WeakMap<KeyboardEvent, number>();

function shouldFireEvent(
  event: KeyboardEvent,
  tagsToIgnore: string[],
  triggerOnContentEditable = false
) {
  const target = event.composedPath()[0];

  if (target instanceof HTMLElement) {
    if (triggerOnContentEditable) {
      return !tagsToIgnore.includes(target.tagName);
    }

    return !target.isContentEditable && !tagsToIgnore.includes(target.tagName);
  }

  return true;
}

export function useHotkeys(
  hotkeys: HotkeyItem[],
  tagsToIgnore: string[] = ['INPUT', 'TEXTAREA', 'SELECT'],
  triggerOnContentEditable = false
) {
  const getActiveHotkeys = useEffectEvent((event: KeyboardEvent) =>
    shouldFireEvent(event, tagsToIgnore, triggerOnContentEditable) ? hotkeys : []
  );

  const handleKeydown = useEffectEvent((event: KeyboardEvent) => {
    if (!eventPrecision.has(event)) {
      const activeHotkeys = [...registry].flatMap((getHotkeys) => getHotkeys(event));
      eventPrecision.set(event, getMatchPrecision(activeHotkeys, event));
    }

    fireHotkeys(getActiveHotkeys(event), event, eventPrecision.get(event));
  });

  useEffect(() => {
    registry.add(getActiveHotkeys);
    document.documentElement.addEventListener('keydown', handleKeydown);
    return () => {
      registry.delete(getActiveHotkeys);
      document.documentElement.removeEventListener('keydown', handleKeydown);
    };
  }, []);
}

export namespace useHotkeys {
  export type Hotkey = HotkeyItem;
}
