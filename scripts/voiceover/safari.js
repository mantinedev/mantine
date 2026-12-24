ObjC.import('ApplicationServices');

function run([input]) {
  const session = JSON.parse(input);
  const safari = Application('Safari');
  const events = Application('System Events');
  const voiceOver = Application('VoiceOver');
  const blank = `about:blank#mantine-vo-${Date.now()}`;
  const report = { url: session.url, steps: [] };
  const deadlineError = new Error('Desktop deadline reached.');
  let testWindow;
  let lastPhrase;
  let startedVoiceOver = false;
  let stage = 'Setup';

  function checkDeadline() {
    if (session.deadline !== undefined && Date.now() >= session.deadline) {
      throw deadlineError;
    }
  }

  function isTestPage(url) {
    return session.doctor ? url === blank : url.split('#')[0] === session.url.split('#')[0];
  }

  function checkWindow() {
    if (!voiceOver.running()) {
      throw new Error('VoiceOver stopped during the run.');
    }
    if (
      !safari.frontmost() ||
      safari.windows[0].id() !== testWindow.id() ||
      !events.processes.Safari.windows[0].attributes.AXMain.value()
    ) {
      throw new Error('Safari lost the test page. Keep its window in front and retry.');
    }
    if (!isTestPage(testWindow.currentTab.url())) {
      throw new Error(
        'Safari navigated away from the test page. Use the final URL after redirects.'
      );
    }
    checkDeadline();
  }

  function attribute(element, name) {
    const result = Ref();
    if ($.AXUIElementCopyAttributeValue(element, $(name), result) === 0) {
      return ObjC.castRefToObject(result[0]);
    }
    return undefined;
  }

  function webArea(element) {
    while (element) {
      const role = ObjC.unwrap(attribute(element, 'AXRole'));
      if (role === 'AXWebArea') {
        return element;
      }
      if (!role || role === 'AXWindow' || role === 'AXApplication') {
        break;
      }
      element = attribute(element, 'AXParent');
    }
    return undefined;
  }

  function cursorArea(app) {
    const { x, y, width, height } = voiceOver.voCursor.bounds();
    const hit = Ref();
    if (
      width > 0 &&
      height > 0 &&
      $.AXUIElementCopyElementAtPosition(app, x + width / 2, y + height / 2, hit) === 0
    ) {
      return webArea(hit[0]);
    }
    return undefined;
  }

  function pageFocus(activate = false) {
    const app = $.AXUIElementCreateApplication(events.processes.Safari.unixId());
    const focused = attribute(app, 'AXFocusedUIElement');
    const area = webArea(focused);
    if (!area) {
      throw new Error(
        'Keyboard focus left the page. Check the tab sequence and Safari keyboard settings.'
      );
    }
    if (activate) {
      const target = cursorArea(app);
      if (!target || !$.CFEqual(area, target)) {
        throw new Error('Cannot confirm the VoiceOver cursor is on the test page.');
      }
    }
    checkWindow();
    return focused;
  }

  function cursor(item) {
    return { text: item.textUnderCursor(), bounds: item.bounds() };
  }

  function focusState() {
    const focused = pageFocus();
    const value = ObjC.unwrap(attribute(focused, 'AXValue'));
    return {
      role: ObjC.unwrap(attribute(focused, 'AXRole')),
      value: ['string', 'number', 'boolean'].includes(typeof value) ? value : undefined,
      expanded: ObjC.unwrap(attribute(focused, 'AXExpanded')),
    };
  }

  function listen(ms) {
    const speech = [];
    const until = Date.now() + ms;
    do {
      checkDeadline();
      const phrase = voiceOver.lastPhrase.content();
      if (phrase && phrase !== lastPhrase) {
        speech.push(phrase);
      }
      lastPhrase = phrase;
      delay(0.04);
    } while (Date.now() < until);
    return speech;
  }

  function sendKey(action) {
    if (action.voiceOver) {
      pageFocus(action.step === 'VO+Space');
      const using = ['control down', 'option down'];
      if (action.shift) {
        using.push('shift down');
      }
      events.keyCode(action.code, { using });
      return;
    }

    const pid = events.processes.Safari.unixId();
    const flags =
      (action.shift ? $.kCGEventFlagMaskShift : 0) |
      (action.option ? $.kCGEventFlagMaskAlternate : 0);
    for (const char of action.text || ['']) {
      pageFocus();
      for (const down of [true, false]) {
        const event = $.CGEventCreateKeyboardEvent(null, action.code || 0, down);
        $.CGEventSetFlags(event, flags);
        if (char) {
          const buffer = Ref();
          $(char).getCharactersRange(buffer, $.NSMakeRange(0, char.length));
          $.CGEventKeyboardSetUnicodeString(event, char.length, buffer);
        }
        if (down) {
          checkDeadline();
        }
        $.CGEventPostToPid(pid, event);
      }
    }
  }

  function measure(action, index) {
    stage = `Step ${index + 1} (${action.step})`;
    if (!action.ms) {
      sendKey(action);
    }

    return {
      step: action.step,
      speech: listen(action.ms || 1800),
      ...focusState(),
      cursor: cursor(voiceOver.voCursor),
      keyboard: cursor(voiceOver.keyboardCursor),
    };
  }

  try {
    checkDeadline();
    if (!$.AXIsProcessTrusted()) {
      throw new Error('The terminal or IDE needs Accessibility permission.');
    }
    events.processes.Safari.exists();
    if (!voiceOver.running()) {
      checkDeadline();
      voiceOver.launch();
      startedVoiceOver = true;
      delay(5);
    }
    if (!voiceOver.running()) {
      throw new Error('Could not start VoiceOver.');
    }
    voiceOver.lastPhrase.content();
    if (!safari.running()) {
      checkDeadline();
      safari.launch();
    }
    checkDeadline();
    safari.documents.push(safari.Document({ url: blank }));
    delay(0.5);
    const window = safari.windows().find((item) => item.currentTab.url() === blank);
    if (!window) {
      throw new Error('Could not open a Safari test window.');
    }
    testWindow = safari.windows.byId(window.id());
    if (!session.doctor) {
      checkDeadline();
      testWindow.currentTab.url = session.url;
      delay(2.5);
    }
    checkDeadline();
    safari.activate();
    delay(0.5);
    stage = 'Opening Safari test page';
    checkWindow();
    lastPhrase = voiceOver.lastPhrase.content();
    if (session.doctor) {
      stage = 'Setup';
      checkDeadline();
      events.keyCode(99, { using: ['control down', 'option down'] });
      if (!listen(2000).length) {
        throw new Error('Could not read a new VoiceOver phrase after VO+F3.');
      }
      checkWindow();
      return JSON.stringify({
        ready: true,
        safari: safari.version(),
        voiceOver: voiceOver.version(),
      });
    }

    report.title = testWindow.currentTab.name();
    session.steps.forEach((action, index) => {
      report.steps.push(measure(action, index));
    });
    return JSON.stringify(report);
  } catch (error) {
    return JSON.stringify({
      ...report,
      error: `${stage}: ${error.message}`,
      setup: stage === 'Setup' && error !== deadlineError,
    });
  } finally {
    try {
      if (testWindow && safari.running() && testWindow.exists()) {
        const url = testWindow.currentTab.url();
        if (url === blank || isTestPage(url)) {
          testWindow.currentTab.close();
        }
      }
    } finally {
      if (startedVoiceOver && voiceOver.running()) {
        voiceOver.quit();
      }
    }
  }
}
