import type { MentionsChangeReason } from './Mentions.types';
import { getPlainText } from './utils/get-plain-text';
import { getMarkupRange, mapMarkupIndex } from './utils/map-plain-text-index';
import { normalizeNewlines } from './utils/normalize-newlines';
import { getSelectionStates } from './utils/selection';
import type { MentionConfig } from './utils/types';
import type { MentionWalk } from './utils/walk-mentions';

const CLIPBOARD_TYPE = 'application/x-mantine-mentions';
const MARKUP_ATTRIBUTE = 'data-mantine-mentions';

const localCopies = new WeakMap<
  Document,
  { markup: string; plainText: string; clear: () => void }
>();

function rememberCopy(doc: Document, markup: string, plainText: string) {
  localCopies.get(doc)?.clear();
  const win = doc.defaultView;
  if (!win) {
    return;
  }

  const controller = new win.AbortController();
  const { signal } = controller;
  const clear = () => {
    localCopies.delete(doc);
    controller.abort();
    win.clearTimeout(timeout);
  };
  const timeout = win.setTimeout(clear, 60_000);
  doc.addEventListener('copy', clear, { capture: true, signal });
  doc.addEventListener('cut', clear, { capture: true, signal });
  doc.addEventListener('visibilitychange', clear, { signal });
  win.addEventListener('blur', clear, { signal });
  doc.addEventListener(
    'keydown',
    (event) => {
      if ((event.metaKey || event.ctrlKey) && event.shiftKey && event.key.toLowerCase() === 'v') {
        clear();
      }
    },
    { capture: true, signal }
  );
  localCopies.set(doc, { markup, plainText, clear });
}

function getClipboardMarkup(clipboard: DataTransfer, doc: Document) {
  const markup = clipboard.getData(CLIPBOARD_TYPE);
  if (markup) {
    return markup;
  }

  const html = clipboard.getData('text/html');
  if (html.includes(MARKUP_ATTRIBUTE)) {
    const template = doc.createElement('template');
    template.innerHTML = html;
    return template.content.querySelector(`[${MARKUP_ATTRIBUTE}]`)?.getAttribute(MARKUP_ATTRIBUTE);
  }

  const copy = localCopies.get(doc);
  if (
    copy &&
    clipboard.types.length === 1 &&
    clipboard.types[0] === 'text/plain' &&
    normalizeNewlines(clipboard.getData('text/plain'), false) === copy.plainText
  ) {
    return copy.markup;
  }

  copy?.clear();
  return null;
}

type ClipboardHandler = React.ClipboardEventHandler<HTMLTextAreaElement>;

interface UseMentionsClipboardInput {
  walk: MentionWalk;
  configs: MentionConfig[];
  singleLine: boolean;
  interactive: boolean;
  readLiveSelection: (target: HTMLTextAreaElement) => { start: number; end: number };
  commitEdit: (
    value: string,
    caret: number,
    caretBefore: number,
    reason: MentionsChangeReason
  ) => void;
  onCopy: ClipboardHandler | undefined;
  onCut: ClipboardHandler | undefined;
  onPaste: ClipboardHandler | undefined;
}

export function useMentionsClipboard({
  walk,
  configs,
  singleLine,
  interactive,
  readLiveSelection,
  commitEdit,
  onCopy,
  onCut,
  onPaste,
}: UseMentionsClipboardInput) {
  const writeClipboard = (
    event: React.ClipboardEvent<HTMLTextAreaElement>,
    widenToMentions: boolean
  ) => {
    const selection = readLiveSelection(event.currentTarget);

    if (selection.start === selection.end || !event.clipboardData) {
      return null;
    }

    const range = getMarkupRange(walk, selection.start, selection.end);
    const start = widenToMentions ? mapMarkupIndex(walk, range.markupStart) : selection.start;
    const end = widenToMentions ? mapMarkupIndex(walk, range.markupEnd) : selection.end;
    const states = getSelectionStates(walk.spans, start, end);
    const coversMentions =
      states.size > 0 && [...states.values()].every((state) => state === 'full');
    event.preventDefault();
    const plainText = walk.plainText.slice(start, end);
    event.clipboardData.setData('text/plain', plainText);
    if (coversMentions) {
      const markup = walk.value.slice(range.markupStart, range.markupEnd);
      const doc = event.currentTarget.ownerDocument;
      const span = doc.createElement('span');
      span.setAttribute(MARKUP_ATTRIBUTE, markup);
      span.textContent = plainText;
      span.style.whiteSpace = 'pre-wrap';
      event.clipboardData.setData('text/html', span.outerHTML);
      event.clipboardData.setData(CLIPBOARD_TYPE, markup);
      rememberCopy(doc, markup, plainText);
    }
    return { ...range, start, end };
  };

  const handleCopy = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    onCopy?.(event);
    if (!event.defaultPrevented) {
      writeClipboard(event, false);
    }
  };

  const handleCut = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    onCut?.(event);
    if (event.defaultPrevented || !interactive) {
      return;
    }

    const range = writeClipboard(event, true);
    if (!range) {
      return;
    }

    const newValue = walk.value.slice(0, range.markupStart) + walk.value.slice(range.markupEnd);
    commitEdit(newValue, range.start, range.end, { type: 'cut', nativeEvent: event.nativeEvent });
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    onPaste?.(event);
    if (event.defaultPrevented || !interactive) {
      return;
    }

    const target = event.currentTarget;
    const markup =
      event.clipboardData && getClipboardMarkup(event.clipboardData, target.ownerDocument);
    if (!markup) {
      return;
    }

    const inserted = normalizeNewlines(markup, singleLine);
    const insertedPlainText = getPlainText(inserted, configs);
    const clipboardText = normalizeNewlines(event.clipboardData.getData('text/plain'), singleLine);
    if (insertedPlainText !== clipboardText) {
      return;
    }

    const { start, end } = readLiveSelection(target);
    const range = getMarkupRange(walk, start, end);
    const newValue =
      walk.value.slice(0, range.markupStart) + inserted + walk.value.slice(range.markupEnd);
    if (target.maxLength >= 0 && getPlainText(newValue, configs).length > target.maxLength) {
      return;
    }

    event.preventDefault();
    const caret = mapMarkupIndex(walk, range.markupStart) + insertedPlainText.length;
    commitEdit(newValue, caret, end, { type: 'paste', nativeEvent: event.nativeEvent });
  };

  return { onCopy: handleCopy, onCut: handleCut, onPaste: handlePaste };
}
