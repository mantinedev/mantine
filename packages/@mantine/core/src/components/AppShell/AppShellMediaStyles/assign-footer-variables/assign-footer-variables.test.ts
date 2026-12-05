import { rem } from '../../../../core';
import type { AppShellProps } from '../../AppShell';
import { getResizedValue } from '../get-resized-value/get-resized-value';
import type { CSSVariables, MediaQueryVariables } from '../get-variables/get-variables';
import { assignFooterVariables } from './assign-footer-variables';

function getTestObject(footer: AppShellProps['footer']) {
  const baseStyles = {};
  const minMediaStyles = {};
  const maxMediaStyles = {};

  assignFooterVariables({
    baseStyles,
    minMediaStyles,
    footer,
    mode: 'fixed',
  });

  return { baseStyles, minMediaStyles, maxMediaStyles };
}

function getResizedTestObject(
  footer: AppShellProps['footer'],
  resizedSize: number | undefined,
  resizable = true
) {
  const baseStyles: CSSVariables = {};
  const minMediaStyles: MediaQueryVariables = {};

  assignFooterVariables({
    baseStyles,
    minMediaStyles,
    footer,
    mode: 'fixed',
    resizedSize,
    resizable,
  });

  return { baseStyles, minMediaStyles };
}

describe('@mantine/core/AppShell/assign-footer-variables', () => {
  describe('assigns correct base styles', () => {
    it('undefined input', () => {
      expect(getTestObject(undefined).baseStyles).toStrictEqual({
        '--app-shell-footer-offset-safe-area': '0rem',
      });
    });

    it('no options', () => {
      expect(getTestObject({ height: 100 }).baseStyles).toStrictEqual({
        '--app-shell-footer-height': rem(100),
        '--app-shell-footer-offset': rem(100),
        '--app-shell-footer-offset-safe-area': 'env(safe-area-inset-bottom)',
      });
    });

    it('base height', () => {
      expect(getTestObject({ height: { base: 100 } }).baseStyles).toStrictEqual({
        '--app-shell-footer-height': rem(100),
        '--app-shell-footer-offset': rem(100),
        '--app-shell-footer-offset-safe-area': 'env(safe-area-inset-bottom)',
      });
    });

    it('responsive height', () => {
      expect(getTestObject({ height: { base: 100, sm: 200 } }).baseStyles).toStrictEqual({
        '--app-shell-footer-height': rem(100),
        '--app-shell-footer-offset': rem(100),
        '--app-shell-footer-offset-safe-area': 'env(safe-area-inset-bottom)',
      });
    });

    it('offset: false', () => {
      expect(getTestObject({ height: 100, offset: false }).baseStyles).toStrictEqual({
        '--app-shell-footer-height': rem(100),
        '--app-shell-footer-offset-safe-area': '0rem',
      });
    });

    it('collapsed: true', () => {
      expect(getTestObject({ height: 100, collapsed: true }).baseStyles).toStrictEqual({
        '--app-shell-footer-height': rem(100),
        '--app-shell-footer-offset': '0px !important',
        '--app-shell-footer-offset-safe-area': '0rem',
        '--app-shell-footer-transform': 'translateY(var(--app-shell-footer-height))',
      });
    });

    it('offset: false, collapsed: true', () => {
      expect(
        getTestObject({ height: 100, collapsed: true, offset: false }).baseStyles
      ).toStrictEqual({
        '--app-shell-footer-height': rem(100),
        '--app-shell-footer-offset': '0px !important',
        '--app-shell-footer-offset-safe-area': '0rem',
        '--app-shell-footer-transform': 'translateY(var(--app-shell-footer-height))',
      });
    });
  });

  it.each([0, 18, 60, { base: 18, md: 60 }])(
    'reserves the full safe area independently of height %j',
    (height) => {
      expect(getTestObject({ height }).baseStyles).toMatchObject({
        '--app-shell-footer-offset-safe-area': 'env(safe-area-inset-bottom)',
      });
    }
  );

  it.each([
    undefined,
    { height: 18, offset: false },
    { height: 18, collapsed: true },
    { height: { base: 18, md: 60 }, offset: false },
    { height: { base: 18, md: 60 }, collapsed: true },
  ])('resets the safe area for an inactive footer %j', (footer) => {
    expect(getTestObject(footer).baseStyles).toHaveProperty(
      '--app-shell-footer-offset-safe-area',
      '0rem'
    );
  });

  it('resets the safe area in static mode', () => {
    const baseStyles = {};
    assignFooterVariables({
      baseStyles,
      minMediaStyles: {},
      footer: { height: 18 },
      mode: 'static',
    });
    expect(baseStyles).toHaveProperty('--app-shell-footer-offset-safe-area', '0rem');
  });

  describe('assigns correct min media styles', () => {
    it('assigns correct height', () => {
      expect(
        getTestObject({ height: { base: 100, sm: 200, lg: 300 } }).minMediaStyles
      ).toStrictEqual({
        sm: {
          '--app-shell-footer-height': rem(200),
          '--app-shell-footer-offset': rem(200),
        },

        lg: {
          '--app-shell-footer-height': rem(300),
          '--app-shell-footer-offset': rem(300),
        },
      });
    });
  });
});

describe('@mantine/core/AppShell/assign-footer-variables resize', () => {
  it.each([0, 18, 60])('reserves the full safe area after resizing to %s', (size) => {
    expect(getResizedTestObject({ height: 100 }, size).baseStyles).toMatchObject({
      '--app-shell-footer-offset-safe-area': 'env(safe-area-inset-bottom)',
    });
  });

  it.each([undefined, { height: 18, offset: false }, { height: 18, collapsed: true }])(
    'resets the safe area for an inactive resized footer %j',
    (footer) => {
      expect(getResizedTestObject(footer, 18).baseStyles).toHaveProperty(
        '--app-shell-footer-offset-safe-area',
        '0rem'
      );
    }
  );

  it('emits the resized size instead of the configured height', () => {
    const { baseStyles } = getResizedTestObject({ height: 100 }, 420);

    expect(baseStyles).toMatchObject({
      '--app-shell-footer-height': getResizedValue(420, 'vertical'),
      '--app-shell-footer-offset': getResizedValue(420, 'vertical'),
    });
  });

  it('respects offset: false when resized', () => {
    const { baseStyles } = getResizedTestObject({ height: 100, offset: false }, 420);

    expect(baseStyles['--app-shell-footer-height']).toBe(getResizedValue(420, 'vertical'));
    expect(baseStyles['--app-shell-footer-offset']).toBeUndefined();
  });

  it('skips responsive rules when the section is resized', () => {
    const { minMediaStyles } = getResizedTestObject({ height: { base: 100, md: 200 } }, 420);

    expect(minMediaStyles.md?.['--app-shell-footer-height']).toBeUndefined();
  });

  it('hides the handle when the footer is collapsed', () => {
    const { baseStyles } = getResizedTestObject({ height: 100, collapsed: true }, undefined);

    expect(baseStyles).toMatchObject({
      '--app-shell-footer-resize-handle-display': 'none',
    });
  });

  it('emits no handle variable when the section is not resizable', () => {
    const { baseStyles } = getResizedTestObject({ height: 100, collapsed: true }, undefined, false);

    expect(baseStyles['--app-shell-footer-resize-handle-display']).toBeUndefined();
  });
});
