import { useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { ImageCropper, ImageCropperArea, useImageCropper } from './index';

export default { title: 'VoiceOver/ImageCropper' };

function badge(color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320">
    <circle cx="100" cy="80" r="50" fill="${color}" />
    <rect x="120" y="160" width="150" height="150" fill="blue" />
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const redBadge = badge('red');
const greenBadge = badge('green');

function Photo({ controls = false, disabled = false, frame = false }) {
  const [area, setArea] = useState<ImageCropperArea | null>(null);
  const controller = useImageCropper({
    resizable: frame || disabled,
    defaultZoom: controls ? 1.5 : 1,
    zoomStep: 0.5,
    maxZoom: 2,
    onCropChange: (data) => setArea(data.pixels),
  });

  return (
    <>
      <VoiceOverStart />
      <ImageCropper
        src={redBadge}
        controller={controller}
        style={{ width: 320 }}
        withGrid
        withControls={controls}
        disabled={disabled}
        data-area={area && JSON.stringify(area)}
        data-zoom={controller.zoom}
        data-flip={JSON.stringify(controller.flip)}
      >
        {frame ? (
          <>
            <ImageCropper.Viewport aria-label="Badge crop">
              <ImageCropper.Image alt="Red circle above a blue square" />
            </ImageCropper.Viewport>
            <ImageCropper.Controls>
              <button type="button" onClick={controller.reset}>
                Reset frame
              </button>
            </ImageCropper.Controls>
          </>
        ) : null}
      </ImageCropper>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Pan() {
  return <Photo />;
}

export function Frame() {
  return <Photo frame />;
}

export function Controls() {
  return <Photo controls />;
}

export function Disabled() {
  return <Photo controls disabled />;
}

export function Source() {
  const [src, setSrc] = useState<string>();
  const [result, setResult] = useState('No export');
  const controller = useImageCropper({ zoomStep: 1 });

  const exportCrop = async () => {
    try {
      const image = await controller.getCroppedImage({ output: 'dataURL' });
      const area = controller.getCropData();
      if (typeof image === 'string' && image.startsWith('data:image/png') && area) {
        setResult(`Exported ${area.width} by ${area.height}`);
      } else {
        setResult('Export failed');
      }
    } catch (error) {
      setResult(error instanceof Error ? error.message : 'Export failed');
    }
  };

  return (
    <>
      <VoiceOverStart />
      <ImageCropper
        controller={controller}
        style={{ width: 320 }}
        data-width={controller.cropSize?.width}
        data-zoom={controller.zoom}
      >
        <ImageCropper.Viewport aria-label="Profile crop">
          {src && (
            <ImageCropper.Image src={src} alt={src === redBadge ? 'Red badge' : 'Green badge'} />
          )}
        </ImageCropper.Viewport>
      </ImageCropper>
      <button type="button" onClick={exportCrop}>
        Export crop
      </button>
      <button
        type="button"
        onClick={() => {
          setSrc(src === redBadge ? greenBadge : redBadge);
          setResult('No export');
        }}
      >
        {src ? 'Replace badge' : 'Load badge'}
      </button>
      <output aria-label="Export result">{result}</output>
      <input aria-label="After" readOnly />
    </>
  );
}
