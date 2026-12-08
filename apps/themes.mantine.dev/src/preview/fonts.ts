export type FontCategory = 'sans-serif' | 'serif' | 'display' | 'handwriting' | 'monospace';

export interface GoogleFont {
  family: string;
  category: FontCategory;
  weights: string;
}

export const SYSTEM_FONT = 'System UI';

export const SYSTEM_MONO_FONT = 'System monospace';

export const FONT_WEIGHTS = ['100', '200', '300', '400', '500', '600', '700', '800', '900'];

const SYSTEM_STACK = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

const FALLBACKS: Record<FontCategory, string> = {
  'sans-serif': 'sans-serif',
  serif: 'Georgia, serif',
  display: 'sans-serif',
  handwriting: 'cursive',
  monospace: 'ui-monospace, monospace',
};

let catalog: Promise<GoogleFont[]> | null = null;

export function loadGoogleFonts() {
  catalog ??= import('./google-fonts.json').then((module) =>
    (module.default as [string, FontCategory, string][]).map(([family, category, weights]) => ({
      family,
      category,
      weights,
    }))
  );
  return catalog;
}

export function getFontStack(family: string, font: GoogleFont | undefined) {
  if (family === SYSTEM_FONT) {
    return SYSTEM_STACK;
  }

  return `'${family}', ${FALLBACKS[font?.category ?? 'sans-serif']}`;
}

export function resolveFontStack(family: string | null, fonts: Map<string, GoogleFont>) {
  if (family === SYSTEM_FONT) {
    return getFontStack(SYSTEM_FONT, undefined);
  }

  const font = family ? fonts.get(family) : undefined;
  return font ? getFontStack(font.family, font) : undefined;
}

/**
 * Returns Google Fonts stylesheet URL for the given fonts.
 * `text` limits the font files to its characters. Subsets always request the same weights as the full font:
 * a subset with other weights is selected over the full font and characters missing from it fall back to another font.
 */
export function getGoogleFontsUrl(fonts: (GoogleFont | { request: string })[], text?: string) {
  if (fonts.length === 0) {
    return null;
  }

  const query = fonts
    .map((font) => {
      if ('request' in font) {
        const [family, axes] = font.request.split(':');
        return `family=${encodeURIComponent(family)}${axes ? `:${axes}` : ''}`;
      }
      return `family=${encodeURIComponent(font.family)}:wght@${font.weights}`;
    })
    .join('&');
  const subset = text ? `&text=${encodeURIComponent(text)}` : '';

  return `https://fonts.googleapis.com/css2?${query}${subset}&display=swap`;
}
