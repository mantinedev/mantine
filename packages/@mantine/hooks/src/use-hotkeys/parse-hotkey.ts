export interface KeyboardModifiers {
  alt: boolean;
  ctrl: boolean;
  meta: boolean;
  mod: boolean;
  shift: boolean;
}

export interface Hotkey extends KeyboardModifiers {
  key?: string;
}

type CheckHotkeyMatch = (event: KeyboardEvent) => boolean;

const keyNameMap: Record<string, string> = {
  ' ': 'space',
  ArrowLeft: 'arrowleft',
  ArrowRight: 'arrowright',
  ArrowUp: 'arrowup',
  ArrowDown: 'arrowdown',
  Escape: 'escape',
  Esc: 'escape',
  esc: 'escape',
  Enter: 'enter',
  Tab: 'tab',
  Backspace: 'backspace',
  Delete: 'delete',
  Insert: 'insert',
  Home: 'home',
  End: 'end',
  PageUp: 'pageup',
  PageDown: 'pagedown',
  '+': 'plus',
  '-': 'minus',
  '*': 'asterisk',
  '/': 'slash',
};

const US_SYMBOL_CODES = [
  'Backquote',
  'Minus',
  'Equal',
  'BracketLeft',
  'BracketRight',
  'Backslash',
  'Semicolon',
  'Quote',
  'Comma',
  'Period',
  'Slash',
];
const US_SYMBOLS = "`-=[]\\;',./";
const US_SHIFTED_SYMBOLS = '~_+{}|:"<>?';

function normalizeKey(key: string): string {
  const lowerKey = key.replace(/^Key/i, '').toLowerCase();
  return keyNameMap[key] || lowerKey;
}

export function parseHotkey(hotkey: string): Hotkey {
  const keys = hotkey
    .toLowerCase()
    .split('+')
    .map((part) => part.trim());

  const modifiers: KeyboardModifiers = {
    alt: keys.includes('alt'),
    ctrl: keys.includes('ctrl'),
    meta: keys.includes('meta'),
    mod: keys.includes('mod'),
    shift: keys.includes('shift'),
  };

  const reservedKeys = ['alt', 'ctrl', 'meta', 'shift', 'mod'];

  const freeKey = keys.find((key) => !reservedKeys.includes(key));

  return {
    ...modifiers,
    key: freeKey === '[plus]' ? '+' : freeKey,
  };
}

function isExactHotkey(
  hotkey: Hotkey,
  event: KeyboardEvent,
  usePhysicalKeys?: boolean,
  minPrecision = 0
): boolean {
  const { alt, ctrl, meta, mod, shift, key } = hotkey;
  const { altKey, ctrlKey, metaKey, shiftKey } = event;
  const pressedCode = event.code || '';
  const pressedKey = event.key ?? pressedCode;

  if (!key || event.isComposing || event.keyCode === 229) {
    return false;
  }

  const isMac = /Mac|iP(hone|ad|od)/.test(navigator.userAgent);

  if (
    alt !== altKey ||
    (ctrl || (mod && !isMac)) !== ctrlKey ||
    (meta || (mod && isMac)) !== metaKey
  ) {
    return false;
  }

  const expectedKey = normalizeKey(key);
  const isExactShift = shift === shiftKey;

  const isTypedWithAltGraph =
    !isMac && !!event.getModifierState?.('AltGraph') && /^Dead$|^[^a-z0-9]$/iu.test(pressedKey);

  if (usePhysicalKeys) {
    return !isTypedWithAltGraph && isExactShift && normalizeKey(pressedCode) === expectedKey;
  }

  const usSymbolIndex = US_SYMBOL_CODES.indexOf(pressedCode);
  const isShiftIgnoredByCommand =
    isMac &&
    metaKey &&
    shiftKey &&
    !altKey &&
    usSymbolIndex > -1 &&
    US_SYMBOLS[usSymbolIndex] === pressedKey;

  if (
    isShiftIgnoredByCommand &&
    key !== '<' &&
    key !== '>' &&
    normalizeKey(US_SHIFTED_SYMBOLS[usSymbolIndex]) === expectedKey
  ) {
    return shift || minPrecision < 2;
  }

  if (normalizeKey(pressedKey) === expectedKey) {
    const isSymbol = /^[^\p{L}\s]$/u.test(pressedKey);

    return isExactShift || (minPrecision < 2 && !shift && isSymbol && !isShiftIgnoredByCommand);
  }

  const physicalKey =
    usSymbolIndex > -1 ? US_SYMBOLS[usSymbolIndex] : pressedCode.replace(/^Digit/, '');

  if (
    minPrecision > 0 ||
    isTypedWithAltGraph ||
    !isExactShift ||
    normalizeKey(physicalKey) !== expectedKey
  ) {
    return false;
  }

  const isDigitRow = pressedCode.startsWith('Digit') && !/^[-+=]$/.test(pressedKey);
  const isNonLatinLetter = /[^\P{L}\p{Script=Latin}]/u.test(pressedKey);
  const isMacOptionCharacter = isMac && altKey && /[^\0-\x7f]/.test(pressedKey);

  const isModifiedDeadKey = pressedKey === 'Dead' && (altKey || ctrlKey || metaKey);

  return isModifiedDeadKey || isDigitRow || isNonLatinLetter || isMacOptionCharacter;
}

export function getHotkeyMatcher(hotkey: string, usePhysicalKeys?: boolean): CheckHotkeyMatch {
  return (event) => isExactHotkey(parseHotkey(hotkey), event, usePhysicalKeys);
}

export interface HotkeyItemOptions {
  preventDefault?: boolean;
  usePhysicalKeys?: boolean;
}

type HotkeyItem = [string, (event: any) => void, HotkeyItemOptions?];

function getMatchingHotkeys(hotkeys: HotkeyItem[], event: KeyboardEvent, minPrecision: number) {
  return hotkeys.filter(([hotkey, , options]) =>
    isExactHotkey(parseHotkey(hotkey), event, options?.usePhysicalKeys, minPrecision)
  );
}

export function getMatchPrecision(hotkeys: HotkeyItem[], event: KeyboardEvent): number {
  return [2, 1].find((precision) => getMatchingHotkeys(hotkeys, event, precision).length > 0) || 0;
}

export function fireHotkeys(
  hotkeys: HotkeyItem[],
  event: React.KeyboardEvent<HTMLElement> | KeyboardEvent,
  precision?: number
) {
  const _event = 'nativeEvent' in event ? event.nativeEvent : event;
  const minPrecision = precision ?? getMatchPrecision(hotkeys, _event);

  getMatchingHotkeys(hotkeys, _event, minPrecision).forEach(([, handler, options]) => {
    if (options?.preventDefault ?? true) {
      event.preventDefault();
    }

    handler(_event);
  });
}

export function getHotkeyHandler(hotkeys: HotkeyItem[]) {
  return (event: React.KeyboardEvent<HTMLElement> | KeyboardEvent) => fireHotkeys(hotkeys, event);
}
