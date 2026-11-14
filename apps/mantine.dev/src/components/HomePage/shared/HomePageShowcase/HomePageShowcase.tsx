import { useEffect, useState } from 'react';
import { useComputedColorScheme } from '@mantine/core';
import { useIntersection } from '@mantine/hooks';
import { HomePageContainer } from '../HomePageContainer/HomePageContainer';
import classes from './HomePageShowcase.module.css';

type ColorScheme = 'light' | 'dark';

const PRIORITY_CARDS = 3;
const PRELOAD_OPTIONS: IntersectionObserverInit = { rootMargin: '800px 0px' };

interface ShowcaseCardProps {
  src: string | null;
  lowPriority: boolean;
}

function ShowcaseCard({ src, lowPriority }: ShowcaseCardProps) {
  return (
    <div className={classes.preview}>
      {src && (
        <img
          className={classes.image}
          src={src}
          alt=""
          width={1440}
          height={810}
          decoding="async"
          fetchPriority={lowPriority ? 'low' : undefined}
        />
      )}
    </div>
  );
}

interface ShowcaseMarqueeProps {
  images: string[];
  colorScheme: ColorScheme | null;
  getImageSrc: (image: string, colorScheme: ColorScheme) => string;
  reverse?: boolean;
  animated: boolean;
}

function ShowcaseMarquee({
  images,
  colorScheme,
  getImageSrc,
  reverse,
  animated,
}: ShowcaseMarqueeProps) {
  const cards = images.map((image, index) => (
    <ShowcaseCard
      key={image}
      src={colorScheme && getImageSrc(image, colorScheme)}
      lowPriority={index >= PRIORITY_CARDS}
    />
  ));

  return (
    <div
      className={classes.marquee}
      data-reverse={reverse || undefined}
      data-static={!animated || undefined}
      style={{ '--marquee-count': images.length } as React.CSSProperties}
    >
      <div className={classes.track}>
        <div className={classes.group}>{cards}</div>
        {animated && (
          <div className={classes.group} data-duplicate>
            {cards}
          </div>
        )}
      </div>
    </div>
  );
}

interface HomePageShowcaseProps {
  /** Rows of 16:9 background images, each row scrolls in the opposite direction of the previous one */
  rows: string[][];

  /** Returns image url for the given color scheme */
  getImageSrc: (image: string, colorScheme: ColorScheme) => string;

  /** Side of the section the content is placed on, `'start'` by default */
  contentPosition?: 'start' | 'end';

  /** Determines whether rows scroll continuously, `true` by default. Static rows are offset by half a card and drift with page scroll instead. */
  animated?: boolean;

  /** Section content displayed over the images */
  children: React.ReactNode;
}

export function HomePageShowcase({
  rows,
  getImageSrc,
  contentPosition = 'start',
  animated = true,
  children,
}: HomePageShowcaseProps) {
  const colorScheme = useComputedColorScheme('light', { getInitialValueInEffect: true });
  const { ref, entry } = useIntersection<HTMLDivElement>(PRELOAD_OPTIONS);
  const [previewsVisible, setPreviewsVisible] = useState(false);

  useEffect(() => {
    if (entry?.isIntersecting) {
      setPreviewsVisible(true);
    }
  }, [entry?.isIntersecting]);

  return (
    <section className={classes.root} data-content-position={contentPosition}>
      <div className={classes.showcase} ref={ref} aria-hidden>
        {rows.map((images, index) => (
          <ShowcaseMarquee
            key={index}
            images={images}
            colorScheme={previewsVisible ? colorScheme : null}
            getImageSrc={getImageSrc}
            reverse={index % 2 === 1}
            animated={animated}
          />
        ))}
      </div>
      <div className={classes.overlay} />
      <HomePageContainer className={classes.content}>
        <div className={classes.body}>{children}</div>
      </HomePageContainer>
    </section>
  );
}
