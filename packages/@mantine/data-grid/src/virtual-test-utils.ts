/**
 * jsdom reports a zero-sized layout, which makes `@tanstack/virtual-core`
 * render nothing. Giving the virtual scroll container a client size and
 * elements an offset size lets the virtual body render its first rows in tests.
 */
export function mockVirtualViewport(height = 300, width = 800) {
  const proto = HTMLElement.prototype;
  const originalHeight = Object.getOwnPropertyDescriptor(proto, 'offsetHeight');
  const originalWidth = Object.getOwnPropertyDescriptor(proto, 'offsetWidth');
  const originalClientHeight = Object.getOwnPropertyDescriptor(proto, 'clientHeight');
  const originalClientWidth = Object.getOwnPropertyDescriptor(proto, 'clientWidth');

  Object.defineProperty(proto, 'offsetHeight', { configurable: true, get: () => height });
  Object.defineProperty(proto, 'offsetWidth', { configurable: true, get: () => width });
  Object.defineProperty(proto, 'clientHeight', {
    configurable: true,
    get(this: HTMLElement) {
      return this.classList.contains('mantine-DataGrid-virtualScrollContainer') ? height : 0;
    },
  });
  Object.defineProperty(proto, 'clientWidth', {
    configurable: true,
    get(this: HTMLElement) {
      return this.classList.contains('mantine-DataGrid-virtualScrollContainer') ? width : 0;
    },
  });

  return () => {
    if (originalHeight) {
      Object.defineProperty(proto, 'offsetHeight', originalHeight);
    } else {
      delete (proto as any).offsetHeight;
    }
    if (originalWidth) {
      Object.defineProperty(proto, 'offsetWidth', originalWidth);
    } else {
      delete (proto as any).offsetWidth;
    }
    if (originalClientHeight) {
      Object.defineProperty(proto, 'clientHeight', originalClientHeight);
    } else {
      delete (proto as any).clientHeight;
    }
    if (originalClientWidth) {
      Object.defineProperty(proto, 'clientWidth', originalClientWidth);
    } else {
      delete (proto as any).clientWidth;
    }
  };
}
