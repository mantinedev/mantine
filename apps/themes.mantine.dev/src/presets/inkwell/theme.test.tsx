import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import { DEFAULT_THEME, MantineProvider, mergeMantineTheme } from '@mantine/core';
import { DueChip } from './Chips';
import { initialOrders } from './data';
import { cssVariablesResolver, theme } from './theme';

describe('Inkwell dark color contrast', () => {
  it('uses dark text on the overdue badge color', () => {
    const resolved = cssVariablesResolver(mergeMantineTheme(DEFAULT_THEME, theme)).dark;

    expect(resolved['--mantine-color-vermilion-filled']).toBe('var(--mantine-color-vermilion-5)');
    expect(resolved['--mantine-color-vermilion-contrast']).toBe('var(--mantine-color-black)');
    expect(resolved['--mantine-primary-color-contrast']).toBe('var(--mantine-color-white)');
  });

  it('opts the overdue badge into automatic contrast', () => {
    const overdue = initialOrders.find((order) => order.due < 0 && order.stage !== 'pickup')!;

    render(
      <MantineProvider theme={theme}>
        <DueChip order={overdue} />
      </MantineProvider>
    );

    expect(
      screen
        .getByText(/Overdue/)
        .closest('[data-tone="late"]')
        ?.getAttribute('style')
    ).toContain('--badge-color: var(--mantine-color-vermilion-contrast)');
  });
});
