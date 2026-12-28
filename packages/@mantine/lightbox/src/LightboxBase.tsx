import { useState } from 'react';
import { factory, Factory, useProps, VisuallyHidden } from '@mantine/core';
import { useLightboxContext } from './lightbox.context';
import { lightbox } from './lightbox.store';
import { ToolbarItems } from './lightbox.types';
import { LightboxCaption } from './LightboxCaption/LightboxCaption';
import { LightboxCloseButton } from './LightboxCloseButton/LightboxCloseButton';
import { LightboxNavigation } from './LightboxNavigation/LightboxNavigation';
import type { LightboxProviderComponent } from './LightboxProvider/LightboxProvider';
import {
  LightboxRoot,
  lightboxRootDefaultProps,
  LightboxRootProps,
  LightboxRootStylesNames,
} from './LightboxRoot/LightboxRoot';
import { LightboxSlide } from './LightboxSlide/LightboxSlide';
import { LightboxSlides } from './LightboxSlides/LightboxSlides';
import { LightboxThumbnails } from './LightboxThumbnails/LightboxThumbnails';
import { LightboxToolbar } from './LightboxToolbar/LightboxToolbar';

export type LightboxStylesNames = LightboxRootStylesNames;

export interface LightboxProps extends Omit<LightboxRootProps, 'children'> {
  /** Custom toolbar items, overrides default toolbar. Can be a function that receives the current lightbox state and handlers. @category appearance */
  toolbarItems?: ToolbarItems;

  /** Shows previous/next navigation arrows, they are not rendered when there is only one slide @default true @category appearance */
  withNavigation?: boolean;

  /** Custom lightbox layout, overrides the default layout built from compound components @category appearance */
  children?: React.ReactNode;
}

export type LightboxFactory = Factory<{
  props: LightboxProps;
  ref: HTMLDivElement;
  stylesNames: LightboxStylesNames;
  staticComponents: {
    Root: typeof LightboxRoot;
    Toolbar: typeof LightboxToolbar;
    Slides: typeof LightboxSlides;
    Slide: typeof LightboxSlide;
    Thumbnails: typeof LightboxThumbnails;
    Navigation: typeof LightboxNavigation;
    Caption: typeof LightboxCaption;
    CloseButton: typeof LightboxCloseButton;
    Provider: typeof LightboxProviderComponent;
    open: typeof lightbox.open;
    close: typeof lightbox.close;
    next: typeof lightbox.next;
    prev: typeof lightbox.prev;
    setIndex: typeof lightbox.setIndex;
  };
}>;

const defaultProps = {
  ...lightboxRootDefaultProps,
  withNavigation: true,
} satisfies Partial<LightboxProps>;

function formatZoom(scale: number) {
  const formatter = new Intl.NumberFormat(undefined, {
    style: 'percent',
    maximumFractionDigits: 3,
  });
  const percentage = formatter.format(scale);
  const nearest = Math.round(scale);
  return scale !== nearest && percentage === formatter.format(nearest)
    ? scale.toLocaleString(undefined, { style: 'percent', maximumSignificantDigits: 17 })
    : percentage;
}

function ZoomAnnouncement() {
  const { zoomFeedback: zoom } = useLightboxContext();
  const [previous, setPrevious] = useState({ zoom, text: '' });
  const sameImage =
    zoom?.session === previous.zoom?.session &&
    zoom?.index === previous.zoom?.index &&
    zoom?.src === previous.zoom?.src &&
    zoom?.srcSet === previous.zoom?.srcSet &&
    zoom?.sizes === previous.zoom?.sizes;

  if (!sameImage || zoom?.scale !== previous.zoom?.scale) {
    setPrevious({
      zoom,
      text: sameImage && zoom?.fromKeyboard ? formatZoom(zoom.scale) : '',
    });
  }

  return (
    <VisuallyHidden aria-live="polite" aria-atomic="true" aria-relevant="additions text">
      {previous.text}
    </VisuallyHidden>
  );
}

export const LightboxBase = factory<LightboxFactory>((_props) => {
  const props = useProps('Lightbox', defaultProps, _props);
  const { slides, toolbarItems, withNavigation, children, ...others } = props;

  return (
    <LightboxRoot {...others} slides={slides}>
      {children ?? (
        <>
          <ZoomAnnouncement />
          <LightboxToolbar toolbarItems={toolbarItems} />

          <LightboxSlides>
            {slides.map((slide, index) => (
              <LightboxSlide key={index} slide={slide} index={index} />
            ))}
          </LightboxSlides>

          {withNavigation && <LightboxNavigation />}
          <LightboxCaption />
          <LightboxThumbnails />
        </>
      )}
    </LightboxRoot>
  );
});
