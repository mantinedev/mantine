import { use, useRef, useState } from 'react';
import { useIsomorphicEffect } from '@mantine/hooks';
import { Box, getBreakpointValue, rem, useDirection, useMantineTheme } from '../../../core';
import { AppShellStaticPanelsContext, useAppShellContext } from '../AppShell.context';
import { AppShellResizeSection } from '../AppShell.types';
import { clampResizeSize, getCollapseState } from '../use-app-shell-resize/clamp-resize-size';
import { getResizeDelta, RESIZE_SECTIONS } from '../use-app-shell-resize/resize-section-config';
import { getSafeAreaInset } from '../use-app-shell-resize/safe-area-inset';

interface AppShellResizeHandleProps {
  section: AppShellResizeSection;
  sectionId: string;
}

const LABELS: Record<AppShellResizeSection, string> = {
  navbar: 'Resize navbar',
  aside: 'Resize aside',
  header: 'Resize header',
  footer: 'Resize footer',
};

const KEYBOARD_STEP = 10;
const KEYBOARD_SHIFT_STEP = 50;

const KEY_DELTAS: Record<string, { deltaX: number; deltaY: number }> = {
  ArrowRight: { deltaX: 1, deltaY: 0 },
  ArrowLeft: { deltaX: -1, deltaY: 0 },
  ArrowDown: { deltaX: 0, deltaY: 1 },
  ArrowUp: { deltaX: 0, deltaY: -1 },
};

interface PreviousBodyStyles {
  userSelect: string;
  webkitUserSelect: string;
  cursor: string;
}

function getPanelValue(width: number, bounds?: React.AriaAttributes) {
  const value = Math.round(width);
  if (!bounds) {
    return value;
  }

  const min = Number(bounds['aria-valuemin']?.toString().trim() || NaN);
  const max = Number(bounds['aria-valuemax']?.toString().trim() || NaN);
  return Number.isFinite(min) && Number.isFinite(max) && min <= max
    ? Math.min(max, Math.max(min, value))
    : value;
}

function setPanelValue(handle: HTMLElement, value: number | string | null | undefined) {
  const next = value == null ? null : String(value);
  if (handle.getAttribute('aria-valuenow') !== next) {
    if (next === null) {
      handle.removeAttribute('aria-valuenow');
    } else {
      handle.setAttribute('aria-valuenow', next);
    }
  }
}

function restoreBodyStyleProperty(property: string, value: string) {
  if (value) {
    document.body.style.setProperty(property, value);
  } else {
    document.body.style.removeProperty(property);
  }
}

export function AppShellResizeHandle({ section, sectionId }: AppShellResizeHandleProps) {
  const ctx = useAppShellContext();
  const controller = ctx.resize;

  const handleRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({ startSize: 0, startX: 0, startY: 0, size: 0, moved: false });
  const activePointerIdRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const previousBodyStylesRef = useRef<PreviousBodyStyles | null>(null);
  const { dir } = useDirection();
  const theme = useMantineTheme();

  const config = RESIZE_SECTIONS[section];
  const options = controller?.options[section] ?? {};

  const getViewportPx = () =>
    config.axis === 'horizontal' ? window.innerWidth : window.innerHeight;

  const [viewportPx, setViewportPx] = useState(0);
  const [fallbackValue, setFallbackValue] = useState<number>();
  const panelWidthRef = useRef<number | undefined>(undefined);
  const syncPanelRef = useRef<((refresh?: boolean) => void) | null>(null);

  const getViewportMax = () => getViewportPx() / theme.scale;

  const measureSectionSize = (sectionElement: HTMLElement) => {
    const rect = sectionElement.getBoundingClientRect();
    const rawSize = config.axis === 'horizontal' ? rect.width : rect.height;
    const safeAreaInset = getSafeAreaInset(sectionElement, config.safeAreaVariable);
    return (rawSize - safeAreaInset) / theme.scale;
  };

  const applyPreview = (size: number) => {
    const root = ctx.rootRef.current;
    if (!root) {
      return;
    }

    const value = rem(size);
    root.style.setProperty(config.sizeVariable, value);

    if (ctx.resizeOffsets[section]) {
      root.style.setProperty(config.offsetVariable, value);
    }
  };

  const clearPreview = () => {
    const root = ctx.rootRef.current;
    if (!root) {
      return;
    }

    root.style.removeProperty(config.sizeVariable);
    root.style.removeProperty(config.offsetVariable);
  };

  const stopListeners = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    activePointerIdRef.current = null;

    const previousBodyStyles = previousBodyStylesRef.current;
    previousBodyStylesRef.current = null;
    if (previousBodyStyles) {
      restoreBodyStyleProperty('user-select', previousBodyStyles.userSelect);
      restoreBodyStyleProperty('-webkit-user-select', previousBodyStyles.webkitUserSelect);
      restoreBodyStyleProperty('cursor', previousBodyStyles.cursor);
    }
  };

  const cancelResize = () => {
    controller?.reportCollapse(
      section,
      getCollapseState(dragRef.current.startSize, options.collapseThreshold)
    );
    controller?.endResize(section, null);
  };

  const updateDragValue = (size?: number) => {
    if (syncPanelRef.current) {
      syncPanelRef.current();
    } else if (size !== undefined) {
      handleRef.current?.setAttribute('aria-valuenow', String(Math.round(size)));
    }
  };

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerId !== activePointerIdRef.current) {
      return;
    }

    dragRef.current.moved = true;

    const delta =
      getResizeDelta({
        section,
        deltaX: event.clientX - dragRef.current.startX,
        deltaY: event.clientY - dragRef.current.startY,
        dir,
      }) / theme.scale;

    const rawSize = dragRef.current.startSize + delta;
    const size = clampResizeSize({
      size: rawSize,
      min: options.min,
      max: options.max,
      viewportMax: getViewportMax(),
    });

    dragRef.current.size = size;
    applyPreview(size);
    updateDragValue(size);
    controller?.previewResize(section, size);
    controller?.reportCollapse(section, getCollapseState(rawSize, options.collapseThreshold));
  };

  const onPointerUp = (event: PointerEvent) => {
    if (event.pointerId !== activePointerIdRef.current) {
      return;
    }

    stopListeners();

    if (!dragRef.current.moved) {
      controller?.endResize(section, null);
      return;
    }

    controller?.endResize(section, dragRef.current.size);
  };

  const onPointerCancel = (event: PointerEvent) => {
    if (event.pointerId !== activePointerIdRef.current) {
      return;
    }

    stopListeners();
    clearPreview();
    updateDragValue();
    cancelResize();
  };

  const onDragKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') {
      return;
    }

    event.preventDefault();
    stopListeners();
    clearPreview();
    updateDragValue(dragRef.current.startSize);
    cancelResize();
  };

  const getCurrentSize = () => {
    const size = controller?.[section].size;
    if (size !== undefined) {
      return size;
    }

    const sectionElement = handleRef.current?.parentElement;
    if (!sectionElement) {
      return 0;
    }

    return measureSectionSize(sectionElement);
  };

  const commitKeyboardSize = (size: number) => {
    controller?.initCollapse(
      section,
      getCollapseState(getCurrentSize(), options.collapseThreshold)
    );
    controller?.reportCollapse(section, getCollapseState(size, options.collapseThreshold));
    controller?.endResize(
      section,
      clampResizeSize({
        size,
        min: options.min,
        max: options.max,
        viewportMax: getViewportMax(),
      })
    );
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? KEYBOARD_SHIFT_STEP : KEYBOARD_STEP;

    if (event.key === 'Home') {
      event.preventDefault();
      commitKeyboardSize(options.min ?? 0);
      return;
    }

    if (event.key === 'End') {
      event.preventDefault();
      commitKeyboardSize(options.max ?? getViewportMax());
      return;
    }

    const keyDelta = KEY_DELTAS[event.key];
    if (!keyDelta) {
      return;
    }

    const direction = getResizeDelta({ section, ...keyDelta, dir });
    if (direction === 0) {
      return;
    }

    event.preventDefault();
    commitKeyboardSize(getCurrentSize() + direction * step);
  };

  const onDoubleClick = () => {
    clearPreview();
    controller?.[section].reset();
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) {
      return;
    }

    if (abortRef.current !== null) {
      return;
    }

    const sectionElement = handleRef.current?.parentElement;
    if (!sectionElement) {
      return;
    }

    const startSize = measureSectionSize(sectionElement);
    dragRef.current = {
      startSize,
      startX: event.clientX,
      startY: event.clientY,
      size: startSize,
      moved: false,
    };
    activePointerIdRef.current = event.pointerId;
    controller?.initCollapse(section, getCollapseState(startSize, options.collapseThreshold));

    const abortController = new AbortController();
    abortRef.current = abortController;
    const { signal } = abortController;

    previousBodyStylesRef.current = {
      userSelect: document.body.style.getPropertyValue('user-select'),
      webkitUserSelect: document.body.style.getPropertyValue('-webkit-user-select'),
      cursor: document.body.style.getPropertyValue('cursor'),
    };
    document.body.style.setProperty('user-select', 'none');
    document.body.style.setProperty('-webkit-user-select', 'none');
    document.body.style.setProperty(
      'cursor',
      config.axis === 'horizontal' ? 'col-resize' : 'row-resize'
    );
    controller?.startResize(section);

    document.addEventListener('pointermove', onPointerMove, { signal });
    document.addEventListener('pointerup', onPointerUp, { signal });
    document.addEventListener('pointercancel', onPointerCancel, { signal });
    document.addEventListener('keydown', onDragKeyDown, { signal });
  };

  useIsomorphicEffect(() => {
    if (controller && controller.activeSection !== section) {
      clearPreview();
    }
  }, [controller?.activeSection, controller?.[section].size]);

  useIsomorphicEffect(() => {
    setViewportPx(getViewportPx());

    const handleWindowResize = () => setViewportPx(getViewportPx());
    window.addEventListener('resize', handleWindowResize);
    return () => window.removeEventListener('resize', handleWindowResize);
  }, [config.axis]);

  const panel =
    section === 'navbar' || section === 'aside'
      ? use(AppShellStaticPanelsContext)?.[section]
      : undefined;
  const panelBreakpoint = panel?.breakpoint;
  const isPanel = panelBreakpoint !== undefined;
  const breakpoint = isPanel ? getBreakpointValue(panelBreakpoint, theme.breakpoints) : undefined;
  const collapsed = panel?.collapsed ?? false;
  const isVertical = config.axis === 'vertical';
  const scale = isPanel || isVertical ? theme.scale : undefined;
  const viewportMax = viewportPx / theme.scale;
  const handleProps: React.HTMLAttributes<HTMLDivElement> = {
    'aria-valuemin': options.min ?? 0,
    'aria-valuemax': Math.round(Math.min(options.max ?? viewportMax, viewportMax)),
    ...(controller?.[section].enabled && ctx.getStyles('resizeHandle')),
  };
  const authored = 'aria-valuenow' in handleProps;
  const panelBounds = isPanel && !collapsed ? handleProps : undefined;
  const committedSize = controller?.[section].size;
  const committedValue =
    committedSize === undefined
      ? undefined
      : viewportPx > 0 && committedSize !== 0
        ? getPanelValue(Math.min(committedSize, viewportMax), panelBounds)
        : Math.round(committedSize);
  const active = controller?.[section].active;
  const measureSize = !active && !authored && committedSize === undefined;
  const measurePanel = isPanel && measureSize;
  const observePanel = measurePanel && !collapsed;
  const observeHeight =
    isVertical && controller?.[section].enabled && measureSize && viewportPx > 0;
  const heightMin = observeHeight ? handleProps['aria-valuemin'] : undefined;
  const heightMax = observeHeight ? handleProps['aria-valuemax'] : undefined;

  const syncHeight = (element: HTMLElement) => {
    const height = measureSectionSize(element);
    const value = getPanelValue(height, height === 0 ? undefined : handleProps);
    setFallbackValue(value);
    if (handleRef.current) {
      setPanelValue(handleRef.current, value);
    }
  };

  useIsomorphicEffect(() => {
    if (observeHeight && handleRef.current?.parentElement && activePointerIdRef.current === null) {
      syncHeight(handleRef.current.parentElement);
    } else if (measurePanel && viewportPx > 0 && activePointerIdRef.current === null) {
      panelWidthRef.current = getCurrentSize();
    } else if (!isVertical && !isPanel && !syncPanelRef.current && committedSize === undefined) {
      setFallbackValue(Math.round(getCurrentSize()));
    }
  }, [
    committedSize,
    viewportPx,
    measurePanel,
    observeHeight,
    heightMin,
    heightMax,
    collapsed,
    breakpoint,
    scale,
  ]);

  useIsomorphicEffect(() => {
    const handle = handleRef.current;
    if (!handle || (!isPanel && !syncPanelRef.current)) {
      return;
    }

    if (!isPanel && !active && activePointerIdRef.current === null) {
      syncPanelRef.current = null;
      const value = committedValue ?? Math.round(getCurrentSize());
      setFallbackValue(value);
      setPanelValue(handle, authored ? handleProps['aria-valuenow'] : value);
      return;
    }

    const declared = authored ? handleProps['aria-valuenow'] : committedValue;
    if ((authored || (!active && declared !== undefined)) && !Object.is(fallbackValue, declared)) {
      setFallbackValue(() => declared);
    }

    syncPanelRef.current = (refresh = true) => {
      const drag = activePointerIdRef.current === null ? null : dragRef.current;
      if (authored || (!drag?.moved && committedValue !== undefined)) {
        setPanelValue(handle, declared);
      } else if (viewportPx > 0) {
        if (!drag && refresh) {
          panelWidthRef.current = getCurrentSize();
        }
        const width = drag?.size ?? panelWidthRef.current;
        if (width !== undefined) {
          setPanelValue(handle, getPanelValue(width, panelBounds));
        }
      }
    };
    syncPanelRef.current(false);
  });

  useIsomorphicEffect(() => {
    const element = handleRef.current?.parentElement;
    if ((!observePanel && !observeHeight) || !element || typeof ResizeObserver === 'undefined') {
      return;
    }

    let disposed = false;
    let previousSize: number | undefined;
    const observer = new ResizeObserver(([entry]) => {
      if (disposed || !element.isConnected || activePointerIdRef.current !== null) {
        return;
      }

      const box = entry?.borderBoxSize?.[0];
      const size = observeHeight ? box?.blockSize : box?.inlineSize;
      if (size === undefined || size !== previousSize) {
        previousSize = size;
        if (observeHeight) {
          syncHeight(element);
        } else {
          syncPanelRef.current?.();
        }
      }
    });
    observer.observe(element, { box: 'border-box' });
    return () => {
      disposed = true;
      observer.disconnect();
    };
  }, [observePanel, observeHeight, heightMin, heightMax, scale]);

  useIsomorphicEffect(
    () => () => {
      const wasDragging = abortRef.current !== null;
      stopListeners();
      clearPreview();

      if (wasDragging) {
        cancelResize();
      }
    },
    []
  );

  if (!controller?.[section].enabled) {
    return null;
  }

  return (
    <Box
      ref={handleRef}
      role="separator"
      tabIndex={0}
      aria-label={options.label ?? LABELS[section]}
      aria-controls={sectionId}
      aria-orientation={config.orientation}
      aria-valuenow={isPanel && active ? fallbackValue : (committedValue ?? fallbackValue)}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
      onDoubleClick={onDoubleClick}
      mod={{ section, orientation: config.orientation, active: controller[section].active }}
      {...handleProps}
    />
  );
}

AppShellResizeHandle.displayName = '@mantine/core/AppShellResizeHandle';
