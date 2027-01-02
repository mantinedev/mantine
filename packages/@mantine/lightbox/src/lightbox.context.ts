import { EmblaCarouselType } from 'embla-carousel';
import { createSafeContext, GetStylesApi } from '@mantine/core';
import { LightboxLabels, LightboxSlideData } from './lightbox.types';
import type { LightboxRootFactory } from './LightboxRoot/LightboxRoot';

export interface LightboxContextValue {
  getStyles: GetStylesApi<LightboxRootFactory>;
  labels: LightboxLabels;
  hasCustomDownloadLabel: boolean;
  opened: boolean;
  slides: LightboxSlideData[];
  currentIndex: number;
  setIndex: (index: number) => void;
  next: () => void;
  prev: () => void;
  onNavigationClick: (event: React.MouseEvent<HTMLButtonElement>, action: () => void) => void;
  getHandoffRef: (
    fallback: React.RefObject<HTMLButtonElement | null>
  ) => React.RefCallback<HTMLButtonElement>;
  embla: EmblaCarouselType | null;
  emblaRef: React.RefCallback<HTMLDivElement> | null;
  withZoom: boolean;
  withThumbnails: boolean;
  withFullscreen: boolean;
  withDownload: boolean;
  thumbnailsVisible: boolean;
  thumbnailsId: string;
  toggleThumbnails: () => void;
  isFullscreen: boolean;
  toggleFullscreen: () => void;
  zoomed: boolean;
  zoomFeedback: {
    session: number;
    index: number;
    src: string;
    srcSet?: string;
    sizes?: string;
    scale: number;
    fromKeyboard: boolean;
  } | null;
  toggleZoom: () => void;
  getImageZoomProps: () => Record<string, any>;
  onClose: () => void;
  loop: boolean;
  closeOnSwipeDown: boolean;
  transitionDuration: number;
}

export const [LightboxContextProvider, useLightboxContext] =
  createSafeContext<LightboxContextValue>('Lightbox component was not found in tree');
