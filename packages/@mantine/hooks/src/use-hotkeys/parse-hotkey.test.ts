import { getHotkeyHandler, getHotkeyMatcher, parseHotkey } from './parse-hotkey';

describe('@mantine/hooks/use-hot-key/parse-hotkey', () => {
  it('should parse hotkey correctly', () => {
    expect(parseHotkey('meta+S')).toMatchObject({
      alt: false,
      ctrl: false,
      meta: true,
      mod: false,
      shift: false,
      key: 's',
    });

    expect(parseHotkey('alt+shift+L')).toMatchObject({
      alt: true,
      ctrl: false,
      meta: false,
      mod: false,
      shift: true,
      key: 'l',
    });

    expect(parseHotkey('mod+K')).toMatchObject({
      alt: false,
      ctrl: false,
      meta: false,
      shift: false,
      key: 'k',
    });

    expect(parseHotkey('ctrl+shift+alt+K')).toMatchObject({
      alt: true,
      ctrl: true,
      meta: false,
      mod: false,
      shift: true,
      key: 'k',
    });

    expect(parseHotkey('mod+S+A')).toMatchObject({
      alt: false,
      ctrl: false,
      meta: false,
      shift: false,
      key: 's',
    });
  });

  it('should detect exact hotkey', () => {
    expect(
      getHotkeyMatcher('ctrl+alt+I')(
        new KeyboardEvent('keydown', {
          ctrlKey: true,
          altKey: true,
          key: 'I',
        })
      )
    ).toBe(true);

    expect(
      getHotkeyMatcher('mod+E')(
        new KeyboardEvent('keydown', {
          ctrlKey: true,
          key: 'E',
        })
      )
    ).toBe(true);

    expect(
      getHotkeyMatcher('shift+alt+O')(
        new KeyboardEvent('keydown', {
          ctrlKey: true,
          altKey: true,
          shiftKey: true,
          key: 'O',
        })
      )
    ).toBe(false);

    expect(
      getHotkeyMatcher(
        'mod+k',
        true
      )(
        new KeyboardEvent('keydown', {
          ctrlKey: true,
          code: 'KeyK',
          key: 'n',
        })
      )
    ).toBe(true);

    expect(
      getHotkeyMatcher(
        'mod+k',
        false
      )(
        new KeyboardEvent('keydown', {
          ctrlKey: true,
          code: 'KeyK',
          key: 'n',
        })
      )
    ).toBe(false);
  });

  it('parses [plus] key correctly', () => {
    expect(parseHotkey('ctrl+[plus]')).toMatchObject({
      alt: false,
      ctrl: true,
      meta: false,
      mod: false,
      shift: false,
      key: '+',
    });

    expect(parseHotkey('ctrl+[plus]+shift+alt+[plus]')).toMatchObject({
      alt: true,
      ctrl: true,
      meta: false,
      mod: false,
      shift: true,
      key: '+',
    });
  });

  it('handles Escape key correctly', () => {
    const escapeResult = parseHotkey('Escape');
    expect(escapeResult).toMatchObject({
      alt: false,
      ctrl: false,
      meta: false,
      mod: false,
      shift: false,
      key: 'escape',
    });

    const escResult = parseHotkey('Esc');
    expect(escResult).toMatchObject({
      alt: false,
      ctrl: false,
      meta: false,
      mod: false,
      shift: false,
      key: 'esc',
    });

    expect(
      getHotkeyMatcher('Escape')(
        new KeyboardEvent('keydown', {
          key: 'Escape',
        })
      )
    ).toBe(true);

    expect(
      getHotkeyMatcher('mod+Escape')(
        new KeyboardEvent('keydown', {
          ctrlKey: true,
          key: 'Escape',
        })
      )
    ).toBe(true);

    expect(
      getHotkeyMatcher('escape')(
        new KeyboardEvent('keydown', {
          key: 'Escape',
        })
      )
    ).toBe(true);
  });

  it('ensures compatibility with existing escape key usage', () => {
    expect(
      getHotkeyMatcher('esc')(
        new KeyboardEvent('keydown', {
          key: 'Escape',
        })
      )
    ).toBe(true);

    expect(
      getHotkeyMatcher('ESC')(
        new KeyboardEvent('keydown', {
          key: 'Escape',
        })
      )
    ).toBe(true);

    expect(
      getHotkeyMatcher('mod+esc')(
        new KeyboardEvent('keydown', {
          ctrlKey: true,
          key: 'Escape',
        })
      )
    ).toBe(true);
  });
});

describe('@mantine/hooks/use-hot-key/get-hotkey-handler', () => {
  it('calls preventDefault by default when options are not provided', () => {
    const handler = jest.fn();
    const event = new KeyboardEvent('keydown', { ctrlKey: true, key: 'S', cancelable: true });
    getHotkeyHandler([['ctrl+S', handler]])(event);
    expect(handler).toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(true);
  });

  it('calls preventDefault by default when only usePhysicalKeys option is provided', () => {
    const handler = jest.fn();
    const event = new KeyboardEvent('keydown', { code: 'KeyA', cancelable: true });
    getHotkeyHandler([['A', handler, { usePhysicalKeys: true }]])(event);
    expect(handler).toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(true);
  });

  it('does not call preventDefault when preventDefault option is false', () => {
    const handler = jest.fn();
    const event = new KeyboardEvent('keydown', { ctrlKey: true, key: 'S', cancelable: true });
    getHotkeyHandler([['ctrl+S', handler, { preventDefault: false }]])(event);
    expect(handler).toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
  });
});

describe('@mantine/hooks/use-hot-key/key-matching', () => {
  const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)';
  const WINDOWS = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)';

  const mockUserAgent = (userAgent: string) =>
    jest.spyOn(window.navigator, 'userAgent', 'get').mockReturnValue(userAgent);

  const matches = (hotkey: string, init: KeyboardEventInit) =>
    getHotkeyMatcher(hotkey)(new KeyboardEvent('keydown', init));

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('treats mod as Meta on macOS', () => {
    mockUserAgent(MAC);
    expect(matches('mod+S', { metaKey: true, key: 's', code: 'KeyS' })).toBe(true);
    expect(matches('mod+S', { ctrlKey: true, key: 's', code: 'KeyS' })).toBe(false);
    expect(matches('mod+S', { ctrlKey: true, metaKey: true, key: 's', code: 'KeyS' })).toBe(false);
    expect(matches('ctrl+S', { ctrlKey: true, key: 's', code: 'KeyS' })).toBe(true);
  });

  it('treats mod as Ctrl on other platforms', () => {
    mockUserAgent(WINDOWS);
    expect(matches('mod+S', { ctrlKey: true, key: 's', code: 'KeyS' })).toBe(true);
    expect(matches('mod+S', { metaKey: true, key: 's', code: 'KeyS' })).toBe(false);
    expect(matches('mod+S', { ctrlKey: true, metaKey: true, key: 's', code: 'KeyS' })).toBe(false);
    expect(matches('meta+S', { metaKey: true, key: 's', code: 'KeyS' })).toBe(true);
  });

  it('matches letters that macOS Option replaces with another character', () => {
    mockUserAgent(MAC);
    expect(matches('alt+S', { altKey: true, key: 'ß', code: 'KeyS' })).toBe(true);
    expect(matches('shift+alt+L', { altKey: true, shiftKey: true, key: 'Ò', code: 'KeyL' })).toBe(
      true
    );
    expect(matches('alt+S', { altKey: true, shiftKey: true, key: 'Í', code: 'KeyS' })).toBe(false);
  });

  it('matches dead keys by their position', () => {
    mockUserAgent(MAC);
    expect(matches('alt+E', { altKey: true, key: 'Dead', code: 'KeyE' })).toBe(true);
    expect(matches('alt+N', { altKey: true, key: 'Dead', code: 'KeyE' })).toBe(false);
  });

  it('matches letters of non-Latin layouts by their position', () => {
    mockUserAgent(WINDOWS);
    expect(matches('mod+A', { ctrlKey: true, key: 'ф', code: 'KeyA' })).toBe(true);
    expect(matches('ctrl+K', { ctrlKey: true, key: 'κ', code: 'KeyK' })).toBe(true);
    expect(matches('mod+S', { ctrlKey: true, key: 'ф', code: 'KeyA' })).toBe(false);
  });

  it('does not match Latin letters by their position', () => {
    mockUserAgent(WINDOWS);
    expect(matches('mod+Q', { ctrlKey: true, key: 'a', code: 'KeyQ' })).toBe(false);
    expect(matches('mod+A', { ctrlKey: true, key: 'a', code: 'KeyQ' })).toBe(true);
    expect(matches('[', { key: 'ü', code: 'BracketLeft' })).toBe(false);
    expect(matches('ctrl+alt+S', { ctrlKey: true, altKey: true, key: 'ś', code: 'KeyS' })).toBe(
      false
    );
  });

  it('matches punctuation keys by their position', () => {
    mockUserAgent(WINDOWS);
    expect(matches('mod+,', { ctrlKey: true, key: 'б', code: 'Comma' })).toBe(true);
    expect(matches('mod+[', { ctrlKey: true, key: 'х', code: 'BracketLeft' })).toBe(true);
    expect(matches('mod+.', { ctrlKey: true, key: 'б', code: 'Comma' })).toBe(false);
    mockUserAgent(MAC);
    expect(matches('alt+,', { altKey: true, key: '≤', code: 'Comma' })).toBe(true);
    expect(matches('alt+`', { altKey: true, key: 'Dead', code: 'Backquote' })).toBe(true);
  });

  it('keeps shift optional for digits typed with shift', () => {
    mockUserAgent(WINDOWS);
    expect(matches('1', { shiftKey: true, key: '1', code: 'Digit1' })).toBe(true);
  });

  it('matches digit row keys by their position', () => {
    mockUserAgent(WINDOWS);
    expect(matches('shift+1', { shiftKey: true, key: '!', code: 'Digit1' })).toBe(true);
    expect(matches('mod+1', { ctrlKey: true, key: '&', code: 'Digit1' })).toBe(true);
    expect(matches('1', { shiftKey: true, key: '!', code: 'Digit1' })).toBe(false);
    expect(matches('mod+6', { ctrlKey: true, key: '-', code: 'Digit6' })).toBe(false);
  });

  it('does not require shift for symbols typed with shift', () => {
    mockUserAgent(WINDOWS);
    expect(matches('?', { shiftKey: true, key: '?', code: 'Slash' })).toBe(true);
    expect(matches('shift+?', { shiftKey: true, key: '?', code: 'Slash' })).toBe(true);
    expect(matches('mod+[plus]', { ctrlKey: true, shiftKey: true, key: '+', code: 'Equal' })).toBe(
      true
    );
    expect(matches('?', { key: '/', code: 'Slash' })).toBe(false);
  });

  it('requires exact shift for letters and named keys', () => {
    mockUserAgent(WINDOWS);
    expect(matches('א', { shiftKey: true, key: 'א', code: 'KeyT' })).toBe(false);
    expect(matches('S', { shiftKey: true, key: 'S', code: 'KeyS' })).toBe(false);
    expect(matches('space', { shiftKey: true, key: ' ', code: 'Space' })).toBe(false);
    expect(matches('Enter', { shiftKey: true, key: 'Enter', code: 'Enter' })).toBe(false);
    expect(matches('shift+S', { key: 's', code: 'KeyS' })).toBe(false);
  });

  it('treats shift as a modifier when macOS Command keeps the unshifted symbol', () => {
    mockUserAgent(MAC);
    const slash = { metaKey: true, shiftKey: true, key: '/', code: 'Slash' };
    expect(matches('mod+/', slash)).toBe(false);
    expect(matches('mod+shift+/', slash)).toBe(true);
    expect(matches('mod+?', slash)).toBe(true);
    expect(matches('mod+shift+?', slash)).toBe(true);
    expect(matches('mod+,', { metaKey: true, shiftKey: true, key: ',', code: 'Comma' })).toBe(
      false
    );
    expect(matches('mod+[plus]', { metaKey: true, shiftKey: true, key: '=', code: 'Equal' })).toBe(
      true
    );
    expect(matches('mod+>', { metaKey: true, shiftKey: true, key: '.', code: 'Period' })).toBe(
      false
    );
  });

  it('keeps optional shift for symbols that are not in their US position', () => {
    mockUserAgent(MAC);
    expect(matches('mod+/', { metaKey: true, shiftKey: true, key: '/', code: 'Period' })).toBe(
      true
    );
    expect(matches('mod+?', { metaKey: true, shiftKey: true, key: '?', code: 'Slash' })).toBe(true);
    expect(matches('?', { shiftKey: true, key: '/', code: 'Slash' })).toBe(false);
  });

  it('does not match characters typed with AltGr by their position', () => {
    mockUserAgent(WINDOWS);
    const altGraph = { ctrlKey: true, altKey: true, modifierAltGraph: true };
    expect(matches('ctrl+alt+7', { ...altGraph, key: '{', code: 'Digit7' })).toBe(false);
    expect(matches('ctrl+alt+0', { ...altGraph, key: '@', code: 'Digit0' })).toBe(false);
    expect(matches('ctrl+alt+E', { ...altGraph, key: 'Dead', code: 'KeyE' })).toBe(false);
    expect(
      getHotkeyMatcher(
        'ctrl+alt+Q',
        true
      )(new KeyboardEvent('keydown', { ...altGraph, key: '@', code: 'KeyQ' }))
    ).toBe(false);
  });

  it('matches AltGr presses that type the plain key', () => {
    mockUserAgent(WINDOWS);
    const altGraph = { ctrlKey: true, altKey: true, modifierAltGraph: true };
    expect(matches('ctrl+alt+F', { ...altGraph, key: 'f', code: 'KeyF' })).toBe(true);
    expect(matches('ctrl+alt+Home', { ...altGraph, key: 'Home', code: 'Home' })).toBe(true);
    expect(
      getHotkeyMatcher(
        'ctrl+alt+F',
        true
      )(new KeyboardEvent('keydown', { ...altGraph, key: 'f', code: 'KeyF' }))
    ).toBe(true);
  });

  it('does not treat macOS Option as AltGr', () => {
    mockUserAgent(MAC);
    expect(matches('alt+S', { altKey: true, modifierAltGraph: true, key: 'ß', code: 'KeyS' })).toBe(
      true
    );
  });

  it('prefers a hotkey that names the typed character over one matched by position', () => {
    mockUserAgent(WINDOWS);
    const init = { ctrlKey: true, key: '&', code: 'Digit1' };
    const character = jest.fn();
    const position = jest.fn();

    getHotkeyHandler([
      ['ctrl+1', position],
      ['ctrl+&', character],
    ])(new KeyboardEvent('keydown', init));
    expect(character).toHaveBeenCalledTimes(1);
    expect(position).not.toHaveBeenCalled();

    getHotkeyHandler([['ctrl+1', position]])(new KeyboardEvent('keydown', init));
    expect(position).toHaveBeenCalledTimes(1);
  });

  it('prefers a hotkey with exact shift over one with optional shift', () => {
    mockUserAgent(WINDOWS);
    const getFired = (hotkeys: string[], init: KeyboardEventInit) => {
      const fired: string[] = [];
      getHotkeyHandler(hotkeys.map((hotkey) => [hotkey, () => fired.push(hotkey)]))(
        new KeyboardEvent('keydown', init)
      );
      return fired;
    };
    const shiftEqual = { shiftKey: true, key: '+', code: 'Equal' };

    expect(getFired(['[plus]', 'shift+[plus]'], shiftEqual)).toEqual(['shift+[plus]']);
    expect(getFired(['[plus]'], shiftEqual)).toEqual(['[plus]']);
    expect(getFired(['[plus]', 'shift+[plus]'], { key: '+', code: 'NumpadAdd' })).toEqual([
      '[plus]',
    ]);
    expect(getFired(['?', 'shift+?'], { shiftKey: true, key: '?', code: 'Slash' })).toEqual([
      'shift+?',
    ]);
  });

  it('does not match dead keys pressed without a modifier', () => {
    mockUserAgent(WINDOWS);
    expect(matches("'", { key: 'Dead', code: 'Quote' })).toBe(false);
    expect(matches("ctrl+'", { ctrlKey: true, key: 'Dead', code: 'Quote' })).toBe(true);
  });

  it('ignores keys pressed during IME composition', () => {
    expect(matches('Enter', { key: 'Enter', code: 'Enter', isComposing: true })).toBe(false);
    expect(matches('Enter', { key: 'Enter', code: 'Enter', keyCode: 229 })).toBe(false);
    expect(matches('Enter', { key: 'Enter', code: 'Enter', keyCode: 13 })).toBe(true);
  });
});
