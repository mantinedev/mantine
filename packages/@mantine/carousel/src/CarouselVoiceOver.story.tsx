import { useEffect, useState } from 'react';
import type { EmblaCarouselType } from 'embla-carousel';
import Autoplay from 'embla-carousel-autoplay';
import { VoiceOverStart } from '../../../../.storybook/VoiceOverStart';
import { Carousel } from './Carousel';

export default { title: 'VoiceOver/Carousel' };

const stops = ['Dune', 'Jetty', 'Reef'];

function renderStops(names: string[]) {
  return names.map((name) => (
    <Carousel.Slide key={name} aria-label={name}>
      {name} trail
    </Carousel.Slide>
  ));
}

export function Basic() {
  const [index, setIndex] = useState(0);

  return (
    <>
      <VoiceOverStart />
      <h2 id="itinerary">Coastal route</h2>
      <Carousel
        aria-labelledby="itinerary"
        height={160}
        withIndicators
        emblaOptions={{ duration: 0 }}
        onSlideChange={setIndex}
      >
        {renderStops(stops)}
      </Carousel>
      <p>Current stop: {stops[index]}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Vertical() {
  return (
    <>
      <VoiceOverStart />
      <Carousel
        aria-label="Trail map"
        orientation="vertical"
        height={160}
        initialSlide={1}
        withIndicators
        withKeyboardEvents={false}
        emblaOptions={{ duration: 0 }}
        getIndicatorProps={(index) => ({ 'aria-label': `Visit ${stops[index]}` })}
      >
        {stops.map((stop) => (
          <Carousel.Slide key={stop}>{stop} trail</Carousel.Slide>
        ))}
      </Carousel>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Editor() {
  const [recorded, setRecorded] = useState(false);

  return (
    <>
      <VoiceOverStart />
      <Carousel aria-label="Field log" height={160} emblaOptions={{ duration: 0 }}>
        <Carousel.Slide aria-label="Draft">
          <input aria-label="Route note" />
        </Carousel.Slide>
        <Carousel.Slide aria-label="Visit">
          <button type="button" onClick={() => setRecorded(true)}>
            Record visit
          </button>
        </Carousel.Slide>
      </Carousel>
      <p>Visit: {recorded ? 'recorded' : 'pending'}</p>
      <input aria-label="After" readOnly />
    </>
  );
}

const collections = [
  [...stops, 'Lagoon'],
  ['Dune', 'Jetty'],
  ['Jetty'],
  [],
  ['Lagoon', 'Reef', 'Jetty', 'Dune'],
];

export function Changing() {
  const [version, setVersion] = useState(0);
  const update = () => setVersion((current) => (current + 1) % collections.length);

  return (
    <>
      <VoiceOverStart />
      <button type="button" onClick={update}>
        Update stops
      </button>
      <Carousel
        aria-label="Paired stops"
        height={160}
        slideSize="50%"
        withIndicators
        initialSlide={1}
        emblaOptions={{ duration: 0, slidesToScroll: 2 }}
        onKeyDown={(event) => {
          if (event.key === 'PageDown') {
            event.preventDefault();
            update();
          }
        }}
      >
        {renderStops(collections[version])}
      </Carousel>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Rotation() {
  const [autoplay] = useState(() =>
    Autoplay({ playOnInit: false, jump: true, delay: () => [700, 60000, 60000] })
  );
  const [embla, setEmbla] = useState<EmblaCarouselType>();
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const start = () => setPlaying(true);
    const stop = () => setPlaying(false);
    embla?.on('autoplay:play', start).on('autoplay:stop', stop);
    return () => {
      embla?.off('autoplay:play', start).off('autoplay:stop', stop);
    };
  }, [embla]);

  return (
    <>
      <VoiceOverStart />
      <button type="button" onClick={() => (playing ? autoplay.stop() : autoplay.play())}>
        {playing ? 'Stop rotation' : 'Start rotation'}
      </button>
      <Carousel
        aria-label="Rotating trails"
        height={160}
        plugins={[autoplay]}
        getEmblaApi={setEmbla}
        emblaOptions={{ duration: 0, loop: true }}
      >
        {stops.map((stop) => (
          <Carousel.Slide key={stop} aria-label={stop}>
            <input aria-label={`${stop} distance`} readOnly value={`${stop.length} miles`} />
          </Carousel.Slide>
        ))}
      </Carousel>
      <input aria-label="After" readOnly />
    </>
  );
}
