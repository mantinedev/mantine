import { scopeTab } from './scope-tab';

function setup(html: string) {
  document.body.innerHTML = `<div id="trap" tabindex="-1">${html}</div><button id="outside">outside</button>`;
  const node = document.getElementById('trap')!;
  const el = (id: string) => document.getElementById(id) as HTMLElement;
  const tab = (shiftKey = false) => {
    const event = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, cancelable: true });
    scopeTab(node, event);
    return event;
  };
  return { node, el, tab };
}

const FORM = `
  <button id="close">close</button>
  <input id="first" />
  <input id="second" />
  <input id="checkbox" type="checkbox" />
  <button id="submit">submit</button>
`;

describe('@mantine/hooks/use-focus-trap/scope-tab', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('moves focus to the next tabbable element on Tab', () => {
    const { el, tab } = setup(FORM);
    el('second').focus();
    const event = tab();
    expect(event.defaultPrevented).toBe(true);
    expect(el('checkbox')).toHaveFocus();
  });

  it('moves focus to the previous tabbable element on Shift+Tab', () => {
    const { el, tab } = setup(FORM);
    el('second').focus();
    const event = tab(true);
    expect(event.defaultPrevented).toBe(true);
    expect(el('first')).toHaveFocus();
  });

  it('selects a filled text input when moving focus in either direction', () => {
    const { el, tab } = setup('<button id="before"></button><input id="amount" value="323.13" />');
    const amount = el('amount') as HTMLInputElement;

    for (const backwards of [false, true]) {
      amount.setSelectionRange(3, 3);
      el('before').focus();
      tab(backwards);
      expect(amount).toHaveFocus();
      expect([amount.selectionStart, amount.selectionEnd]).toEqual([0, amount.value.length]);
    }
  });

  it('allows the input focus handler to select just the filename without the extension', () => {
    const { el, tab } = setup(
      '<button id="before"></button><input id="name" value="invoice.pdf" />'
    );
    const input = el('name') as HTMLInputElement;
    input.addEventListener('focus', () => input.setSelectionRange(0, 7));
    el('before').focus();
    tab();
    expect(input).toHaveFocus();
    expect([input.selectionStart, input.selectionEnd]).toEqual([0, 7]);
  });

  it('wraps focus from the last element to the first and back', () => {
    const { el, tab } = setup(FORM);
    el('submit').focus();
    tab();
    expect(el('close')).toHaveFocus();
    tab(true);
    expect(el('submit')).toHaveFocus();
  });

  it('does nothing when focus is outside of the node', () => {
    const { el, tab } = setup(FORM);
    el('outside').focus();
    const event = tab();
    expect(event.defaultPrevented).toBe(false);
    expect(el('outside')).toHaveFocus();
  });

  it('moves focus to the first/last tabbable element when the node itself is focused', () => {
    const { node, el, tab } = setup(FORM);
    node.focus();
    tab();
    expect(el('close')).toHaveFocus();
    node.focus();
    tab(true);
    expect(el('submit')).toHaveFocus();
  });

  it('continues from the DOM position of a focused non-tabbable element', () => {
    const { el, tab } = setup(`
      <button id="close">close</button>
      <div id="cell" tabindex="-1">cell</div>
      <button id="submit">submit</button>
    `);
    el('cell').focus();
    tab();
    expect(el('submit')).toHaveFocus();
    el('cell').focus();
    tab(true);
    expect(el('close')).toHaveFocus();
  });

  it('skips disabled and tabindex=-1 elements', () => {
    const { el, tab } = setup(`
      <button id="close">close</button>
      <button id="disabled" disabled>disabled</button>
      <button id="hidden" tabindex="-1">hidden</button>
      <button id="submit">submit</button>
    `);
    el('close').focus();
    tab();
    expect(el('submit')).toHaveFocus();
  });

  it('skips elements that refuse focus', () => {
    const { el, tab } = setup(FORM);
    Object.defineProperty(el('checkbox'), 'focus', { value: () => {} });
    el('second').focus();
    tab();
    expect(el('submit')).toHaveFocus();
  });

  it('treats a radio group as a single tab stop', () => {
    const { el, tab } = setup(`
      <input id="before" />
      <input id="r1" type="radio" name="group" />
      <input id="r2" type="radio" name="group" checked />
      <input id="r3" type="radio" name="group" />
      <input id="after" />
    `);
    el('before').focus();
    tab();
    expect(el('r2')).toHaveFocus();
    tab();
    expect(el('after')).toHaveFocus();
    tab(true);
    expect(el('r2')).toHaveFocus();
    tab(true);
    expect(el('before')).toHaveFocus();
  });

  it('enters an unchecked radio group at the first radio forwards and the last radio backwards', () => {
    const { el, tab } = setup(`
      <input id="before" />
      <input id="r1" type="radio" name="group" />
      <input id="r2" type="radio" name="group" />
      <input id="after" />
    `);
    el('before').focus();
    tab();
    expect(el('r1')).toHaveFocus();
    tab();
    expect(el('after')).toHaveFocus();
    tab(true);
    expect(el('r2')).toHaveFocus();
    tab(true);
    expect(el('before')).toHaveFocus();
  });

  it('includes contenteditable elements and summary in the sequence', () => {
    const { el, tab } = setup(`
      <button id="close">close</button>
      <div id="editor" contenteditable="true">editor</div>
      <div id="not-editor" contenteditable="false">text</div>
      <details><summary id="summary">summary</summary>details</details>
      <button id="submit">submit</button>
    `);
    el('close').focus();
    tab();
    expect(el('editor')).toHaveFocus();
    tab();
    expect(el('summary')).toHaveFocus();
    tab();
    expect(el('submit')).toHaveFocus();
  });

  it('visits elements with positive tabindex first in ascending order', () => {
    const { el, tab } = setup(`
      <button id="second" tabindex="2">second</button>
      <button id="first" tabindex="1">first</button>
      <button id="third">third</button>
      <button id="fourth" tabindex="0">fourth</button>
    `);
    el('first').focus();
    tab();
    expect(el('second')).toHaveFocus();
    tab();
    expect(el('third')).toHaveFocus();
    tab();
    expect(el('fourth')).toHaveFocus();
    tab();
    expect(el('first')).toHaveFocus();
  });

  it('lets the browser handle Tab inside elements with native tab stops', () => {
    const { el, tab } = setup(`
      <input id="before" />
      <input id="time" type="time" />
      <button id="submit">submit</button>
    `);
    jest.useFakeTimers();
    el('time').focus();
    const event = tab();
    expect(event.defaultPrevented).toBe(false);
    expect(el('time')).toHaveFocus();
    jest.runAllTimers();
    expect(el('time')).toHaveFocus();
    jest.useRealTimers();
  });

  it('returns focus to the next element when a native tab stops element lets focus escape', () => {
    const { el, tab } = setup(`
      <input id="before" />
      <input id="time" type="time" />
      <button id="submit">submit</button>
    `);
    jest.useFakeTimers();
    el('time').focus();
    tab();
    el('outside').focus();
    jest.runAllTimers();
    expect(el('submit')).toHaveFocus();

    el('time').focus();
    tab(true);
    el('outside').focus();
    jest.runAllTimers();
    expect(el('before')).toHaveFocus();
    jest.useRealTimers();
  });

  it('corrects native Tab from a native tab stops element that skipped elements inside the trap', () => {
    const { el, tab } = setup(`
      <input id="before" />
      <input id="time" type="time" />
      <button id="submit">submit</button>
    `);
    jest.useFakeTimers();
    el('time').focus();
    tab();
    el('before').focus();
    jest.runAllTimers();
    expect(el('submit')).toHaveFocus();
    jest.useRealTimers();
  });

  it('keeps focus in place and prevents default when there are no tabbable elements', () => {
    const { node, tab } = setup('<p>text</p>');
    node.focus();
    const event = tab();
    expect(event.defaultPrevented).toBe(true);
    expect(node).toHaveFocus();
  });

  it('selects the value when tabbing into a filled text input', () => {
    const { el, tab } = setup(`
      <button id="before">before</button>
      <input id="text" value="Hello" />
      <input id="email" type="email" value="user@example.com" />
      <textarea id="textarea">Notes</textarea>
      <input id="checkbox" type="checkbox" />
    `);

    const textInput = el('text') as HTMLInputElement;
    const emailInput = el('email') as HTMLInputElement;
    const textarea = el('textarea') as HTMLTextAreaElement;
    const emailSelectSpy = jest.spyOn(emailInput, 'select');
    const textareaSelectSpy = jest.spyOn(textarea, 'select');

    el('before').focus();
    tab();
    expect(textInput).toHaveFocus();
    expect(textInput.selectionStart).toBe(0);
    expect(textInput.selectionEnd).toBe(5);

    tab();
    expect(emailInput).toHaveFocus();
    expect(emailSelectSpy).toHaveBeenCalledTimes(1);

    tab();
    expect(textarea).toHaveFocus();
    expect(textareaSelectSpy).not.toHaveBeenCalled();
  });

  it('preserves a selection range set by an onFocus handler', () => {
    const { el, tab } = setup(`
      <button id="before">before</button>
      <input id="file" value="invoice.pdf" />
    `);

    const fileInput = el('file') as HTMLInputElement;
    fileInput.addEventListener('focus', () => {
      fileInput.setSelectionRange(0, fileInput.value.lastIndexOf('.'));
    });

    el('before').focus();
    tab();
    expect(fileInput).toHaveFocus();
    expect(fileInput.selectionStart).toBe(0);
    expect(fileInput.selectionEnd).toBe(7);
  });
});
