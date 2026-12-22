/** @jest-environment node */
import fs from 'node:fs';
import path from 'node:path';
import { runInNewContext } from 'node:vm';
import { getSessionTiming, parseSession } from './session';

const url = 'http://localhost:2358/iframe.html?id=select--usage&viewMode=story';
const script = fs.readFileSync(path.join(__dirname, 'safari.js'), 'utf8');

describe('VoiceOver CLI', () => {
  it.each(['Command+Q', 'F4', 'VO+Shift+F3', 'text:hello\nTab', 'wait:0', 'wait:30001'])(
    'rejects the whole route before opening Safari for an invalid step: %s',
    (step) => {
      expect(() => parseSession(['run', url, 'Tab', step])).toThrow();
    }
  );

  it('rejects non-web targets', () => {
    expect(() => parseSession(['run', 'file:///tmp/test.html', 'Enter'])).toThrow();
  });

  it.each(['', 'tomorrow', '2099-12-22T09:00', '2000-01-01T12:00Z'])(
    'rejects an ambiguous or expired desktop cutoff: %s',
    (until) => {
      expect(() => getSessionTiming(until)).toThrow();
    }
  );

  it('reserves cleanup time before the absolute cutoff', () => {
    jest.useFakeTimers().setSystemTime(new Date('2026-12-22T20:00Z'));
    try {
      expect(getSessionTiming('2026-12-23T01:01:00+05:00')).toEqual({
        deadline: Date.parse('2026-12-22T20:00:50Z'),
        timeout: 60000,
      });
      expect(() => getSessionTiming('2026-12-22T20:00:05Z')).toThrow('deadline');
    } finally {
      jest.useRealTimers();
    }
  });

  interface RouteOptions {
    alreadyRunning?: boolean;
    loseFocus?: boolean;
    toolbar?: boolean;
    doctor?: boolean;
    deadline?: number;
  }

  function runRoute(steps: string[], options: RouteOptions = {}) {
    const { alreadyRunning = false, loseFocus, toolbar, doctor, deadline } = options;
    let now = 0;
    let focused = true;
    let running = alreadyRunning;
    let currentUrl = '';
    let lastPhrase = 'Select';
    const tab = {
      get url(): () => string {
        return () => currentUrl;
      },
      set url(value: string) {
        currentUrl = value;
      },
      name: () => 'Select',
      close: jest.fn(),
    };
    const window = {
      id: () => 1,
      exists: () => true,
      currentTab: tab,
    };
    const safari = {
      running: () => true,
      frontmost: () => true,
      activate: jest.fn(),
      Document: (document: { url: string }) => document,
      documents: {
        push: (document: { url: string }) => {
          tab.url = document.url;
        },
      },
      windows: Object.assign(() => [window], { 0: window, byId: () => window }),
    };
    const cursor = {
      textUnderCursor: () => {
        lastPhrase = 'Late announcement';
        return 'Select';
      },
      bounds: () => ({ x: 10, y: 10, width: 50, height: 50 }),
    };
    const voiceOver = {
      running: () => running,
      launch: () => {
        running = true;
      },
      quit: jest.fn(),
      lastPhrase: { content: () => lastPhrase },
      voCursor: cursor,
      keyboardCursor: cursor,
    };
    const postToPid = jest.fn(() => {
      if (loseFocus) {
        focused = false;
      }
    });
    const events = {
      keyCode: jest.fn(),
      processes: {
        Safari: {
          exists: () => true,
          unixId: () => 42,
          windows: [{ attributes: { AXMain: { value: () => focused } } }],
        },
      },
    };
    const apps = { Safari: safari, 'System Events': events, VoiceOver: voiceOver };
    const page = { AXRole: 'AXWebArea' };
    const target = { AXRole: 'AXButton', AXParent: toolbar ? { AXRole: 'AXWindow' } : page };
    const identity = (value: unknown) => value;
    const output = runInNewContext(`${script}\nrun([input])`, {
      Ref: () => [],
      ObjC: { import: jest.fn(), unwrap: identity, castRefToObject: identity },
      $: Object.assign(
        (value: string) => (value.length === 1 ? { getCharactersRange: jest.fn() } : value),
        {
          AXIsProcessTrusted: () => true,
          AXUIElementCreateApplication: () => ({ AXFocusedUIElement: page }),
          AXUIElementCopyAttributeValue: (
            item: Record<string, unknown>,
            name: string,
            out: unknown[]
          ) => {
            out[0] = item[name];
            return 0;
          },
          AXUIElementCopyElementAtPosition: (
            _: unknown,
            _x: number,
            _y: number,
            out: unknown[]
          ) => {
            out[0] = target;
            return 0;
          },
          CFEqual: Object.is,
          CGEventCreateKeyboardEvent: (_: null, code: number, down: boolean) => ({ code, down }),
          CGEventSetFlags: jest.fn(),
          CGEventPostToPid: postToPid,
          CGEventKeyboardSetUnicodeString: jest.fn(),
          NSMakeRange: jest.fn(),
        }
      ),
      Application: (name: keyof typeof apps) => apps[name],
      input: JSON.stringify({
        ...parseSession(doctor ? ['doctor'] : ['run', url, ...steps]),
        deadline,
      }),
      Date: { now: () => now },
      delay: (seconds: number) => {
        now += seconds * 1000;
      },
    });

    return { report: JSON.parse(output), postToPid, events, tab, voiceOver, safari };
  }

  it('stops a delayed doctor before sending a system shortcut', () => {
    const { report, events, voiceOver } = runRoute([], { doctor: true, deadline: 5500 });
    expect(report.error).toContain('deadline');
    expect(report.setup).toBe(false);
    expect(events.keyCode).not.toHaveBeenCalled();
    expect(voiceOver.quit).toHaveBeenCalledTimes(1);
  });

  it('does not activate Safari after setup runs past the deadline', () => {
    const { report, safari, postToPid, tab } = runRoute(['Tab'], { deadline: 7000 });
    expect(report.error).toContain('deadline');
    expect(safari.activate).not.toHaveBeenCalled();
    expect(postToPid).not.toHaveBeenCalled();
    expect(tab.close).toHaveBeenCalledTimes(1);
  });

  it('keeps finished steps but stops input when a wait crosses the deadline', () => {
    const { report, events, postToPid, tab } = runRoute(['Tab', 'wait:2000', 'VO+Space', 'Enter'], {
      deadline: 11000,
    });
    expect(report.error).toContain('deadline');
    expect(report.steps.map((step: { step: string }) => step.step)).toEqual(['Tab']);
    expect(postToPid).toHaveBeenCalledTimes(2);
    expect(events.keyCode).not.toHaveBeenCalled();
    expect(tab.close).toHaveBeenCalledTimes(1);
  });

  it.each([true, false])(
    'stops sending keys when the window loses focus (VoiceOver already running: %s)',
    (alreadyRunning) => {
      const { report, postToPid, events, tab, voiceOver } = runRoute(['Tab', 'VO+Space'], {
        alreadyRunning,
        loseFocus: true,
      });
      expect(report.error).toContain('Safari lost the test page');
      expect(postToPid.mock.calls).toEqual([
        [42, { code: 48, down: true }],
        [42, { code: 48, down: false }],
      ]);
      expect(events.keyCode).not.toHaveBeenCalled();
      expect(tab.close).toHaveBeenCalledTimes(1);
      expect(voiceOver.quit).toHaveBeenCalledTimes(alreadyRunning ? 0 : 1);
    }
  );

  it('stops typing when focus changes mid-string', () => {
    const { report, postToPid } = runRoute(['text:abc'], { loseFocus: true });
    expect(report.error).toContain('Safari lost the test page');
    expect(postToPid).toHaveBeenCalledTimes(2);
  });

  it('refuses to activate a toolbar item even when the keyboard is in the page', () => {
    const { report, events } = runRoute(['wait:100', 'VO+Space'], { toolbar: true });
    expect(report.error).toContain('VoiceOver cursor');
    expect(report.steps).toHaveLength(1);
    expect(events.keyCode).not.toHaveBeenCalled();
  });

  it('captures speech that arrives during a focus snapshot between steps', () => {
    const { report, events } = runRoute(['VO+Space', 'wait:100']);
    expect(report.error).toBeUndefined();
    expect(events.keyCode).toHaveBeenCalledTimes(1);
    expect(report.steps[1].speech).toEqual(['Late announcement']);
  });
});
