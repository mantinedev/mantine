// @ts-nocheck
import { useState } from 'react';
import { act, fireEvent, waitFor } from '@testing-library/react';
import { DirectionProvider } from '@mantine/core';
import { renderWithAct, screen, userEvent } from '@mantine-tests/core';
import { Lightbox } from '../Lightbox';

/**
 * Embla never emits `select` in jsdom – it needs real layout to resolve scroll snaps, so
 * programmatic navigation looks like a no-op and the index reconciliation in LightboxRoot
 * cannot be exercised. These tests swap it for a minimal fake that does emit `select`.
 *
 * Written without type annotations on purpose: `esbuild-jest` runs an extra Babel pass to
 * hoist `jest.mock`, and that pass has no TypeScript preset, so TS-only syntax fails to
 * parse in any file that calls `jest.mock`. `@ts-nocheck` covers the resulting implicit
 * `any`s – this file is a test harness, the component types are checked everywhere else.
 */

// LightboxThumbnails creates a second carousel, so instances are collected and the main
// one is identified by the `watchDrag` option that only LightboxRoot sets.
let mockEmblaInstances = [];

function mockEmblaMain() {
  return mockEmblaInstances.find((instance) => 'watchDrag' in instance.options);
}

function mockEmblaThumbs() {
  return mockEmblaInstances.find((instance) => !('watchDrag' in instance.options));
}

function renderRtl(ui) {
  return renderWithAct(
    <DirectionProvider initialDirection="rtl" detectDirection={false}>
      {ui}
    </DirectionProvider>
  );
}

function mockCreateEmbla(options) {
  const api = {
    selected: options.startIndex ?? 0,
    handlers: {},
    options,
    selectedScrollSnap: () => api.selected,
    scrollTo: (index) => {
      api.selected = index;
      (api.handlers.select || []).forEach((handler) => handler());
    },
    canScrollPrev: () => !!api.options.loop || api.selected > 0,
    canScrollNext: () => !!api.options.loop || api.selected < 2,
    scrollNext: () => api.scrollTo(api.selected + 1),
    scrollPrev: () => api.scrollTo(api.selected - 1),
    on: (event, handler) => {
      api.handlers[event] = [...(api.handlers[event] || []), handler];
    },
    off: (event, handler) => {
      api.handlers[event] = (api.handlers[event] || []).filter((h) => h !== handler);
    },
  };

  return api;
}

jest.mock('embla-carousel-react', () => {
  // The real hook keeps one instance across renders; a fresh object each render would
  // make the component resubscribe constantly and never see the same carousel twice.
  const { useRef } = require('react');

  return {
    __esModule: true,
    default: (options) => {
      const instanceRef = useRef(null);

      if (!instanceRef.current) {
        instanceRef.current = mockCreateEmbla(options);
        mockEmblaInstances.push(instanceRef.current);
      } else {
        instanceRef.current.options = options;
      }

      return [() => {}, instanceRef.current];
    },
  };
});

const slides = [
  { src: 'image1.jpg', alt: 'First image' },
  { src: 'image2.jpg', alt: 'Second image' },
  { src: 'image3.jpg', alt: 'Third image' },
];

const defaultProps = { opened: true, onClose: jest.fn(), slides };
const downloadSlides = [slides[0], { type: 'custom', render: () => <p>Details</p> }];

function ChangingGallery({ beforeRemove, onIndexChange }) {
  const [entries, setEntries] = useState(slides);
  const removeLast = () => setEntries((current) => current.slice(0, -1));

  return (
    <Lightbox.Root
      {...defaultProps}
      slides={entries}
      withThumbnails
      withInitialFocusPlaceholder={false}
      onIndexChange={onIndexChange}
      onKeyDown={(event) => {
        if (event.key === 'PageDown') {
          event.preventDefault();
          beforeRemove?.();
          removeLast();
        }
      }}
    >
      <button type="button" onClick={removeLast}>
        Update collection
      </button>
      <Lightbox.CloseButton />
      <Lightbox.Slides>
        {entries.map((slide, index) => (
          <Lightbox.Slide key={index} slide={slide} index={index} />
        ))}
      </Lightbox.Slides>
      <Lightbox.Navigation />
      <Lightbox.Thumbnails />
    </Lightbox.Root>
  );
}

function ControlledGallery({ accept, ...props }) {
  const [index, setIndex] = useState(0);

  return (
    <Lightbox
      {...defaultProps}
      {...props}
      currentIndex={index}
      onIndexChange={(next) => {
        if (accept(next)) {
          setIndex(next);
        }
      }}
    />
  );
}

beforeEach(() => {
  mockEmblaInstances = [];
});

describe('@mantine/lightbox/LightboxRoot embla integration', () => {
  it('reports an index change once when a thumbnail is clicked', async () => {
    const onIndexChange = jest.fn();
    await renderWithAct(
      <Lightbox {...defaultProps} withThumbnails onIndexChange={onIndexChange} />
    );

    await userEvent.click(screen.getByLabelText('Go to slide 3'));

    expect(mockEmblaMain().selectedScrollSnap()).toBe(2);
    expect(onIndexChange).toHaveBeenCalledTimes(1);
    expect(onIndexChange).toHaveBeenCalledWith(2);
  });

  it('reports an index change once when navigating with the arrows', async () => {
    const onIndexChange = jest.fn();
    await renderWithAct(<Lightbox {...defaultProps} onIndexChange={onIndexChange} />);

    await userEvent.click(screen.getByLabelText('Next slide'));

    expect(onIndexChange).toHaveBeenCalledTimes(1);
    expect(onIndexChange).toHaveBeenCalledWith(1);
  });

  it('does not report an index change when the controlled index is applied', async () => {
    const onIndexChange = jest.fn();
    const { rerender } = await renderWithAct(
      <Lightbox {...defaultProps} currentIndex={0} onIndexChange={onIndexChange} />
    );

    await act(async () => {
      rerender(<Lightbox {...defaultProps} currentIndex={1} onIndexChange={onIndexChange} />);
    });

    expect(mockEmblaMain().selectedScrollSnap()).toBe(1);
    expect(onIndexChange).not.toHaveBeenCalled();
  });

  it('still reports index changes that originate from the carousel', async () => {
    const onIndexChange = jest.fn();
    await renderWithAct(<Lightbox {...defaultProps} onIndexChange={onIndexChange} />);

    // A drag/swipe resolves inside embla and only then notifies subscribers
    await act(async () => {
      mockEmblaMain().scrollTo(2);
    });

    expect(onIndexChange).toHaveBeenCalledTimes(1);
    expect(onIndexChange).toHaveBeenCalledWith(2);
  });

  it('recovers when a controlled parent rejects the index change', async () => {
    const onIndexChange = jest.fn();
    await renderWithAct(
      <Lightbox {...defaultProps} withThumbnails currentIndex={0} onIndexChange={onIndexChange} />
    );

    await userEvent.click(screen.getByLabelText('Go to slide 3'));
    expect(onIndexChange).toHaveBeenCalledTimes(1);
    expect(onIndexChange).toHaveBeenCalledWith(2);

    onIndexChange.mockClear();

    // The same request must not be swallowed the second time round
    await userEvent.click(screen.getByLabelText('Go to slide 3'));
    expect(onIndexChange).toHaveBeenCalledTimes(1);
    expect(onIndexChange).toHaveBeenCalledWith(2);
  });

  it('retries a rejected keyboard Next from the accepted slide', async () => {
    const accept = jest.fn(() => true).mockReturnValueOnce(false);
    await renderWithAct(<ControlledGallery accept={accept} />);
    const next = screen.getByLabelText('Next slide');
    const previous = screen.getByLabelText('Previous slide');
    const status = screen.getByRole('status');

    next.focus();
    await userEvent.keyboard(' ');
    expect(next).toHaveFocus();
    expect(status).toHaveTextContent('Slide 1 of 3: First image');
    expect(previous).toHaveAttribute('aria-disabled', 'true');
    expect(previous).toHaveAttribute('data-inactive');
    expect(mockEmblaMain().selectedScrollSnap()).toBe(0);

    await userEvent.tab({ shift: true });
    expect(previous).toHaveFocus();
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(next).toHaveFocus();
    expect(status).toHaveTextContent('Slide 2 of 3: Second image');
    expect(previous).not.toHaveAttribute('aria-disabled');
    expect(mockEmblaMain().selectedScrollSnap()).toBe(1);

    await userEvent.tab({ shift: true });
    await userEvent.keyboard(' ');
    expect(previous).toHaveFocus();
    expect(status).toHaveTextContent('Slide 1 of 3: First image');
    expect(accept.mock.calls).toEqual([[1], [1], [0]]);
  });

  it('retries from the accepted slide when switching from a shortcut to a navigation button', async () => {
    const accept = jest.fn(() => true).mockReturnValueOnce(false);
    await renderWithAct(<ControlledGallery accept={accept} />);
    const next = screen.getByLabelText('Next slide');
    next.focus();
    await userEvent.keyboard('{ArrowRight}{Enter}');
    expect(accept.mock.calls).toEqual([[1], [1]]);
    expect(screen.getByRole('status')).toHaveTextContent('Slide 2 of 3: Second image');
    expect(next).toHaveFocus();
    expect(next).not.toHaveAttribute('aria-disabled');
  });

  it('retries a navigation button activated without moving keyboard focus to it', async () => {
    const accept = jest.fn(() => true).mockReturnValueOnce(false);
    await renderWithAct(<ControlledGallery accept={accept} />);
    const close = screen.getByLabelText('Close');
    const next = screen.getByLabelText('Next slide');
    close.focus();
    fireEvent.click(next, { detail: 0 });
    expect(mockEmblaMain().selectedScrollSnap()).toBe(0);
    fireEvent.click(next, { detail: 0 });
    expect(accept.mock.calls).toEqual([[1], [1]]);
    expect(close).toHaveFocus();
  });

  it('does not request another slide from an unavailable navigation button', async () => {
    const accept = jest.fn();
    await renderWithAct(<ControlledGallery accept={accept} />);
    const previous = screen.getByLabelText('Previous slide');
    previous.focus();
    expect(previous).toHaveAttribute('aria-disabled', 'true');
    await userEvent.keyboard('{Enter}');
    expect(accept).not.toHaveBeenCalled();
    expect(previous).toHaveFocus();
  });

  it('hands focus to the surviving thumbnail when the caller removes the focused slide', async () => {
    const onIndexChange = jest.fn();
    await renderWithAct(<ChangingGallery onIndexChange={onIndexChange} />);
    const update = screen.getByText('Update collection');
    await waitFor(() => expect(update).toHaveFocus());
    const third = screen.getByLabelText('Go to slide 3');
    const second = screen.getByLabelText('Go to slide 2');

    third.focus();
    await userEvent.keyboard(' ');
    expect(third).toHaveAttribute('aria-current', 'true');
    await userEvent.keyboard('{PageDown}');
    expect(third).not.toBeInTheDocument();
    expect(second).toHaveFocus();
    expect(second).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Slide 2 of 2: Second image');
    expect(onIndexChange.mock.calls).toEqual([[2], [1]]);

    await userEvent.tab();
    expect(update).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(second).toHaveFocus();
  });

  it('leaves focus where the caller put it before removing a thumbnail', async () => {
    const beforeRemove = () => screen.getByLabelText('Close').focus();
    await renderWithAct(<ChangingGallery beforeRemove={beforeRemove} />);
    const third = screen.getByLabelText('Go to slide 3');
    third.focus();
    await userEvent.keyboard(' {PageDown}');

    expect(third).not.toBeInTheDocument();
    expect(screen.getByLabelText('Close')).toHaveFocus();
  });

  it('keeps focus inside the dialog when the last thumbnail is removed', async () => {
    await renderWithAct(<ChangingGallery />);
    const dialog = screen.getByRole('dialog');
    const update = screen.getByText('Update collection');
    await waitFor(() => expect(update).toHaveFocus());

    screen.getByLabelText('Go to slide 3').focus();
    await userEvent.keyboard(' {PageDown}{PageDown}{PageDown}');
    expect(screen.queryByLabelText('Go to slide 1')).not.toBeInTheDocument();
    expect(dialog).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(screen.getByLabelText('Close')).toHaveFocus();
    await userEvent.tab();
    expect(update).toHaveFocus();
  });

  it('respects a caller focus change when no thumbnail survives', async () => {
    const beforeRemove = () => {
      if (!screen.queryByLabelText('Go to slide 2')) {
        screen.getByLabelText('Close').focus();
      }
    };
    await renderWithAct(<ChangingGallery beforeRemove={beforeRemove} />);
    await waitFor(() => expect(screen.getByText('Update collection')).toHaveFocus());
    screen.getByLabelText('Go to slide 3').focus();
    await userEvent.keyboard(' {PageDown}{PageDown}{PageDown}');
    expect(screen.queryByLabelText('Go to slide 1')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Close')).toHaveFocus();
  });

  it('does not apply an earlier thumbnail key to a later pointer removal', async () => {
    await renderWithAct(<ChangingGallery />);
    const third = screen.getByLabelText('Go to slide 3');
    third.focus();
    await userEvent.keyboard(' {End}');
    expect(third).toHaveFocus();

    fireEvent.click(screen.getByText('Update collection'), { detail: 1 });
    expect(third).not.toBeInTheDocument();
    expect(screen.getByLabelText('Go to slide 2')).not.toHaveFocus();
  });

  it('announces the surviving slide without clearing the status between positions', async () => {
    const updates = [];
    const onIndexChange = (index) => updates.push([index, screen.getByRole('status').textContent]);
    await renderWithAct(<ChangingGallery onIndexChange={onIndexChange} />);
    await waitFor(() => expect(screen.getByText('Update collection')).toHaveFocus());
    await userEvent.keyboard('{End}');
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Slide 3 of 3: Third image');

    updates.length = 0;
    await userEvent.keyboard('{PageDown}{Enter}{Enter}');
    expect(updates).toEqual([
      [1, 'Slide 2 of 2: Second image'],
      [0, 'Slide 1 of 1: First image'],
    ]);
    expect(status).toBeEmptyDOMElement();
  });

  it('only announces a position when the controlled slide exists', async () => {
    const onIndexChange = jest.fn();
    const view = (entries) => (
      <Lightbox
        {...defaultProps}
        slides={entries}
        currentIndex={2}
        onIndexChange={onIndexChange}
        labels={{ slideLabel: (index, total) => `Image ${index}/${total}` }}
      />
    );
    const { rerender } = await renderWithAct(view(slides));
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Image 3/3: Third image');

    await act(async () => rerender(view(slides.slice(0, 2))));
    expect(status).toBeEmptyDOMElement();
    expect(onIndexChange.mock.calls).toEqual([[1]]);

    await act(async () => rerender(view(slides)));
    expect(status).toHaveTextContent('Image 3/3: Third image');
    expect(onIndexChange.mock.calls).toEqual([[1]]);
  });

  it('does not re-run the clamp on unrelated re-renders', async () => {
    const onIndexChange = jest.fn();
    const { rerender } = await renderWithAct(
      <Lightbox {...defaultProps} currentIndex={2} onIndexChange={onIndexChange} />
    );

    // Out-of-range index that the parent never accepts
    await act(async () => {
      rerender(
        <Lightbox
          {...defaultProps}
          slides={slides.slice(0, 2)}
          currentIndex={2}
          onIndexChange={onIndexChange}
        />
      );
    });

    const callsAfterClamp = onIndexChange.mock.calls.length;
    expect(onIndexChange).toHaveBeenCalledWith(1);

    // Re-rendering with a brand new onIndexChange identity must not clamp again
    await act(async () => {
      rerender(
        <Lightbox
          {...defaultProps}
          slides={slides.slice(0, 2)}
          currentIndex={2}
          onIndexChange={onIndexChange}
        />
      );
    });

    expect(onIndexChange.mock.calls.length).toBe(callsAfterClamp);
  });

  it('does not let emblaOptions override the managed options', async () => {
    await renderWithAct(
      <Lightbox
        {...defaultProps}
        loop={false}
        currentIndex={1}
        emblaOptions={{ loop: true, startIndex: 5, align: 'start' }}
      />
    );

    expect(mockEmblaMain().options.loop).toBe(false);
    expect(mockEmblaMain().options.startIndex).toBe(1);
    // Options the component does not manage are still forwarded
    expect(mockEmblaMain().options.align).toBe('start');
  });

  it('passes the ltr direction to both carousels by default', async () => {
    await renderWithAct(<Lightbox {...defaultProps} withThumbnails />);

    expect(mockEmblaMain().options.direction).toBe('ltr');
    expect(mockEmblaThumbs().options.direction).toBe('ltr');
  });

  it('passes the rtl direction to both carousels', async () => {
    // Without this embla computes ltr snaps while the CSS lays the slides out rtl, so
    // dragging and prev/next resolve the wrong slide
    await renderRtl(<Lightbox {...defaultProps} withThumbnails />);

    expect(mockEmblaMain().options.direction).toBe('rtl');
    expect(mockEmblaThumbs().options.direction).toBe('rtl');
  });

  it('lets emblaOptions override the resolved direction', async () => {
    await renderRtl(<Lightbox {...defaultProps} emblaOptions={{ direction: 'ltr' }} />);
    expect(mockEmblaMain().options.direction).toBe('ltr');
  });

  it('mirrors the navigation chevrons in rtl', async () => {
    const getChevronPoints = (label) =>
      screen.getByLabelText(label).querySelector('polyline').getAttribute('points');

    const { unmount } = await renderWithAct(<Lightbox {...defaultProps} />);
    const ltrPrev = getChevronPoints('Previous slide');
    const ltrNext = getChevronPoints('Next slide');
    expect(ltrPrev).not.toBe(ltrNext);
    unmount();

    mockEmblaInstances = [];
    await renderRtl(<Lightbox {...defaultProps} />);

    expect(getChevronPoints('Previous slide')).toBe(ltrNext);
    expect(getChevronPoints('Next slide')).toBe(ltrPrev);
  });

  it('calls a user-supplied watchDrag callback', async () => {
    const watchDrag = jest.fn(() => true);
    await renderWithAct(<Lightbox {...defaultProps} emblaOptions={{ watchDrag }} />);

    expect(mockEmblaMain().options.watchDrag(mockEmblaMain(), new Event('pointerdown'))).toBe(true);
    expect(watchDrag).toHaveBeenCalledTimes(1);
  });

  it('respects watchDrag: false from emblaOptions', async () => {
    await renderWithAct(<Lightbox {...defaultProps} emblaOptions={{ watchDrag: false }} />);
    expect(mockEmblaMain().options.watchDrag(mockEmblaMain(), new Event('pointerdown'))).toBe(
      false
    );
  });

  it('enables dragging by default', async () => {
    await renderWithAct(<Lightbox {...defaultProps} />);
    expect(mockEmblaMain().options.watchDrag(mockEmblaMain(), new Event('pointerdown'))).toBe(true);
  });

  it('does not intercept arrow keys while a control inside a slide is focused', async () => {
    const onIndexChange = jest.fn();
    const customSlides = [
      { type: 'custom', render: () => <button type="button">Inner</button> },
      { src: 'image2.jpg', alt: 'Second image' },
    ];

    await renderWithAct(
      <Lightbox {...defaultProps} slides={customSlides} onIndexChange={onIndexChange} />
    );

    screen.getByRole('button', { name: 'Inner' }).focus();
    await userEvent.keyboard('{ArrowRight}');

    expect(onIndexChange).not.toHaveBeenCalled();
  });

  it('still handles arrow keys while a lightbox toolbar button is focused', async () => {
    const onIndexChange = jest.fn();
    await renderWithAct(<Lightbox {...defaultProps} onIndexChange={onIndexChange} />);

    screen.getByLabelText('Next slide').focus();
    await userEvent.keyboard('{ArrowRight}');

    expect(onIndexChange).toHaveBeenCalledWith(1);
  });

  it('leaves navigation and thumbnail shortcuts to the dialog above the gallery', async () => {
    const onIndexChange = jest.fn();
    await renderWithAct(
      <>
        <Lightbox
          {...defaultProps}
          withThumbnails
          withInitialFocusPlaceholder={false}
          onIndexChange={onIndexChange}
        />
        <div role="dialog" aria-modal="true" aria-label="Details">
          <button type="button">Done</button>
        </div>
      </>
    );
    const done = screen.getByRole('button', { name: 'Done' });
    await waitFor(() => expect(screen.getByLabelText('Hide thumbnails')).toHaveFocus());
    done.focus();
    await userEvent.keyboard('{ArrowRight}{End}t');
    expect(done).toHaveFocus();
    expect(onIndexChange).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Hide thumbnails')).toHaveAttribute('aria-expanded', 'true');
  });

  it('leaves the key with a layer that clears its marker before the event bubbles', async () => {
    const onIndexChange = jest.fn();
    await renderWithAct(
      <Lightbox.Root {...defaultProps} onIndexChange={onIndexChange}>
        <button type="button" data-mantine-stop-propagation="true">
          Dropdown target
        </button>
      </Lightbox.Root>
    );
    const target = screen.getByRole('button', { name: 'Dropdown target' });
    target.addEventListener('keydown', () =>
      target.removeAttribute('data-mantine-stop-propagation')
    );
    expect(fireEvent.keyDown(target, { key: 'ArrowRight' })).toBe(true);
    expect(onIndexChange).not.toHaveBeenCalled();
    expect(fireEvent.keyDown(target, { key: 'ArrowRight' })).toBe(false);
    expect(onIndexChange.mock.calls).toEqual([[1]]);
  });

  it('only references a mounted thumbnail strip when transitions are disabled', async () => {
    await renderWithAct(<Lightbox {...defaultProps} withThumbnails transitionDuration={0} />);
    const toggle = screen.getByLabelText('Hide thumbnails');
    const id = toggle.getAttribute('aria-controls');
    toggle.focus();
    await userEvent.keyboard(' ');
    expect(toggle).toHaveFocus();
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(document.getElementById(id)).toBeNull();
    expect(toggle).not.toHaveAttribute('aria-controls');

    await userEvent.keyboard('{Enter}');
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(toggle).toHaveAttribute('aria-controls', id);
    expect(document.getElementById(id)).toContainElement(screen.getByLabelText('Go to slide 1'));
  });

  function Editor({ autoFocus = true, onEdit, beforeField, extraControl }) {
    const [index, setIndex] = useState(0);
    const entries = [
      {
        type: 'custom',
        render: () => (
          <>
            <button
              data-autofocus
              type="button"
              onClick={() => {
                onEdit?.();
                setIndex(1);
              }}
            >
              Edit entry
            </button>
            {extraControl}
          </>
        ),
      },
      {
        type: 'custom',
        render: () => (
          <>
            {beforeField}
            <input data-autofocus={autoFocus || undefined} aria-label="Field note" />
          </>
        ),
      },
    ];
    return (
      <Lightbox
        {...defaultProps}
        withInitialFocusPlaceholder={false}
        slides={entries}
        currentIndex={index}
      />
    );
  }

  it('hands focus to the next slide after keyboard activation makes the old button inert', async () => {
    await renderWithAct(<Editor />);
    const edit = screen.getByRole('button', { name: 'Edit entry' });
    await waitFor(() => expect(edit).toHaveFocus());
    await userEvent.keyboard(' ');
    expect(edit.closest('[data-lightbox-slide]')).toHaveAttribute('inert');
    expect(screen.getByLabelText('Field note')).toHaveFocus();
  });

  it('falls back to the dialog when the newly activated slide has no focus target', async () => {
    await renderWithAct(<Editor autoFocus={false} />);
    await waitFor(() => expect(screen.getByText('Edit entry')).toHaveFocus());
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('dialog')).toHaveFocus();
  });

  it('skips unavailable autofocus targets and focuses the first usable target', async () => {
    await renderWithAct(
      <Editor
        beforeField={
          <>
            <input disabled data-autofocus />
            <div aria-hidden="true">
              <input data-autofocus tabIndex={-1} />
            </div>
            <div inert>
              <input data-autofocus />
            </div>
            <input hidden data-autofocus />
            <div data-autofocus />
          </>
        }
      />
    );
    await waitFor(() => expect(screen.getByText('Edit entry')).toHaveFocus());
    await userEvent.keyboard('{Enter}');
    expect(screen.getByLabelText('Field note')).toHaveFocus();
  });

  it('does not move focus into a slide target hidden from assistive technology', async () => {
    await renderWithAct(
      <Editor
        autoFocus={false}
        beforeField={<input data-autofocus aria-hidden="true" tabIndex={-1} />}
      />
    );
    await waitFor(() => expect(screen.getByText('Edit entry')).toHaveFocus());
    await userEvent.keyboard(' ');
    expect(screen.getByRole('dialog')).toHaveFocus();
  });

  it('hands off focus after an action delegated within the outgoing slide', async () => {
    await renderWithAct(<Editor extraControl={<button type="button">Other action</button>} />);
    const edit = screen.getByText('Edit entry');
    await waitFor(() => expect(edit).toHaveFocus());
    screen.getByText('Other action').focus();
    fireEvent.click(edit, { detail: 0 });
    expect(screen.getByLabelText('Field note')).toHaveFocus();
  });

  it('respects caller focus when a custom action changes the active slide', async () => {
    await renderWithAct(<Editor onEdit={() => screen.getByLabelText('Close').focus()} />);
    await waitFor(() => expect(screen.getByText('Edit entry')).toHaveFocus());
    await userEvent.keyboard('{Enter}');
    expect(screen.getByLabelText('Close')).toHaveFocus();
  });

  it('does not autofocus a custom slide after a pointer click', async () => {
    await renderWithAct(<Editor />);
    const edit = screen.getByText('Edit entry');
    await waitFor(() => expect(edit).toHaveFocus());
    await userEvent.click(edit);
    expect(edit.closest('[data-lightbox-slide]')).toHaveAttribute('inert');
    expect(screen.getByLabelText('Field note')).not.toHaveFocus();
    expect(screen.getByRole('dialog')).not.toHaveFocus();
  });

  it('moves focus to the adjacent Close when a shortcut removes Download', async () => {
    await renderWithAct(
      <Lightbox
        {...defaultProps}
        withDownload
        slides={downloadSlides}
        withInitialFocusPlaceholder={false}
        labels={{ downloadLabel: 'Save', closeLabel: 'Dismiss' }}
      />
    );
    const download = screen.getByLabelText('Save');
    const close = screen.getByLabelText('Dismiss');
    await waitFor(() => expect(download).toHaveFocus());
    await userEvent.keyboard('{ArrowRight}');

    expect(download).not.toBeInTheDocument();
    expect(close).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(screen.getByLabelText('Next slide')).toHaveFocus();
    await userEvent.tab();
    expect(close).toHaveFocus();
  });

  it('keeps Download on rejection and respects a caller focus redirect on retry', async () => {
    const accept = jest.fn(() => {
      screen.getByLabelText('Previous slide').focus();
      return true;
    });
    accept.mockReturnValueOnce(false);
    await renderWithAct(<ControlledGallery accept={accept} withDownload slides={downloadSlides} />);

    const download = screen.getByLabelText('Download');
    download.focus();
    await userEvent.keyboard('{End}');
    expect(download).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(download).not.toBeInTheDocument();
    expect(screen.getByLabelText('Previous slide')).toHaveFocus();
    expect(accept.mock.calls).toEqual([[1], [1]]);
  });

  it('keeps focus on Close while clamping the index after deleting the last image', async () => {
    function RemovableImages() {
      const [entries, setEntries] = useState(slides);
      return (
        <Lightbox
          {...defaultProps}
          withDownload
          slides={entries}
          onKeyDown={(event) => {
            if (event.key === 'Delete') {
              setEntries(slides.slice(0, -1));
            }
          }}
        />
      );
    }

    await renderWithAct(<RemovableImages />);
    screen.getByLabelText('Download').focus();
    await userEvent.keyboard('{End}');
    expect(screen.getByRole('status')).toHaveTextContent('Slide 3 of 3');
    await userEvent.keyboard('{Delete}');
    expect(screen.getByRole('status')).toHaveTextContent('Slide 2 of 2');
    expect(screen.getByLabelText('Close')).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(screen.getByLabelText('Download')).toHaveFocus();
  });

  it('preserves focus assigned by the incoming slide during the removal commit', async () => {
    const custom = {
      type: 'custom',
      render: ({ active }) =>
        active ? <input aria-label="Notes" ref={(input) => input?.focus()} /> : null,
    };
    await renderWithAct(<Lightbox {...defaultProps} withDownload slides={[slides[0], custom]} />);
    screen.getByLabelText('Download').focus();
    await userEvent.keyboard('{ArrowRight}');

    expect(screen.queryByLabelText('Download')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Notes')).toHaveFocus();
  });

  it('skips the handoff when the same key closes a kept-mounted gallery', async () => {
    function ClosingGallery() {
      const [opened, setOpened] = useState(true);
      return (
        <Lightbox
          {...defaultProps}
          opened={opened}
          withDownload
          slides={downloadSlides}
          transitionProps={{ duration: 0, keepMounted: true }}
          onIndexChange={() => setOpened(false)}
        />
      );
    }

    await renderWithAct(<ClosingGallery />);
    const onFocus = jest.fn();
    screen.getByLabelText('Close').addEventListener('focus', onFocus);
    screen.getByLabelText('Download').focus();
    await userEvent.keyboard('{ArrowRight}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Download')).not.toBeInTheDocument();
    expect(onFocus).not.toHaveBeenCalled();
  });

  it('does not hand off focus on a pointer move after a no-op shortcut on Download', async () => {
    await renderWithAct(<Lightbox {...defaultProps} withDownload slides={downloadSlides} />);
    const download = screen.getByLabelText('Download');
    download.focus();
    await userEvent.keyboard('{Home}');
    expect(download).toHaveFocus();

    fireEvent.click(screen.getByLabelText('Next slide'), { detail: 1 });
    expect(download).not.toBeInTheDocument();
    expect(screen.getByLabelText('Close')).not.toHaveFocus();
  });

  it('follows the reading direction for arrow keys in RTL', async () => {
    const onIndexChange = jest.fn();

    await renderWithAct(
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <Lightbox {...defaultProps} currentIndex={1} onIndexChange={onIndexChange} />
      </DirectionProvider>
    );

    // Slides advance leftwards in RTL, matching the mirrored navigation chevrons - in LTR
    // this same key would move to slide 0
    await userEvent.keyboard('{ArrowLeft}');
    expect(onIndexChange).toHaveBeenLastCalledWith(2);

    // ...and the right arrow goes back
    await userEvent.keyboard('{ArrowRight}');
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
  });

  it('keeps loop and startIndex managed but honors watchDrag inside emblaOptions breakpoints', async () => {
    const breakpointWatchDrag = jest.fn(() => true);

    await renderWithAct(
      <Lightbox
        {...defaultProps}
        loop
        emblaOptions={{
          breakpoints: {
            '(min-width: 768px)': {
              loop: false,
              startIndex: 2,
              watchDrag: breakpointWatchDrag,
              align: 'center',
            },
          },
        }}
      />
    );

    const breakpoint = mockEmblaMain().options.breakpoints['(min-width: 768px)'];

    expect(breakpoint).not.toHaveProperty('loop');
    expect(breakpoint).not.toHaveProperty('startIndex');
    expect(breakpoint.align).toBe('center');
    expect(typeof breakpoint.watchDrag).toBe('function');

    expect(breakpoint.watchDrag({}, {})).toBe(true);
    expect(breakpointWatchDrag).toHaveBeenCalled();
  });

  it('goes to the first and last slide with Home and End', async () => {
    const onIndexChange = jest.fn();
    await renderWithAct(
      <Lightbox {...defaultProps} currentIndex={1} onIndexChange={onIndexChange} />
    );

    await userEvent.keyboard('{End}');
    expect(onIndexChange).toHaveBeenLastCalledWith(2);

    await userEvent.keyboard('{Home}');
    expect(onIndexChange).toHaveBeenLastCalledWith(0);
  });

  it('goes to the first and last slide with Home and End when loop is enabled', async () => {
    await renderWithAct(<Lightbox {...defaultProps} loop />);

    await userEvent.keyboard('{End}');
    expect(mockEmblaMain().selectedScrollSnap()).toBe(2);

    await userEvent.keyboard('{Home}');
    expect(mockEmblaMain().selectedScrollSnap()).toBe(0);
  });

  it('does not zoom a video slide, so arrow keys keep navigating', async () => {
    const onIndexChange = jest.fn();
    const mixedSlides = [
      { type: 'video', src: 'video.mp4', label: 'Video' },
      { src: 'image2.jpg', alt: 'Second image' },
    ];

    await renderWithAct(
      <Lightbox {...defaultProps} slides={mixedSlides} withZoom onIndexChange={onIndexChange} />
    );

    await userEvent.keyboard('z');
    await userEvent.keyboard('{ArrowRight}');

    expect(onIndexChange).toHaveBeenLastCalledWith(1);
  });

  it('does not zoom when zoomMaxScale is not greater than 1', async () => {
    const onIndexChange = jest.fn();
    await renderWithAct(
      <Lightbox {...defaultProps} withZoom zoomMaxScale={1} onIndexChange={onIndexChange} />
    );

    await userEvent.keyboard('z');
    expect(screen.getByAltText('First image')).not.toHaveAttribute('data-zoomed');

    await userEvent.keyboard('{ArrowRight}');
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
  });

  it('zooms image slides with Z and resets the zoom when the slide changes', async () => {
    await renderWithAct(<Lightbox {...defaultProps} withZoom />);

    await userEvent.keyboard('z');
    expect(screen.getByAltText('First image')).toHaveAttribute('data-zoomed');

    await userEvent.click(screen.getByLabelText('Next slide'));
    expect(screen.getByAltText('First image')).not.toHaveAttribute('data-zoomed');
    expect(screen.getByAltText('Second image')).not.toHaveAttribute('data-zoomed');
  });

  it('keeps an inactive navigation button focusable so Tab stays inside the dialog', async () => {
    await renderWithAct(<Lightbox {...defaultProps} currentIndex={1} />);

    const next = screen.getByLabelText('Next slide');
    next.focus();
    await userEvent.click(next);

    expect(next).toHaveAttribute('aria-disabled', 'true');
    expect(next).toHaveAttribute('tabindex', '0');
    expect(next).toHaveFocus();

    await userEvent.tab();
    expect(screen.getByRole('dialog')).toContainElement(document.activeElement);
  });
});
