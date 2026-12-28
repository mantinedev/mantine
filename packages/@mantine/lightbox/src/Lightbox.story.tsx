import { useState } from 'react';
import { Button } from '@mantine/core';
import { Lightbox } from './Lightbox';
import { LightboxSlideData } from './lightbox.types';

export default { title: 'Lightbox' };

const slides: LightboxSlideData[] = [
  {
    src: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200',
    alt: 'Mountain landscape',
    caption: 'Beautiful mountain landscape',
    thumbSrc: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=200',
  },
  {
    src: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1200',
    alt: 'Forest path',
    caption: 'A path through the forest',
    thumbSrc: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=200',
  },
  {
    src: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200',
    alt: 'Beach sunset',
    caption: 'Golden beach sunset',
    thumbSrc: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=200',
  },
  {
    src: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200',
    alt: 'Foggy forest',
    thumbSrc: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=200',
  },
  {
    src: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200',
    alt: 'Sunlit forest',
    caption: 'Sunlight filtering through trees',
    thumbSrc: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=200',
  },
];

export function Usage() {
  const [opened, setOpened] = useState(false);

  return (
    <div style={{ padding: 40 }}>
      <Button onClick={() => setOpened(true)}>Open Lightbox</Button>
      <Lightbox opened={opened} onClose={() => setOpened(false)} slides={slides} />
    </div>
  );
}
