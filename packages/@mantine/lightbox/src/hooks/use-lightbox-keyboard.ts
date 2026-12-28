import { useCallback, useEffect, useRef } from 'react';
import { useForceUpdate, useIsomorphicEffect } from '@mantine/hooks';
import type { LightboxContextValue } from '../lightbox.context';

interface UseLightboxKeyboardInput {
  opened: boolean;
  enabled: boolean;
  /** Text direction of the lightbox, arrow keys follow it the same way the navigation buttons do */
  dir: 'ltr' | 'rtl';
  /** Lightbox content element, keyboard shortcuts inside another layer are left to that layer */
  contentRef: React.RefObject<HTMLElement | null>;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
  onFirst: () => void;
  onLast: () => void;
  onToggleFullscreen?: () => void;
  onToggleThumbnails?: () => void;
  onToggleZoom?: () => void;
  onZoomPan?: (deltaX: number, deltaY: number) => boolean;
}

/** Elements that consume typing wherever they are, including the lightbox chrome */
const TEXT_ENTRY_SELECTOR =
  'input, textarea, select, video, audio, [contenteditable]:not([contenteditable="false"])';

/**
 * Elements that consume arrow keys and letter shortcuts only inside slide content – the
 * lightbox toolbar and navigation are buttons too, and keyboard shortcuts have to keep
 * working while one of them has focus.
 */
const SLIDE_WIDGET_SELECTOR = [
  'button',
  'a[href]',
  '[role="button"]',
  '[role="link"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[role="menuitem"]',
  '[role="option"]',
  '[role="slider"]',
  '[role="spinbutton"]',
  '[role="switch"]',
  '[role="tab"]',
  '[role="textbox"]',
  '[role="combobox"]',
  '[role="listbox"]',
  '[role="menu"]',
  '[role="menubar"]',
  '[role="tablist"]',
  '[role="tree"]',
  '[role="treeitem"]',
  '[role="grid"]',
  '[role="gridcell"]',
].join(', ');

const LAYER_SELECTOR = '[data-mantine-stop-propagation="true"], [aria-modal="true"]';

const ZOOM_PAN_STEP = 50;

function useControlHandoff(opened: boolean, contentRef: UseLightboxKeyboardInput['contentRef']) {
  const controls = useRef(new WeakSet<HTMLButtonElement>());
  const source = useRef<HTMLButtonElement>(null);
  const destination = useRef<React.RefObject<HTMLButtonElement | null>>(null);
  const activatedSlide = useRef<HTMLElement>(null);
  const forceUpdate = useForceUpdate();

  const getHandoffRef = useCallback<LightboxContextValue['getHandoffRef']>(
    (fallback) => (button) => {
      if (button) {
        controls.current.add(button);
        return () => {
          controls.current.delete(button);
          if (source.current === button && button.ownerDocument.activeElement === button) {
            destination.current = fallback;
          }
        };
      }
    },
    []
  );

  const trackKeyTarget = useCallback(
    (target: EventTarget | null) => {
      if (
        target instanceof HTMLButtonElement &&
        controls.current.has(target) &&
        target.ownerDocument.activeElement === target
      ) {
        source.current = target;
        forceUpdate();
      }
    },
    [forceUpdate]
  );

  const trackSlideActivation = (event: React.MouseEvent<HTMLElement>) => {
    const target = event.target;
    if (
      event.detail === 0 &&
      target instanceof Element &&
      target.closest(LAYER_SELECTOR) === contentRef.current
    ) {
      const slide = target.closest<HTMLElement>('[data-lightbox-slide]:not([inert])');
      if (slide?.contains(target.ownerDocument.activeElement)) {
        activatedSlide.current = slide;
        forceUpdate();
      }
    }
  };

  useIsomorphicEffect(() => {
    const button = source.current;
    const slide = activatedSlide.current;
    const dialog = contentRef.current;
    const fallback = destination.current && (destination.current.current ?? dialog);
    source.current = null;
    destination.current = null;
    activatedSlide.current = null;

    if (!opened) {
      return;
    }

    if (
      button &&
      !button.isConnected &&
      fallback?.isConnected &&
      button.ownerDocument.activeElement === button.ownerDocument.body
    ) {
      fallback.focus({ preventScroll: true });
    }

    if (slide?.hasAttribute('inert') && dialog?.contains(slide)) {
      const doc = dialog.ownerDocument;
      const lostFocus = () => doc.activeElement === doc.body || slide.contains(doc.activeElement);
      if (lostFocus()) {
        const targets = dialog.querySelectorAll<HTMLElement>(
          '[data-lightbox-slide]:not([inert]) [data-autofocus]'
        );
        for (const target of targets) {
          if (
            target.matches(':disabled, input[type="hidden"]') ||
            target.closest('[inert], [hidden], [aria-hidden="true"]')
          ) {
            continue;
          }
          target.focus({ preventScroll: true });
          if (!lostFocus()) {
            return;
          }
        }
        dialog.focus({ preventScroll: true });
      }
    }
  });

  return { getHandoffRef, trackKeyTarget, trackSlideActivation };
}

export function useLightboxKeyboard({
  opened,
  enabled,
  dir,
  contentRef,
  onClose,
  onNext,
  onPrev,
  onFirst,
  onLast,
  onToggleFullscreen,
  onToggleThumbnails,
  onToggleZoom,
  onZoomPan,
}: UseLightboxKeyboardInput) {
  const layeredEventRef = useRef<KeyboardEvent | null>(null);
  const { getHandoffRef, trackKeyTarget, trackSlideActivation } = useControlHandoff(
    opened,
    contentRef
  );

  useEffect(() => {
    if (!opened) {
      return undefined;
    }

    const onLeadingArrow = dir === 'rtl' ? onNext : onPrev;
    const onTrailingArrow = dir === 'rtl' ? onPrev : onNext;

    const isInsideOtherLayer = (target: EventTarget | null) => {
      const layer = target instanceof Element ? target.closest(LAYER_SELECTOR) : null;
      return !!layer && layer !== contentRef.current;
    };

    const captureHandler = (event: KeyboardEvent) => {
      if (isInsideOtherLayer(event.target)) {
        layeredEventRef.current = event;
      }
    };

    const handler = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event === layeredEventRef.current ||
        isInsideOtherLayer(event.target)
      ) {
        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (!enabled || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      if (event.target instanceof Element) {
        if (event.target.closest(TEXT_ENTRY_SELECTOR)) {
          return;
        }

        if (
          event.target.closest('[data-lightbox-slide]') &&
          event.target.closest(SLIDE_WIDGET_SELECTOR)
        ) {
          return;
        }
      }

      switch (event.key) {
        case 'ArrowLeft':
          event.preventDefault();
          if (!onZoomPan?.(ZOOM_PAN_STEP, 0)) {
            trackKeyTarget(event.target);
            onLeadingArrow();
          }
          break;
        case 'ArrowRight':
          event.preventDefault();
          if (!onZoomPan?.(-ZOOM_PAN_STEP, 0)) {
            trackKeyTarget(event.target);
            onTrailingArrow();
          }
          break;
        case 'ArrowUp':
          if (onZoomPan?.(0, ZOOM_PAN_STEP)) {
            event.preventDefault();
          }
          break;
        case 'ArrowDown':
          if (onZoomPan?.(0, -ZOOM_PAN_STEP)) {
            event.preventDefault();
          }
          break;
        case 'Home':
          event.preventDefault();
          trackKeyTarget(event.target);
          onFirst();
          break;
        case 'End':
          event.preventDefault();
          trackKeyTarget(event.target);
          onLast();
          break;
        case 'f':
        case 'F':
          if (onToggleFullscreen) {
            event.preventDefault();
            onToggleFullscreen();
          }
          break;
        case 't':
        case 'T':
          if (onToggleThumbnails) {
            event.preventDefault();
            onToggleThumbnails();
          }
          break;
        case 'z':
        case 'Z':
          if (onToggleZoom) {
            event.preventDefault();
            onToggleZoom();
          }
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', captureHandler, true);
    document.addEventListener('keydown', handler);
    return () => {
      window.removeEventListener('keydown', captureHandler, true);
      document.removeEventListener('keydown', handler);
    };
  }, [
    opened,
    enabled,
    dir,
    contentRef,
    onClose,
    onNext,
    onPrev,
    onFirst,
    onLast,
    onToggleFullscreen,
    onToggleThumbnails,
    onToggleZoom,
    onZoomPan,
    trackKeyTarget,
  ]);

  return { getHandoffRef, trackKeyTarget, trackSlideActivation };
}
