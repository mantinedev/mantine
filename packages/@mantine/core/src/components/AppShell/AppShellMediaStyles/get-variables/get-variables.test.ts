import { DEFAULT_THEME } from '../../../../core';
import { getVariables } from './get-variables';

describe('@mantine/core/AppShell/get-variables', () => {
  const expression = 'calc(48em + 1px)';
  const theme = {
    ...DEFAULT_THEME,
    breakpoints: { ...DEFAULT_THEME.breakpoints, panel: expression },
  };

  it.each<[string | number, string, string]>([
    [expression, expression, `calc(${expression} - 0.1px)`],
    ['panel', expression, `calc(${expression} - 0.1px)`],
    ['sm', '48em', '47.99375em'],
    [768, '48em', '47.99375em'],
  ])('ends mobile styles below the %s breakpoint', (breakpoint, min, max) => {
    for (const mobile of [false, true]) {
      const panel = { width: 220, breakpoint, collapsed: { mobile, desktop: true } };
      const { media } = getVariables({
        navbar: panel,
        aside: panel,
        header: undefined,
        footer: undefined,
        padding: undefined,
        resize: undefined,
        theme,
        mode: 'fixed',
      });

      expect(media.map(({ query }) => query)).toEqual([
        `(min-width: ${min})`,
        `(max-width: ${max})`,
      ]);
      for (const section of ['navbar', 'aside'] as const) {
        expect(media[1].styles[`--app-shell-${section}-width`]).toBe('100%');
        expect(Boolean(media[1].styles[`--app-shell-${section}-transform`])).toBe(mobile);
      }
    }
  });
});
