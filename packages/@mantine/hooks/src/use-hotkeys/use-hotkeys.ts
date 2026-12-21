import { useEffect, useEffectEvent } from 'react';
import { getHotkeyHandler, getMatchingHotkeys, HotkeyItemOptions } from './parse-hotkey';

export type { HotkeyItemOptions };
export { getHotkeyHandler };

export type HotkeyItem = [string, (event: KeyboardEvent) => void, HotkeyItemOptions?];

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
  const handleKeydown = useEffectEvent((event: KeyboardEvent) => {
    if (!shouldFireEvent(event, tagsToIgnore, triggerOnContentEditable)) {
      return;
    }

    getMatchingHotkeys(hotkeys, event).forEach(([, handler, options]) => {
      if (options?.preventDefault ?? true) {
        event.preventDefault();
      }

      handler(event);
    });
  });

  useEffect(() => {
    document.documentElement.addEventListener('keydown', handleKeydown);
    return () => document.documentElement.removeEventListener('keydown', handleKeydown);
  }, []);
}

export namespace useHotkeys {
  export type Hotkey = HotkeyItem;
}
