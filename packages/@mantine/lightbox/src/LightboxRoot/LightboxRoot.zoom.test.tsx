import { act, fireEvent } from '@testing-library/react';
import { renderWithAct, screen, userEvent } from '@mantine-tests/core';
import { Lightbox, LightboxProps } from '../Lightbox';

const slides = [
  { src: 'red.jpg', alt: 'Red' },
  { src: 'blue.jpg', alt: 'Blue' },
];
const defaultProps = { opened: true, onClose: jest.fn(), slides, withZoom: true };
const percent = new Intl.NumberFormat(undefined, { style: 'percent', maximumFractionDigits: 6 });

function getZoomCue() {
  const regions = screen
    .getByRole('dialog')
    .querySelectorAll<HTMLElement>('[aria-live="polite"]:not([role="status"])');
  expect(regions).toHaveLength(1);
  return regions[0];
}

describe('@mantine/lightbox/LightboxRoot keyboard zoom feedback', () => {
  it('updates only the zoom cue on Z and neither live region on pan', async () => {
    const onIndexChange = jest.fn();
    await renderWithAct(<Lightbox {...defaultProps} onIndexChange={onIndexChange} />);
    const close = screen.getByRole('button', { name: 'Close' });
    const image = screen.getByRole('img', { name: 'Red' });
    const status = screen.getByRole('status');
    const cue = getZoomCue();
    expect(cue).toBeEmptyDOMElement();
    expect(cue).toHaveAttribute('aria-atomic', 'true');
    expect(cue).toHaveAttribute('aria-relevant', 'additions text');
    expect(cue.closest('[role="status"], [aria-hidden="true"], [inert]')).toBeNull();
    expect(screen.getByRole('region', { name: 'Slides' })).not.toContainElement(cue);
    expect(status).toHaveTextContent(/^Slide 1 of 2: Red$/);

    Object.defineProperties(image, { offsetWidth: { value: 400 }, offsetHeight: { value: 300 } });
    close.focus();
    await userEvent.keyboard('z');
    expect(cue.textContent).toBe(percent.format(2));
    expect(screen.getByRole('status')).toBe(status);
    expect(status).toHaveTextContent(/^Slide 1 of 2: Red$/);
    const centered = image.style.transform;
    const onChange = jest.fn();
    const observer = new MutationObserver(onChange);
    for (const region of [cue, status]) {
      observer.observe(region, { childList: true, characterData: true, subtree: true });
    }

    await userEvent.keyboard('{ArrowRight}');
    expect(image.style.transform).not.toBe(centered);
    await userEvent.keyboard('{ArrowDown}{ArrowUp}{ArrowLeft}');
    observer.disconnect();
    expect(image.style.transform).toBe(centered);
    expect(onChange).not.toHaveBeenCalled();
    expect(cue.textContent).toBe(percent.format(2));

    await userEvent.keyboard('{Shift>}Z{/Shift}');
    expect(getZoomCue()).toBe(cue);
    expect(cue.textContent).toBe(percent.format(1));
    expect(screen.getByRole('status')).toHaveTextContent(/^Slide 1 of 2: Red$/);
    expect(onIndexChange).not.toHaveBeenCalled();
    expect(close).toHaveFocus();

    await userEvent.keyboard('{End}');
    expect(getZoomCue()).toBeEmptyDOMElement();
    expect(screen.getByRole('status')).toHaveTextContent(/^Slide 2 of 2: Blue$/);
  });

  it('ignores modified shortcuts and typing in an image caption', async () => {
    const slide = { ...slides[0], caption: <input aria-label="Notes" /> };
    await renderWithAct(<Lightbox {...defaultProps} slides={[slide]} />);
    screen.getByRole('button', { name: 'Close' }).focus();
    await userEvent.keyboard('{Control>}z{/Control}');
    expect(getZoomCue()).toBeEmptyDOMElement();
    await userEvent.keyboard('z');
    const notes = screen.getByRole('textbox', { name: 'Notes' });
    await userEvent.type(notes, 'z');
    expect(notes).toHaveValue('z');
    expect(getZoomCue().textContent).toBe(percent.format(2));
  });

  it.each([1.5, 1.125, 1.001, 1.00001])('reports the actual zoom capped at %s', async (cap) => {
    const { rerender } = await renderWithAct(<Lightbox {...defaultProps} zoomMaxScale={cap} />);
    await userEvent.keyboard('z');
    expect(screen.getByRole('img', { name: 'Red' }).style.transform).toContain(`scale(${cap})`);
    expect(getZoomCue().textContent).toBe(percent.format(cap));

    await act(async () => rerender(<Lightbox {...defaultProps} zoomMaxScale={3} />));
    expect(getZoomCue().textContent).toBe(percent.format(cap));
    await userEvent.keyboard('z');
    expect(getZoomCue().textContent).toBe(percent.format(1));
  });

  it.each([
    [Math.SQRT2, 1.41421],
    [1 + Number.EPSILON, 1 + Number.EPSILON],
    [2 - Number.EPSILON, 2 - Number.EPSILON],
  ])(
    'keeps the scale %s concise without rounding it to a different endpoint',
    async (cap, expected) => {
      await renderWithAct(<Lightbox {...defaultProps} zoomMaxScale={cap} />);
      await userEvent.keyboard('z');
      expect(getZoomCue().textContent).toBe(
        expected.toLocaleString(undefined, { style: 'percent', maximumSignificantDigits: 17 })
      );
      expect(screen.getByRole('img', { name: 'Red' }).style.transform).toContain(`scale(${cap})`);
    }
  );

  it('publishes only the final scale after batched key repeats', async () => {
    await renderWithAct(<Lightbox {...defaultProps} />);
    const close = screen.getByRole('button', { name: 'Close' });
    const cue = getZoomCue();
    const image = screen.getByRole('img', { name: 'Red' });
    close.focus();
    const press = () => fireEvent.keyDown(close, { key: 'z', repeat: true });
    await act(async () => {
      press();
      press();
    });
    expect(cue).toBeEmptyDOMElement();
    expect(image.style.transform).toContain('scale(1)');
    await act(async () => {
      press();
      press();
      press();
    });
    expect(cue.textContent).toBe(percent.format(2));
    expect(image.style.transform).toContain('scale(2)');
    expect(close).toHaveFocus();
  });

  it('clears feedback on mouse and wheel zoom but reports a keyboard reset', async () => {
    await renderWithAct(<Lightbox {...defaultProps} zoomMaxScale={2} />);
    const image = screen.getByRole('img', { name: 'Red' });
    await userEvent.keyboard('z');
    fireEvent.wheel(image, { deltaY: -120 });
    expect(getZoomCue().textContent).toBe(percent.format(2));
    fireEvent.wheel(image, { deltaY: 120 });
    expect(getZoomCue()).toBeEmptyDOMElement();
    await userEvent.keyboard('z');
    expect(getZoomCue().textContent).toBe(percent.format(1));
    await userEvent.click(image);
    expect(image).toHaveAttribute('data-zoomed');
    expect(getZoomCue()).toBeEmptyDOMElement();
    await userEvent.keyboard('z');
    expect(getZoomCue().textContent).toBe(percent.format(1));
  });

  it('distinguishes activating a custom toolbar action from pressing Z on it', async () => {
    await renderWithAct(
      <Lightbox
        {...defaultProps}
        toolbarItems={({ toggleZoom }) => [
          { key: 'magnify', label: 'Magnify', icon: '+', onClick: toggleZoom },
        ]}
      />
    );
    screen.getByRole('button', { name: 'Magnify' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('img', { name: 'Red' })).toHaveAttribute('data-zoomed');
    expect(getZoomCue()).toBeEmptyDOMElement();
    await userEvent.keyboard('z');
    expect(getZoomCue().textContent).toBe(percent.format(1));
    await userEvent.keyboard(' ');
    expect(getZoomCue()).toBeEmptyDOMElement();
  });

  it('keeps the cue until a controlled slide change is accepted', async () => {
    const onIndexChange = jest.fn();
    const view = (currentIndex: number) => (
      <Lightbox {...defaultProps} currentIndex={currentIndex} onIndexChange={onIndexChange} />
    );
    const { rerender } = await renderWithAct(view(0));
    await userEvent.keyboard('z{End}');
    expect(onIndexChange).toHaveBeenCalledWith(1);
    expect(getZoomCue().textContent).toBe(percent.format(2));
    expect(screen.getByRole('status')).toHaveTextContent(/^Slide 1 of 2: Red$/);

    await act(async () => rerender(view(1)));
    expect(getZoomCue()).toBeEmptyDOMElement();
    expect(screen.getByRole('status')).toHaveTextContent(/^Slide 2 of 2: Blue$/);
  });

  it('forgets the cue when the image source changes at the same index', async () => {
    const view = (src: string) => <Lightbox {...defaultProps} slides={[{ src, alt: 'Red' }]} />;
    const { rerender } = await renderWithAct(view('red.jpg'));
    await userEvent.keyboard('z');
    await act(async () => rerender(view('red.jpg')));
    expect(getZoomCue().textContent).toBe(percent.format(2));
    await act(async () => rerender(view('other.jpg')));
    expect(getZoomCue()).toBeEmptyDOMElement();
    await act(async () => rerender(view('red.jpg')));
    expect(getZoomCue()).toBeEmptyDOMElement();
  });

  it.each<[string, Partial<LightboxProps>]>([
    ['keyboard shortcuts are disabled', { withKeyboardEvents: false }],
    ['zoom is disabled', { withZoom: false }],
    ['the cap is 1', { zoomMaxScale: 1 }],
    ['the active slide is missing', { slides: [] }],
    ['the slide is a video', { slides: [{ type: 'video', src: 'clip.mp4' }] }],
    ['the slide is custom', { slides: [{ type: 'custom', render: () => <p>Details</p> }] }],
    ['children replace the slides', { children: <p>Custom layout</p> }],
  ])('clears and suppresses feedback when %s, without replay on return', async (_, props) => {
    const { rerender } = await renderWithAct(<Lightbox {...defaultProps} />);
    await userEvent.keyboard('z');
    expect(getZoomCue().textContent).toBe(percent.format(2));
    await act(async () => rerender(<Lightbox {...defaultProps} {...props} />));
    expect(screen.getByRole('dialog')).not.toHaveTextContent(/[%٪]/);
    await userEvent.keyboard('z');
    expect(screen.getByRole('dialog')).not.toHaveTextContent(/[%٪]/);
    await act(async () => rerender(<Lightbox {...defaultProps} />));
    expect(getZoomCue()).toBeEmptyDOMElement();
  });

  it('does not replay a cue after closing and reopening a kept-mounted gallery', async () => {
    const view = (opened: boolean) => (
      <Lightbox {...defaultProps} opened={opened} transitionProps={{ keepMounted: true }} />
    );
    const { rerender } = await renderWithAct(view(true));
    await userEvent.keyboard('z');
    expect(getZoomCue().textContent).toBe(percent.format(2));
    await act(async () => rerender(view(false)));
    expect(screen.getByRole('dialog', { hidden: true })).not.toHaveTextContent(/[%٪]/);
    await act(async () => rerender(view(true)));
    expect(getZoomCue()).toBeEmptyDOMElement();
    await userEvent.keyboard('z');
    expect(getZoomCue().textContent).toBe(percent.format(2));
  });
});
