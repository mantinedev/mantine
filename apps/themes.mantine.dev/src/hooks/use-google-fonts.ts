import { useEffect, useState } from 'react';
import { type GoogleFont, loadGoogleFonts, SYSTEM_FONT } from '@/preview';

const EMPTY_FONTS = new Map<string, GoogleFont>();

export function useGoogleFontsState(families: (string | null | undefined)[]) {
  const [state, setState] = useState<{ key: string; fonts: Map<string, GoogleFont> | null } | null>(
    null
  );
  const key = families.filter((family) => family && family !== SYSTEM_FONT).join('|');

  useEffect(() => {
    if (!key) {
      return undefined;
    }

    let active = true;
    loadGoogleFonts().then(
      (catalog) => {
        if (active) {
          const names = key.split('|');
          setState({
            key,
            fonts: new Map(
              catalog
                .filter((font) => names.includes(font.family))
                .map((font) => [font.family, font])
            ),
          });
        }
      },
      () => active && setState({ key, fonts: null })
    );
    return () => {
      active = false;
    };
  }, [key]);

  const current = state?.key === key ? state : null;
  return {
    fonts: current?.fonts ?? EMPTY_FONTS,
    status: !key || current?.fonts ? 'ready' : current ? 'error' : 'loading',
  } as const;
}

export function useGoogleFonts(families: (string | null | undefined)[]) {
  return useGoogleFontsState(families).fonts;
}
