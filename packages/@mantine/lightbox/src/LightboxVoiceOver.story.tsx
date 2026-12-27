import { useState } from 'react';
import { DirectionProvider, Modal, Select } from '@mantine/core';
import { VoiceOverStart } from '../../../../.storybook/VoiceOverStart';
import { Lightbox, LightboxProps } from './Lightbox';
import { createLightbox } from './lightbox.store';
import type { LightboxSlideData } from './lightbox.types';
import { createCloseToolbarItem } from './LightboxToolbar/toolbar-items';

export default { title: 'VoiceOver/Lightbox' };

function image(color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320"><circle cx="240" cy="160" r="140" fill="${color}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const slides: LightboxSlideData[] = [
  { src: image('red'), alt: 'Red circle', caption: 'Signal one' },
  { src: image('blue'), alt: 'Blue circle', caption: 'Signal two' },
  { src: image('green'), alt: 'Green circle' },
];

function Gallery(props: Partial<LightboxProps>) {
  const [opened, setOpened] = useState(false);

  return (
    <>
      <VoiceOverStart />
      <button type="button" onClick={() => setOpened(true)}>
        Open gallery
      </button>
      <Lightbox
        opened={opened}
        onClose={() => setOpened(false)}
        slides={slides}
        withInitialFocusPlaceholder={false}
        {...props}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Basic() {
  return <Gallery aria-label="Signal gallery" withInitialFocusPlaceholder />;
}

export function Thumbnails() {
  return <Gallery withThumbnails />;
}

export function Zoom() {
  return <Gallery withZoom />;
}

export function Limited() {
  return <Gallery withThumbnails withZoom withKeyboardEvents={false} transitionDuration={0} />;
}

export function Editor() {
  const [index, setIndex] = useState(1);
  const [album, setAlbum] = useState<string | null>(null);
  const entries: LightboxSlideData[] = [
    {
      type: 'custom',
      render: () => (
        <button data-autofocus type="button" onClick={() => setIndex(1)}>
          Edit entry
        </button>
      ),
    },
    {
      type: 'custom',
      caption: 'Entry details',
      render: () => (
        <div>
          <input data-autofocus aria-label="Field note" />
          <Select
            aria-label="Album"
            data={['Coast', 'Tide']}
            value={album}
            onChange={setAlbum}
            comboboxProps={{ withinPortal: false, transitionProps: { duration: 0 } }}
          />
        </div>
      ),
    },
    slides[0],
  ];

  return (
    <Gallery
      withThumbnails
      withZoom
      currentIndex={index}
      onIndexChange={setIndex}
      slides={entries}
    />
  );
}

export function Toolbar() {
  return (
    <Gallery
      withDownload
      slides={[slides[0], { type: 'custom', render: () => <p>Signal key</p> }]}
    />
  );
}

export function Layers() {
  const [opened, setOpened] = useState(false);
  const [details, setDetails] = useState(false);

  return (
    <>
      <VoiceOverStart />
      <button type="button" onClick={() => setOpened(true)}>
        Open gallery
      </button>
      <Lightbox
        slides={slides}
        opened={opened}
        onClose={() => setOpened(false)}
        withInitialFocusPlaceholder={false}
        toolbarItems={({ close, labels }) => [
          {
            key: 'details',
            label: 'Details',
            icon: 'i',
            onClick: () => setDetails(true),
          },
          createCloseToolbarItem(close, labels),
        ]}
      />
      <Modal
        opened={details}
        onClose={() => setDetails(false)}
        title="Signal details"
        withCloseButton={false}
        transitionProps={{ duration: 0 }}
        zIndex={1000}
      >
        <button type="button" data-autofocus onClick={() => setDetails(false)}>
          Done
        </button>
      </Modal>
      <input aria-label="After" readOnly />
    </>
  );
}

const collections = [
  slides,
  slides.slice(0, 2),
  [slides[1]],
  [],
  [slides[2], slides[0], slides[1]],
];

export function Changing() {
  const [opened, setOpened] = useState(false);
  const [version, setVersion] = useState(0);
  const entries = collections[version];
  const update = () => setVersion((current) => (current + 1) % collections.length);

  return (
    <>
      <VoiceOverStart />
      <button type="button" onClick={() => setOpened(true)}>
        Open gallery
      </button>
      <Lightbox.Root
        slides={entries}
        opened={opened}
        onClose={() => setOpened(false)}
        withInitialFocusPlaceholder={false}
        withThumbnails
        onKeyDown={(event) => {
          if (event.key === 'PageDown') {
            event.preventDefault();
            update();
          }
        }}
      >
        <button type="button" onClick={update}>
          Update collection
        </button>
        <Lightbox.CloseButton />
        <Lightbox.Slides>
          {entries.map((slide, index) => (
            <Lightbox.Slide key={index} slide={slide} index={index} />
          ))}
        </Lightbox.Slides>
        <Lightbox.Navigation />
        <Lightbox.Caption />
        <Lightbox.Thumbnails />
      </Lightbox.Root>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Controlled() {
  const [opened, setOpened] = useState(false);
  const [index, setIndex] = useState(0);
  const [requests, setRequests] = useState<number[]>([]);

  return (
    <>
      <VoiceOverStart />
      <button type="button" onClick={() => setOpened(true)}>
        Open gallery
      </button>
      <Lightbox
        slides={slides}
        opened={opened}
        onClose={() => setOpened(false)}
        withInitialFocusPlaceholder={false}
        currentIndex={index}
        onIndexChange={(next) => {
          setRequests((current) => [...current, next + 1]);
          if (requests.length > 0) {
            setIndex(next);
          }
        }}
      />
      <p>Requested: {requests.join(', ') || 'none'}</p>
      <p>Accepted: {index + 1}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Archive() {
  const [[store, controller]] = useState(createLightbox);

  return (
    <>
      <VoiceOverStart />
      <button type="button" onClick={() => controller.open({ slides, startIndex: 99 })}>
        Open gallery
      </button>
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <Lightbox.Provider
          store={store}
          dir="rtl"
          loop
          withInitialFocusPlaceholder={false}
          labels={{
            lightboxLabel: 'Archive',
            slidesLabel: 'Prints',
            closeLabel: 'Leave archive',
            slideLabel: (index, total) => `Print ${index} of ${total}`,
          }}
        />
      </DirectionProvider>
      <input aria-label="After" readOnly />
    </>
  );
}

const clip =
  'data:video/mp4;base64,AAAAHGZ0eXBpc281AAACAGlzbzVpc282bXA0MQAAAu1tb292AAAAbG12aGQAAAAAAAAAAAAAAAAAAAPoAAAAAAABAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAB8HRyYWsAAABcdGtoZAAAAAMAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAIAAAABgAAAAAAYxtZGlhAAAAIG1kaGQAAAAAAAAAAAAAAAAAAEAAAAAAAFXEAAAAAAAtaGRscgAAAAAAAAAAdmlkZQAAAAAAAAAAAAAAAFZpZGVvSGFuZGxlcgAAAAE3bWluZgAAABR2bWhkAAAAAQAAAAAAAAAAAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADHVybCAAAAABAAAA93N0YmwAAACrc3RzZAAAAAAAAAABAAAAm2F2YzEAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAIAAYAEgAAABIAAAAAAAAAAEVTGF2YzYyLjExLjEwMCBsaWJ4MjY0AAAAAAAAAAAAAAAY//8AAAAyYXZjQwFCwAr/4QAaZ0LACtkJflmoCAgKAAADAAIAAAMABB4kTJABAAVoy4PLIAAAABNjb2xybmNseAABAAEAAQAAAAAQc3R0cwAAAAAAAAAAAAAAEHN0c2MAAAAAAAAAAAAAABRzdHN6AAAAAAAAAAAAAAAAAAAAEHN0Y28AAAAAAAAAAAAAAChtdmV4AAAAIHRyZXgAAAAAAAAAAQAAAAEAAAAAAAAAAAAAAAAAAABhdWR0YQAAAFltZXRhAAAAAAAAACFoZGxyAAAAAAAAAABtZGlyYXBwbAAAAAAAAAAAAAAAACxpbHN0AAAAJKl0b28AAAAcZGF0YQAAAAEAAAAATGF2ZjYyLjMuMTAwAAAAaG1vb2YAAAAQbWZoZAAAAAAAAAABAAAAUHRyYWYAAAAcdGZoZAACADgAAAABAABAAAAAAE0BAQAAAAAAFHRmZHQBAAAAAAAAAAAAAAAAAAAYdHJ1bgAAAAUAAAABAAAAcAIAAAAAAABVbWRhdAAAAElliIQK//8eMXFAAERL8E1PA4olpEIP/47nCp8WD4BJ7pP9zhi5YB/8JGPMAHxXIdlXOyOTwwD///8KE/gAemwyiTmO55LX3ouAAAAAaG1vb2YAAAAQbWZoZAAAAAAAAAACAAAAUHRyYWYAAAAcdGZoZAACADgAAAABAABAAAAAAJsBAQAAAAAAFHRmZHQBAAAAAAAAAAAAQAAAAAAYdHJ1bgAAAAUAAAABAAAAcAIAAAAAAACjbWRhdAAAAJdliIIL8cReECwDgA9JgHiuNxgAED5Dvp6UpQUeKWGbnbPXrAcP0ifQCPW6pcbpufFA4AeMBgBhwAchy2ryKggAVGlh4AO5dShoggDhZYfEcXjgGCoOYAC6RGP3j3ByQdD3KuFaYC8AKK/KMUe/gBW6jyOPfxAPAA/C4TVcEmfaZbw0+Mb/l8NBQ0aTMAOmw3EnJxXPfbx8AAAAVm1mcmEAAAA+dGZyYQEAAAAAAAABAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAMJAQEBAAAAAAAAQAAAAAAAAAADxgEBAQAAABBtZnJvAAAAAAAAAFY=';

export function Media() {
  return (
    <Gallery
      withZoom
      slides={[
        slides[0],
        {
          type: 'video',
          src: clip,
          label: 'Popover demonstration',
          caption: 'Interaction sample',
          tracks: [
            {
              kind: 'captions',
              srcLang: 'en',
              label: 'English',
              src: 'data:text/vtt,WEBVTT%0A%0A00:00:00.000%20--%3E%2000:00:02.000%0A%5BSilent%20demo%5D%0A',
            },
          ],
        },
        slides[2],
      ]}
    />
  );
}

export function Fullscreen() {
  return <Gallery withFullscreen />;
}
