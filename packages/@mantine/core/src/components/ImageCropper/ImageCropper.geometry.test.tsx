import { act, fireEvent, within } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { ImageCropper } from './ImageCropper';

const measurements = new WeakMap<Element, () => void>();
const fullImage = 'x 0 px, y 0 px, 320 × 320 px, 1×, 0°';

function measureViewport(viewport: HTMLElement) {
  act(() => {
    measurements.get(viewport)!();
    jest.advanceTimersToNextFrame();
  });
}

function loadImage(viewport: HTMLElement, width = 320, height = 320, currentSrc?: string) {
  const image = within(viewport).getByAltText<HTMLImageElement>(/.*/);
  const src = image.getAttribute('src');
  const dimension = (value: number) => ({
    configurable: true,
    get: () => (image.getAttribute('src') === src ? value : 0),
  });

  Object.defineProperties(image, {
    complete: { configurable: true, get: () => image.getAttribute('src') === src },
    currentSrc: { configurable: true, value: currentSrc ?? image.src },
    naturalWidth: dimension(width),
    naturalHeight: dimension(height),
  });
  fireEvent.load(image);
  return image;
}

function expectNoGeometry(viewport: HTMLElement) {
  expect(viewport).not.toHaveAttribute('aria-describedby');
  expect(screen.queryByText(/^x .+ px, y /)).not.toBeInTheDocument();
}

describe('@mantine/core/ImageCropper viewport description', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(window, 'ResizeObserver').mockImplementation((callback) => ({
      observe(target) {
        const contentRect = new DOMRectReadOnly(0, 0, 320, 320);
        const entry = { target, contentRect } as ResizeObserverEntry;
        measurements.set(target, () => callback([entry], this));
      },
      unobserve: jest.fn(),
      disconnect: jest.fn(),
    }));
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('describes the measured selection as the user pans and zooms without controls', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(<ImageCropper src="photo.png" defaultZoom={2} zoomStep={0.5} />);
    const viewport = screen.getByRole('group', { name: 'Image cropper' });
    loadImage(viewport);
    expectNoGeometry(viewport);

    measureViewport(viewport);
    await user.tab();
    expect(viewport).toHaveFocus();
    expect(viewport).toHaveAccessibleDescription('x 80 px, y 80 px, 160 × 160 px, 2×, 0°');
    await user.keyboard('{ArrowRight}');
    expect(viewport).toHaveAccessibleDescription('x 75 px, y 80 px, 160 × 160 px, 2×, 0°');
    await user.keyboard('{Shift>}{ArrowDown}{/Shift}');
    const selection = 'x 75 px, y 55 px, 160 × 160 px, 2×, 0°';
    expect(viewport).toHaveAccessibleDescription(selection);
    const description = screen.getByText(selection);
    expect(viewport).toHaveAttribute('aria-describedby', description.id);
    expect(description).not.toBeVisible();

    await user.keyboard('--');
    expect(viewport).toHaveAccessibleDescription(fullImage);
  });

  it('reports frame movement, blocked expansion, reset and resizing at 2× in source pixels', () => {
    render(<ImageCropper src="photo.png" resizable withControls zoomStep={1} />);
    const viewport = screen.getByRole('group', { name: 'Image cropper' });
    measureViewport(viewport);
    loadImage(viewport);
    expect(viewport).toHaveAttribute('aria-keyshortcuts', '[ ]');

    fireEvent.keyDown(viewport, { key: '[' });
    expect(viewport).toHaveAccessibleDescription('x 0 px, y 0 px, 310 × 310 px, 1×, 0°');
    fireEvent.keyDown(viewport, { key: 'ArrowRight' });
    fireEvent.keyDown(viewport, { key: 'ArrowDown' });
    const atEdge = 'x 10 px, y 10 px, 310 × 310 px, 1×, 0°';
    expect(viewport).toHaveAccessibleDescription(atEdge);
    fireEvent.keyDown(viewport, { key: ']' });
    expect(viewport).toHaveAccessibleDescription(atEdge);

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(viewport).toHaveAccessibleDescription(fullImage);
    fireEvent.keyDown(viewport, { key: '+' });
    fireEvent.keyDown(viewport, { key: '[' });
    expect(viewport).toHaveAccessibleDescription('x 80 px, y 80 px, 155 × 155 px, 2×, 0°');
  });

  it('changes rotated natural bounds only when the parent accepts the rotation', () => {
    const props = { src: 'landscape.png', withControls: true, onRotationChange: jest.fn() };
    const { rerender } = render(<ImageCropper {...props} rotation={15} />);
    const viewport = screen.getByRole('group', { name: 'Image cropper' });
    measureViewport(viewport);
    loadImage(viewport, 640, 320);
    const original = 'x 113 px, y 0 px, 475 × 475 px, 1×, 15°';
    expect(viewport).toHaveAccessibleDescription(original);

    fireEvent.click(screen.getByRole('button', { name: 'Rotate' }));
    expect(props.onRotationChange).toHaveBeenCalledWith(-75);
    expect(viewport).toHaveAccessibleDescription(original);
    rerender(<ImageCropper {...props} rotation={15} />);
    expect(viewport).toHaveAccessibleDescription(original);
    rerender(<ImageCropper {...props} rotation={-75} />);
    expect(viewport).toHaveAccessibleDescription('x 0 px, y 113 px, 475 × 475 px, 1×, -75°');
  });

  it('clears invalid bounds and recovers when the controlled zoom is valid again', () => {
    const props = { src: 'photo.png', aspectRatio: 2 };
    const { rerender } = render(<ImageCropper {...props} zoom={1} />);
    const viewport = screen.getByRole('group');
    measureViewport(viewport);
    loadImage(viewport);
    expect(viewport).toHaveAccessibleDescription('x 0 px, y 80 px, 320 × 160 px, 1×, 0°');

    rerender(<ImageCropper {...props} zoom={0} />);
    expectNoGeometry(viewport);
    rerender(<ImageCropper {...props} zoom={2} />);
    expect(viewport).toHaveAccessibleDescription('x 80 px, y 120 px, 160 × 80 px, 2×, 0°');
  });

  it.each(['root', 'compound'])('clears stale geometry for a %s image source', (source) => {
    const cropper = (src?: string) =>
      source === 'root' ? (
        <ImageCropper src={src} />
      ) : (
        <ImageCropper>
          <ImageCropper.Viewport>
            <ImageCropper.Image src={src} />
          </ImageCropper.Viewport>
        </ImageCropper>
      );
    const { rerender } = render(cropper('first.png'));
    const viewport = screen.getByRole('group');
    measureViewport(viewport);
    expectNoGeometry(viewport);
    const image = loadImage(viewport);
    expect(viewport).toHaveAccessibleDescription(fullImage);
    fireEvent.error(image);
    expectNoGeometry(viewport);
    fireEvent.load(image);
    expect(viewport).toHaveAccessibleDescription(fullImage);

    rerender(cropper('second.png'));
    expectNoGeometry(viewport);
    loadImage(viewport, 640, 320);
    expect(viewport).toHaveAccessibleDescription('x 160 px, y 0 px, 320 × 320 px, 1×, 0°');
    rerender(cropper());
    expectNoGeometry(viewport);
  });

  it('recognizes an unchanged responsive image without a second load event', () => {
    const onCropChange = jest.fn();
    const cropper = (sizes: string, alternative = 'large.png') => (
      <ImageCropper src="photo.png" defaultZoom={2} onCropChange={onCropChange}>
        <ImageCropper.Viewport>
          <ImageCropper.Image srcSet={`photo.png 1x, ${alternative} 2x`} sizes={sizes} />
        </ImageCropper.Viewport>
      </ImageCropper>
    );
    const { rerender } = render(cropper('320px'));
    const viewport = screen.getByRole('group');
    measureViewport(viewport);
    const image = loadImage(viewport);
    const selection = 'x 80 px, y 80 px, 160 × 160 px, 2×, 0°';
    expect(viewport).toHaveAccessibleDescription(selection);
    onCropChange.mockClear();
    rerender(cropper('400px'));
    act(() => jest.advanceTimersToNextFrame());
    expect(viewport).toHaveAccessibleDescription(selection);
    rerender(cropper('400px', 'other.png'));
    act(() => jest.advanceTimersToNextFrame());
    expect(viewport).toHaveAccessibleDescription(selection);
    expect(onCropChange).not.toHaveBeenCalled();

    Object.defineProperty(image, 'complete', { configurable: true, value: false });
    rerender(cropper('640px'));
    expect(image.naturalWidth).toBe(320);
    expect(image.currentSrc).toBe(image.src);
    expectNoGeometry(viewport);
    act(() => jest.advanceTimersToNextFrame());
    expectNoGeometry(viewport);
    fireEvent(window, new Event('resize'));
    fireEvent.error(image);
    act(() => jest.advanceTimersToNextFrame());
    expectNoGeometry(viewport);
    expect(onCropChange).not.toHaveBeenCalled();
  });

  it('describes only the loaded picture candidate when the fallback src stays the same', () => {
    const cropper = (srcSet?: string) => (
      <ImageCropper src="fallback.png">
        <ImageCropper.Viewport>
          <picture>
            {srcSet && <source srcSet={srcSet} />}
            <ImageCropper.Image />
          </picture>
        </ImageCropper.Viewport>
      </ImageCropper>
    );
    const { rerender } = render(cropper('photo.png'));
    const viewport = screen.getByRole('group');
    measureViewport(viewport);
    const photo = new URL('photo.png', document.baseURI).href;
    const image = loadImage(viewport, 320, 320, photo);
    expect(viewport).toHaveAccessibleDescription(fullImage);

    Object.defineProperty(image, 'complete', { configurable: true, value: false });
    rerender(cropper());
    expectNoGeometry(viewport);
    loadImage(viewport, 640, 320);
    expect(viewport).toHaveAccessibleDescription('x 160 px, y 0 px, 320 × 320 px, 1×, 0°');

    Object.defineProperty(image, 'currentSrc', { configurable: true, value: photo });
    rerender(cropper('photo.png'));
    expectNoGeometry(viewport);
    loadImage(viewport, 320, 320, photo);
    expect(viewport).toHaveAccessibleDescription(fullImage);
  });

  it('preserves themed descriptions and gives direct viewport descriptions priority', () => {
    const cropper = (props: React.ComponentProps<typeof ImageCropper.Viewport> = {}) => (
      <>
        <span id="instructions">Déplacez la photo</span>
        <span id="portrait">Centrez le visage</span>
        <ImageCropper src="photo.png">
          <ImageCropper.Viewport aria-label="Recadrage" {...props}>
            <ImageCropper.Image alt="Portrait de Léa" />
          </ImageCropper.Viewport>
        </ImageCropper>
      </>
    );
    const { rerender } = render(cropper(), {
      components: {
        ImageCropper: ImageCropper.extend({
          defaultProps: { attributes: { viewport: { 'aria-describedby': 'instructions' } } },
        }),
      },
    });
    const viewport = screen.getByRole('group', { name: 'Recadrage' });
    measureViewport(viewport);
    loadImage(viewport);
    expect(viewport).toHaveAccessibleDescription('Déplacez la photo');
    rerender(cropper({ 'aria-describedby': 'portrait' }));
    expect(viewport).toHaveAccessibleDescription('Centrez le visage');
    expect(screen.getByRole('img', { name: 'Portrait de Léa' })).toBeInTheDocument();
    expect(screen.queryByText(fullImage)).not.toBeInTheDocument();
  });

  it.each([
    ['title', 'Photo area'],
    ['aria-description', 'Centre the subject'],
    ['role', 'region'],
  ])('omits the fallback for a viewport with a custom %s', (attribute, value) => {
    render(
      <ImageCropper src="photo.png">
        <ImageCropper.Viewport {...{ [attribute]: value }}>
          <ImageCropper.Image />
        </ImageCropper.Viewport>
      </ImageCropper>
    );
    const viewport = screen.getByRole(attribute === 'role' ? value : 'group');
    measureViewport(viewport);
    loadImage(viewport);
    expect(viewport).toHaveAttribute(attribute, value);
    expectNoGeometry(viewport);
  });

  it('keeps independent descriptions and exact zoom when Tab skips a disabled cropper', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <>
        <ImageCropper src="first.png" disabled zoom={1.04} />
        <ImageCropper src="second.png" defaultZoom={2} />
      </>
    );
    const [disabled, active] = screen.getAllByRole('group', { name: 'Image cropper' });
    measureViewport(disabled);
    measureViewport(active);
    loadImage(disabled);
    loadImage(active);
    expect(disabled.getAttribute('aria-describedby')).not.toBe(
      active.getAttribute('aria-describedby')
    );
    const precise = 'x 6 px, y 6 px, 308 × 308 px, 1.04×, 0°';
    expect(disabled).toHaveAccessibleDescription(precise);
    expect(active).toHaveAccessibleDescription('x 80 px, y 80 px, 160 × 160 px, 2×, 0°');
    await user.tab();
    expect(active).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(active).toHaveAccessibleDescription('x 75 px, y 80 px, 160 × 160 px, 2×, 0°');
    expect(disabled).toHaveAccessibleDescription(precise);
  });
});
