import { useEffect, useState } from 'react';
import { type GoogleFont, loadGoogleFonts, SYSTEM_FONT } from '@/preview';

const EMPTY_FONTS = new Map<string, GoogleFont>();

export function useGoogleFonts(families: (string | null | undefined)[]) {
  const [fonts, setFonts] = useState(EMPTY_FONTS);
  const key = families.filter((family) => family && family !== SYSTEM_FONT).join('|');

  useEffect(() => {
    if (!key) {
      return undefined;
    }

    let active = true;
    loadGoogleFonts().then((catalog) => {
      if (active) {
        const names = key.split('|');
        setFonts(
          new Map(
            catalog.filter((font) => names.includes(font.family)).map((font) => [font.family, font])
          )
        );
      }
    });
    return () => {
      active = false;
    };
  }, [key]);

  return key ? fonts : EMPTY_FONTS;
}
