import { renderWithAct, screen, userEvent } from '@mantine-tests/core';
import { LightboxSlideData } from '../lightbox.types';
import { LightboxWrapper } from '../test-utils';
import { LightboxThumbnails } from './LightboxThumbnails';

describe('@mantine/lightbox/LightboxThumbnails', () => {
  it('renders thumbnails when withThumbnails is true', async () => {
    await renderWithAct(
      <LightboxWrapper withThumbnails>
        <LightboxThumbnails />
      </LightboxWrapper>
    );
    expect(screen.getByLabelText('Go to slide 1')).toBeInTheDocument();
    expect(screen.getByLabelText('Go to slide 2')).toBeInTheDocument();
    expect(screen.getByLabelText('Go to slide 3')).toBeInTheDocument();
  });

  it('does not render when withThumbnails is false', async () => {
    await renderWithAct(
      <LightboxWrapper withThumbnails={false}>
        <LightboxThumbnails />
      </LightboxWrapper>
    );
    expect(screen.queryByLabelText('Go to slide 1')).not.toBeInTheDocument();
  });

  it('marks active thumbnail with data-active', async () => {
    await renderWithAct(
      <LightboxWrapper withThumbnails currentIndex={1}>
        <LightboxThumbnails />
      </LightboxWrapper>
    );
    expect(screen.getByLabelText('Go to slide 1')).not.toHaveAttribute('data-active');
    expect(screen.getByLabelText('Go to slide 2')).toHaveAttribute('data-active');
    expect(screen.getByLabelText('Go to slide 3')).not.toHaveAttribute('data-active');
  });

  it('sets aria-current on active thumbnail', async () => {
    await renderWithAct(
      <LightboxWrapper withThumbnails currentIndex={0}>
        <LightboxThumbnails />
      </LightboxWrapper>
    );
    expect(screen.getByLabelText('Go to slide 1')).toHaveAttribute('aria-current', 'true');
    expect(screen.getByLabelText('Go to slide 2')).not.toHaveAttribute('aria-current');
  });

  it('describes the destination image when the focused thumbnail changes slides', async () => {
    const red = { src: 'red.jpg', alt: 'Red circle' };
    const blue = { src: 'blue.jpg', alt: 'Blue circle' };
    const green = { src: 'green.jpg', alt: 'Green circle' };
    const view = (slides: LightboxSlideData[]) => (
      <LightboxWrapper slides={slides} withThumbnails>
        <LightboxThumbnails />
      </LightboxWrapper>
    );
    const { rerender } = await renderWithAct(view([red, blue, green]));
    const thumbnail = screen.getByRole('button', { name: 'Go to slide 3' });
    thumbnail.focus();
    expect(thumbnail).toHaveAccessibleDescription('Green circle');
    expect(thumbnail.querySelector('img')).toHaveAttribute('alt', '');
    await userEvent.keyboard(' ');
    expect(thumbnail).toHaveAttribute('aria-current', 'true');
    expect(thumbnail).toHaveAccessibleDescription('Green circle');

    rerender(view([green, red, blue]));
    expect(thumbnail).toHaveFocus();
    expect(thumbnail).toHaveAccessibleName('Go to slide 3');
    expect(thumbnail).toHaveAccessibleDescription('Blue circle');

    rerender(view([green, red, { src: 'blue.jpg', alt: ' ', caption: 'Caption' }]));
    expect(thumbnail).not.toHaveAttribute('aria-description');
  });

  it('only uses the original image for a default thumbnail description', async () => {
    const image = { src: 'red.jpg', alt: 'Red circle' };
    const slides: LightboxSlideData[] = [
      image,
      { ...image, thumbSrc: 'preview.jpg' },
      { ...image, renderThumb: () => 'Custom' },
      { type: 'video', src: 'demo.mp4', poster: 'still.jpg', label: 'Demo' },
      { ...image, alt: ' Go to  slide 5 ' },
    ];
    const { rerender } = await renderWithAct(
      <LightboxWrapper withThumbnails slides={slides}>
        <LightboxThumbnails />
      </LightboxWrapper>
    );
    expect(screen.getByLabelText('Go to slide 1')).toHaveAccessibleDescription('Red circle');
    for (const index of [2, 3, 4, 5]) {
      expect(screen.getByLabelText(`Go to slide ${index}`)).not.toHaveAttribute('aria-description');
    }

    rerender(
      <LightboxWrapper
        withThumbnails
        slides={slides}
        labels={{ thumbnailLabel: (index) => `Photo ${index}` }}
      >
        <LightboxThumbnails />
      </LightboxWrapper>
    );
    expect(screen.getByLabelText('Photo 1')).not.toHaveAttribute('aria-description');
  });

  it('preserves thumbnail help and restores the image description when help is removed', async () => {
    const view = (title?: string) => (
      <LightboxWrapper
        withThumbnails
        slides={[{ src: 'red.jpg', alt: 'Red circle' }]}
        attributes={{ thumbnail: { title } }}
      >
        <LightboxThumbnails />
      </LightboxWrapper>
    );
    const { rerender } = await renderWithAct(view('Choose a color'));
    const thumbnail = screen.getByLabelText('Go to slide 1');
    expect(thumbnail).toHaveAccessibleDescription('Choose a color');
    expect(thumbnail).not.toHaveAttribute('aria-description');
    rerender(view());
    expect(thumbnail).toHaveAccessibleDescription('Red circle');
  });

  it('changes current slide when thumbnail is clicked', async () => {
    const onIndexChange = jest.fn();
    await renderWithAct(
      <LightboxWrapper withThumbnails onIndexChange={onIndexChange}>
        <LightboxThumbnails />
      </LightboxWrapper>
    );

    await userEvent.click(screen.getByLabelText('Go to slide 2'));
    expect(onIndexChange).toHaveBeenCalledWith(1);
    expect(screen.getByLabelText('Go to slide 2')).toHaveAttribute('data-active');
  });

  it('renders thumbnail images with thumbSrc', async () => {
    await renderWithAct(
      <LightboxWrapper withThumbnails>
        <LightboxThumbnails />
      </LightboxWrapper>
    );
    const images = document.querySelectorAll('.mantine-Lightbox-thumbnailImage');
    expect(images[0]).toHaveAttribute('src', 'thumb1.jpg');
    expect(images[1]).toHaveAttribute('src', 'thumb2.jpg');
  });

  it('falls back to slide src when thumbSrc is not provided', async () => {
    const slides: LightboxSlideData[] = [{ src: 'fullsize.jpg' }];
    await renderWithAct(
      <LightboxWrapper slides={slides} withThumbnails>
        <LightboxThumbnails />
      </LightboxWrapper>
    );
    const img = document.querySelector('.mantine-Lightbox-thumbnailImage');
    expect(img).toHaveAttribute('src', 'fullsize.jpg');
  });

  it('uses poster as thumbnail for video slides without thumbSrc', async () => {
    const slides: LightboxSlideData[] = [{ type: 'video', src: 'vid.mp4', poster: 'poster.jpg' }];
    await renderWithAct(
      <LightboxWrapper slides={slides} withThumbnails>
        <LightboxThumbnails />
      </LightboxWrapper>
    );
    const img = document.querySelector('.mantine-Lightbox-thumbnailImage');
    expect(img).toHaveAttribute('src', 'poster.jpg');
  });

  it('renders custom thumbnail via renderThumb for custom slides', async () => {
    const slides: LightboxSlideData[] = [
      {
        type: 'custom',
        render: () => <div>Content</div>,
        renderThumb: () => <span data-testid="custom-thumb">Custom</span>,
      },
    ];
    await renderWithAct(
      <LightboxWrapper slides={slides} withThumbnails>
        <LightboxThumbnails />
      </LightboxWrapper>
    );
    expect(screen.getByTestId('custom-thumb')).toBeInTheDocument();
  });

  it('renders no image for custom slides without thumbSrc or renderThumb', async () => {
    const slides: LightboxSlideData[] = [{ type: 'custom', render: () => <div>Content</div> }];
    await renderWithAct(
      <LightboxWrapper slides={slides} withThumbnails>
        <LightboxThumbnails />
      </LightboxWrapper>
    );
    expect(screen.getByLabelText('Go to slide 1')).toBeInTheDocument();
    expect(document.querySelector('.mantine-Lightbox-thumbnailImage')).not.toBeInTheDocument();
  });
});
