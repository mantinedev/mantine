export interface Photo {
  /** Unsplash image id, `photo-…` */
  id: string;
  alt: string;
  photographer: string;
  /** Page of the photo on Unsplash */
  href: string;
  width: number;
  height: number;
}

/** Builds a sized, compressed image URL on the Unsplash CDN */
export function photoUrl(photo: Photo, width: number) {
  const height = Math.round((width * photo.height) / photo.width);
  return `https://images.unsplash.com/${photo.id}?auto=format&fit=crop&w=${width}&h=${height}&q=70`;
}

export function photoSrcSet(photo: Photo, widths: number[]) {
  return widths.map((width) => `${photoUrl(photo, width)} ${width}w`).join(', ');
}

export const photos = {
  colorfulRow: {
    id: 'photo-1672610444491-2284fefdd735',
    alt: 'A row of narrow houses painted navy, red, yellow and green, each with a short flight of steps down to the sidewalk',
    photographer: 'Evan Tahler',
    href: 'https://unsplash.com/photos/a-row-of-multi-colored-houses-on-a-city-street-74S7ErO7Ghk',
    width: 3,
    height: 2,
  },
  brownstoneStoop: {
    id: 'photo-1762216454185-71127f1d4a95',
    alt: 'Brownstone row houses with tall stoops and carved stone balustrades climbing to the front doors',
    photographer: 'Malia Moore',
    href: 'https://unsplash.com/photos/brownstone-row-houses-with-ornate-stairs-on-street-Dhv_gvjW-FE',
    width: 4,
    height: 3,
  },
  familyOnSteps: {
    id: 'photo-1588352873216-61d174714a6b',
    alt: 'A couple with a small child sitting on the brick steps in front of their white front door',
    photographer: 'Foto Phanatic',
    href: 'https://unsplash.com/photos/woman-in-blue-denim-jeans-sitting-on-black-staircase-YNogqLZJphY',
    width: 4,
    height: 5,
  },
  canalHouses: {
    id: 'photo-1459679749680-18eb1eb37418',
    alt: 'Tall, narrow canal houses in brick and painted wood along the water, lit by a low sun',
    photographer: 'Javier M.',
    href: 'https://unsplash.com/photos/assorted-color-buildings-beside-body-of-water-2Hs8zbwOLDA',
    width: 3,
    height: 2,
  },
  brickTownhouses: {
    id: 'photo-1779898614792-dd858c58395a',
    alt: 'A terrace of red-brick townhouses with dormer windows and chimneys under a clear sky',
    photographer: 'Bryan Angelo',
    href: 'https://unsplash.com/photos/row-of-historic-brick-townhouses-under-a-clear-blue-sky-bzIthJ2d4Rw',
    width: 2,
    height: 3,
  },
  windowBoxes: {
    id: 'photo-1667318252802-c6caa7f13ec6',
    alt: 'An orange brick facade with green window boxes and two dark front doors',
    photographer: 'Ashley Levinson',
    href: 'https://unsplash.com/photos/a-brick-building-with-windows-and-plants-on-the-windows-RuCFa2E2xVs',
    width: 3,
    height: 2,
  },
  mews: {
    id: 'photo-1510265236892-329bfd7de7a1',
    alt: 'A narrow cobbled mews lined with small white houses and potted plants',
    photographer: 'Bruno Martins',
    href: 'https://unsplash.com/photos/cobblestone-street-in-kynance-mews-london-GkZvxVsHYWw',
    width: 3,
    height: 2,
  },
  outsideStair: {
    id: 'photo-1650569383268-12a7fe84bd63',
    alt: 'A rust-red metal staircase climbing the outside of a white two-storey house',
    photographer: 'Joshua Niyogakiza',
    href: 'https://unsplash.com/photos/a-house-with-a-staircase-RCbFX6lB1fQ',
    width: 3,
    height: 2,
  },
  author: {
    id: 'photo-1580489944761-15a19d654956',
    alt: 'Nadia Hollis',
    photographer: 'Jake Nackos',
    href: 'https://unsplash.com/photos/woman-in-white-crew-neck-shirt-smiling-IF9TK5Uy-KI',
    width: 1,
    height: 1,
  },
} satisfies Record<string, Photo>;
