import { describe, expect, it, jest } from '@jest/globals';
import { cssVariablesResolver, theme } from '../../presets/union-canal/theme';
import { getThemeExport } from '../../preview/export';
import {
  generateAppCode,
  generateFontsCode,
  getExportFonts,
  getPackageInstructions,
  getStylePackages,
} from './generate-code';

jest.mock('@/preview', () => require('../../preview/fonts'), { virtual: true });

describe('theme export assets', () => {
  const themeExport = getThemeExport(theme, cssVariablesResolver);

  it('keeps preset font requests used by component styles and drops unused fonts', () => {
    const requests = [
      'Zilla Slab:wght@500;600;700',
      'Source Sans 3:wght@400;500;600;700',
      'Rozha One',
      'Unrelated Font',
    ];
    const fonts = getExportFonts(themeExport, [], requests, []);
    expect(fonts.map((font) => font.request)).toEqual(requests.slice(0, 3));
    expect(generateFontsCode(fonts)).toContain('family=Zilla%20Slab:wght@500;600;700');
  });

  it.each([
    ['Zilla Slab', 'Zilla Slab:wght@500;600;700', '300;400;500;600;700'],
    ['Literata', 'Literata:ital,opsz,wght@0,7..72,400;0,7..72,500;1,7..72,400', '200..900'],
  ])(
    'includes preset and editor requests for an explicitly selected %s',
    (family, preset, weights) => {
      const value = {
        ...themeExport,
        theme: {
          ...themeExport.theme,
          fontFamily: `'${family}', serif`,
          fontWeights: { regular: '300' },
        },
      };
      const fonts = getExportFonts(
        value,
        [{ family, category: 'serif', weights }],
        [preset],
        [family, family]
      );
      const code = generateFontsCode(fonts)!;
      const requests = Array.from(
        code.matchAll(/<link href="([^"]+)" rel="stylesheet"/g),
        ([, url]) => new URL(url).searchParams.getAll('family')
      );
      expect(requests).toEqual([[preset], [`${family}:wght@${weights}`]]);
      expect(fonts.map((font) => font.family)).toEqual([family]);
    }
  );

  it('does not request an identical font stylesheet twice', () => {
    const fonts = getExportFonts(
      themeExport,
      [{ family: 'Zilla Slab', category: 'serif', weights: '300;400;500;600;700' }],
      ['Zilla Slab:wght@300;400;500;600;700'],
      ['Zilla Slab']
    );
    expect(generateFontsCode(fonts)?.match(/rel="stylesheet"/g)).toHaveLength(1);
  });

  it('includes the stylesheet and installation requirements of an included dates component', () => {
    const source = {
      imports: { '@mantine/core': ['Button'], '@mantine/dates': ['Calendar'] },
      helpers: '',
      css: null,
      components: '{}',
      variantColorResolver: null,
      fontRequests: [],
    };
    expect(generateAppCode(themeExport, source)).toContain(
      "import '@mantine/core/styles.css';\nimport '@mantine/dates/styles.css';"
    );
    expect(getPackageInstructions(getStylePackages(source))).toContain('dayjs');
    expect(generateAppCode(themeExport, null)).not.toContain('@mantine/dates');
  });
});
