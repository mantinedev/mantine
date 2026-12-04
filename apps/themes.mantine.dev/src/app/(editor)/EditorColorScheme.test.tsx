import { StrictMode } from 'react';
import { describe, expect, it, jest } from '@jest/globals';
import { render } from '@testing-library/react';
import { EditorThemeProvider } from './EditorColorScheme';

let mockPathname = '/typography/';
jest.mock('next/navigation', () => ({ usePathname: () => mockPathname }));

describe('editor color scheme', () => {
  it('keeps Shadows light and restores the saved scheme on the next route', () => {
    const storageKey = 'mantine-color-scheme-value';
    const page = () => (
      <StrictMode>
        <EditorThemeProvider>Page</EditorThemeProvider>
      </StrictMode>
    );
    localStorage.setItem(storageKey, 'dark');
    try {
      mockPathname = '/typography/';
      const { rerender } = render(page());
      expect(document.documentElement.dataset.mantineColorScheme).toBe('dark');

      mockPathname = '/shadows-generator/';
      rerender(page());
      expect(document.documentElement.dataset.mantineColorScheme).toBe('light');
      expect(localStorage.getItem(storageKey)).toBe('dark');

      mockPathname = '/colors-generator/';
      rerender(page());
      expect(document.documentElement.dataset.mantineColorScheme).toBe('dark');
    } finally {
      localStorage.removeItem(storageKey);
    }
  });
});
