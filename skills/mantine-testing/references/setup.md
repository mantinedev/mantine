# Setup

## Render helper

```tsx
// test-utils/render.tsx
import { render as testingLibraryRender } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { theme } from '../src/theme';

export function render(ui: React.ReactNode) {
  return testingLibraryRender(ui, {
    wrapper: ({ children }) => (
      <MantineProvider theme={theme} env="test">
        {children}
      </MantineProvider>
    ),
  });
}

// test-utils/index.ts
import userEvent from '@testing-library/user-event';
export * from '@testing-library/react';
export { render } from './render';
export { userEvent };
```

`env="test"` skips `Transition` animations and renders `OptionalPortal` children inline. Use the shared helper for ordinary tests. For real portal placement or transition timing, render under `env="default"` and await the result.

## jsdom stubs

Put missing APIs in `jest.setup.ts` or `vitest.setup.ts` (with `vi.fn` and `@testing-library/jest-dom/vitest`):

```ts
import '@testing-library/jest-dom';

const { getComputedStyle } = window;
window.getComputedStyle = (elt) => getComputedStyle(elt);
window.HTMLElement.prototype.scrollIntoView = () => {};

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
window.ResizeObserver = ResizeObserver;

if (!document.fonts) {
  Object.defineProperty(document, 'fonts', {
    value: { addEventListener: () => {}, removeEventListener: () => {} },
    configurable: true,
  });
}
```

- `matches: false` selects the base picker layout. For desktop behavior, match the relevant `min-width` query before rendering. Check CSS visibility (`hiddenFrom`/`visibleFrom`) in a browser.
- `document.fonts` is needed by `Textarea autosize`; keep the stub `configurable` so a test can
  override it.
- `RichTextEditor` (tiptap/ProseMirror) measures the selection with layout APIs jsdom lacks; add
  `document.elementFromPoint = () => null`, `Range.prototype.getClientRects = () => []`,
  `Range.prototype.getBoundingClientRect = () => emptyRect` and
  `Element.prototype.getClientRects = () => []` when the component renders an editor.
- `URL.createObjectURL` / `revokeObjectURL` are stubbed when a component previews files
  (Node's implementation rejects jsdom `File` objects).
- If `structuredClone` is missing, provide a compatible polyfill. A JSON round trip loses dates and `undefined`.
- Never put these stubs inside a test file: they belong to the setup file, once.

## Runners

Use the runner the project already has; look at `package.json` scripts and the config file, not
at the version string of a dependency.

- jest: `testEnvironment: 'jest-environment-jsdom'`, `setupFilesAfterEnv: ['<rootDir>/jest.setup.ts']`,
  `@swc/jest` (or `babel-jest`) as the transform so `jest.mock` calls are hoisted above the imports,
  `moduleNameMapper` for the path aliases and `'\\.(css)$': 'identity-obj-proxy'` for CSS modules.
  With the automatic JSX runtime (`jsc.transform.react.runtime: 'automatic'`) no `React` global is
  needed.
- vitest: `environment: 'jsdom'`, `globals: true`, `setupFiles`, `include: ['src/**/*.test.tsx']`.

Equivalents, jest → vitest: `jest.fn` → `vi.fn`; `jest.spyOn` → `vi.spyOn`; `jest.mock(path,
factory)` → `vi.mock(path, factory)` with shared mocks declared in `vi.hoisted`;
`jest.useFakeTimers({ now, advanceTimers: true })` → `vi.useFakeTimers({ toFake: ['Date'] })` +
`vi.setSystemTime(now)`; `jest.advanceTimersByTimeAsync` → `vi.advanceTimersByTimeAsync`;
`jest.useRealTimers` → `vi.useRealTimers`; `jest.restoreAllMocks` → `vi.restoreAllMocks`.
- Tests must pass with `--run`/`--ci` in both; do not rely on watch mode or on test order.
