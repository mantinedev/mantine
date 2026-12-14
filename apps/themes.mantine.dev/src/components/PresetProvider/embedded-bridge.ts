import type { MantineColorScheme, MantineColorSchemeManager } from '@mantine/core';
import {
  type EditorMessage,
  isEditorMessage,
  type PreviewColorScheme,
  type PreviewMessage,
} from '@/preview';

type Listener = () => void;

let state: EditorMessage | null = null;
let listening = false;
const listeners = new Set<Listener>();

export function isEmbedded() {
  return typeof window !== 'undefined' && window.self !== window.top;
}

export function postToEditor(message: PreviewMessage) {
  if (isEmbedded()) {
    window.parent.postMessage(message, window.location.origin);
  }
}

function handleMessage(event: MessageEvent) {
  if (
    event.source !== window.parent ||
    event.origin !== window.location.origin ||
    !isEditorMessage(event.data)
  ) {
    return;
  }

  if (state && JSON.stringify(state) === JSON.stringify(event.data)) {
    return;
  }

  state = event.data;
  listeners.forEach((listener) => listener());
}

export function subscribeToEditor(listener: Listener) {
  if (!listening && isEmbedded()) {
    window.addEventListener('message', handleMessage);
    listening = true;
  }

  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getEditorState() {
  return state;
}

function getInitialColorScheme(): PreviewColorScheme | null {
  try {
    const value = window.parent.document.documentElement.getAttribute('data-mantine-color-scheme');
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

export function embeddedColorSchemeManager(): MantineColorSchemeManager {
  let unsubscribe: (() => void) | null = null;
  let current: MantineColorScheme | null = null;

  return {
    get: (defaultValue) => {
      current = state?.colorScheme ?? getInitialColorScheme() ?? defaultValue;
      return current;
    },
    set: (value) => {
      current = value;
      if (value !== 'auto') {
        postToEditor({ type: 'theme-editor:color-scheme', colorScheme: value });
      }
    },
    subscribe: (onUpdate) => {
      unsubscribe = subscribeToEditor(() => {
        if (state && state.colorScheme !== current) {
          current = state.colorScheme;
          onUpdate(state.colorScheme);
        }
      });
    },
    unsubscribe: () => {
      unsubscribe?.();
      unsubscribe = null;
    },
    clear: () => {},
  };
}
