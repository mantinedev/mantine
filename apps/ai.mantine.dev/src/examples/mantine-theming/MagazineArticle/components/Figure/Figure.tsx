import { Image } from '@mantine/core';
import { photoSrcSet, photoUrl, type Photo } from '../../data/photos';
import classes from './Figure.module.css';

interface FigureProps {
  photo: Photo;
  caption: string;
  /** `lead` sits under the article header, `wide` runs wider than the text, `inset` sits beside it */
  layout: 'lead' | 'column' | 'wide' | 'inset';
  /** Rendered width in CSS px, used to pick an image size */
  sizes: string;
  priority?: boolean;
}

const WIDTHS = [480, 800, 1200, 1600, 2000];

export function Figure({ photo, caption, layout, sizes, priority }: FigureProps) {
  return (
    <figure className={classes.root} data-layout={layout}>
      <Image
        src={photoUrl(photo, 1200)}
        srcSet={photoSrcSet(photo, WIDTHS)}
        sizes={sizes}
        alt={photo.alt}
        width={photo.width * 400}
        height={photo.height * 400}
        loading={priority ? 'eager' : 'lazy'}
        className={classes.image}
      />
      <figcaption className={classes.caption}>
        {caption}{' '}
        <span className={classes.credit}>
          Photo:{' '}
          <a href={photo.href} target="_blank" rel="noreferrer">
            {photo.photographer}
          </a>{' '}
          / Unsplash
        </span>
      </figcaption>
    </figure>
  );
}
