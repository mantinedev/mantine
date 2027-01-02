import { useEffect, useId, useLayoutEffect, useRef } from 'react';
import { IconDeviceDesktop, IconDeviceMobile, IconDeviceTablet } from '@tabler/icons-react';
import { parseAsInteger, parseAsStringLiteral, throttle, useQueryStates } from 'nuqs';
import { Button, Group, Text } from '@mantine/core';
import { useElementSize, useMediaQuery } from '@mantine/hooks';
import type { Configuration } from './configuration';
import { maxViewport, minViewport, ViewportHandle } from './ViewportHandle';
import { rulerHeight, ViewportRuler } from './ViewportRuler';
import classes from './Designer.module.css';

const devices = {
  Desktop: { width: 1280, height: 800 },
  Tablet: { width: 820, height: 900 },
  Phone: { width: 390, height: 700 },
};

const deviceNames = ['Desktop', 'Tablet', 'Phone'] as const;
const deviceIcons = {
  Desktop: IconDeviceDesktop,
  Tablet: IconDeviceTablet,
  Phone: IconDeviceMobile,
};
const viewportParams = { device: parseAsStringLiteral(deviceNames), width: parseAsInteger };

export function PreviewCanvas({ config, revision }: { config: Configuration; revision: number }) {
  const iframe = useRef<HTMLIFrameElement>(null);
  const frameId = useId();
  const { ref, width, height } = useElementSize();
  const small = useMediaQuery('(max-width: 48em)');
  const [viewport, setViewport] = useQueryStates(viewportParams, {
    limitUrlUpdates: throttle(200),
  });
  const device = viewport.device ?? (small ? 'Phone' : 'Desktop');
  const customWidth =
    viewport.width !== null && viewport.width >= minViewport && viewport.width <= maxViewport
      ? viewport.width
      : null;
  const size = { ...devices[device], width: customWidth ?? devices[device].width };
  const heightScale = Math.max(0, Math.min(1, (height - rulerHeight) / size.height));
  const trackWidth = Math.max(0, Math.min(width - 24, maxViewport * heightScale));
  const rulerScale = trackWidth / maxViewport;
  const narrowFrame = small
    ? Math.min(trackWidth * 0.8, minViewport * heightScale)
    : minViewport * rulerScale;
  const dragScale = (trackWidth - narrowFrame) / (maxViewport - minViewport);
  const frameWidth = narrowFrame + (size.width - minViewport) * dragScale;
  const scale = frameWidth / size.width;
  const resizeViewport = (nextWidth: number) =>
    setViewport({ device, width: nextWidth === devices[device].width ? null : nextWidth });

  useLayoutEffect(() => {
    const frame = iframe.current;
    if (!frame) {
      return;
    }
    const root = frame.contentDocument?.documentElement;
    root?.setAttribute('data-viewport-resizing', '');
    frame.style.width = `${size.width}px`;
    frame.style.height = `${size.height}px`;
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => root?.removeAttribute('data-viewport-resizing'));
    });
    return () => {
      cancelAnimationFrame(raf);
      root?.removeAttribute('data-viewport-resizing');
    };
  }, [size.width, size.height]);

  useEffect(() => {
    function sync() {
      iframe.current?.contentWindow?.postMessage(
        { type: 'shell-designer:update', config, revision },
        window.location.origin
      );
    }
    function receive(event: MessageEvent) {
      if (
        event.origin !== window.location.origin ||
        event.source !== iframe.current?.contentWindow
      ) {
        return;
      }
      if (event.data?.type === 'shell-designer:ready') {
        sync();
      }
    }
    window.addEventListener('message', receive);
    sync();
    return () => window.removeEventListener('message', receive);
  }, [config, revision]);

  return (
    <section aria-label="Layout preview">
      <Group className={classes.toolbar} justify="space-between" px="sm" gap="xs" wrap="nowrap">
        <Button.Group aria-label="Preview device">
          {deviceNames.map((name) => {
            const Icon = deviceIcons[name];
            return (
              <Button
                key={name}
                size="sm"
                px="sm"
                color="monochrome"
                variant={device === name && !customWidth ? 'filled' : 'default'}
                aria-pressed={device === name && !customWidth}
                onClick={() => setViewport({ device: name, width: null })}
              >
                <span className={classes.deviceLabel}>
                  <Icon size={17} stroke={1.6} aria-hidden />
                  {name}
                </span>
              </Button>
            );
          })}
        </Button.Group>
        <Text size="xs" className={classes.dimensions}>
          {size.width} × {size.height}
        </Text>
      </Group>
      <div className={classes.stage}>
        <div className={classes.fit} ref={ref}>
          <div className={classes.workbench} style={{ width: trackWidth }}>
            <ViewportRuler scale={rulerScale} width={size.width} onChange={resizeViewport} />
            <div
              className={classes.frame}
              style={{ width: frameWidth, height: size.height * scale }}
            >
              <div className={classes.frameClip}>
                <iframe
                  id={frameId}
                  ref={iframe}
                  title="Interactive AppShell layout"
                  src="/app-shell/preview/"
                  className={classes.iframe}
                  style={{ transform: `scale(${scale})` }}
                />
              </div>
              <ViewportHandle
                controls={frameId}
                scale={dragScale}
                width={size.width}
                onChange={resizeViewport}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
