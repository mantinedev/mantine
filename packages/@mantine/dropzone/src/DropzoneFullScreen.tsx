import { useEffect, useRef, useState } from 'react';
import {
  BasePortalProps,
  Box,
  BoxProps,
  ElementProps,
  factory,
  Factory,
  getDefaultZIndex,
  OptionalPortal,
  StylesApiProps,
  useProps,
  useResolvedStylesApi,
  useStyles,
} from '@mantine/core';
import { useIsomorphicEffect } from '@mantine/hooks';
import { Dropzone, DropzoneProps, DropzoneStylesNames, DropzoneVariant } from './Dropzone';
import classes from './Dropzone.module.css';

export type DropzoneFullScreenStylesNames = DropzoneStylesNames | 'fullScreen';

export interface DropzoneFullScreenProps
  extends
    BoxProps,
    Omit<DropzoneProps, 'styles' | 'classNames' | 'vars' | 'variant' | 'attributes'>,
    StylesApiProps<DropzoneFullScreenFactory>,
    ElementProps<'div', 'onDragLeave' | 'onDragOver' | 'onDrop' | 'onDragEnter'> {
  /** Determines whether user can drop files to browser window @default true @category behavior */
  active?: boolean;

  /** Z-index value @default 9999 */
  zIndex?: React.CSSProperties['zIndex'];

  /** Determines whether component should be rendered within `Portal` @default true */
  withinPortal?: boolean;

  /** Props to pass down to the portal when withinPortal is `true` */
  portalProps?: Omit<BasePortalProps, 'withinPortal'>;
}

export type DropzoneFullScreenFactory = Factory<{
  props: DropzoneFullScreenProps;
  ref: HTMLDivElement;
  stylesNames: DropzoneFullScreenStylesNames;
  variant: DropzoneVariant;
}>;

const defaultProps = {
  maxSize: Infinity,
  activateOnDrag: true,
  dragEventsBubbling: true,
  activateOnKeyboard: true,
  active: true,
  zIndex: getDefaultZIndex('max'),
  withinPortal: true,
} satisfies Partial<DropzoneFullScreenProps>;

function useFileValidation(visible: boolean, inert: boolean) {
  const restoreRef = useRef<((inert: boolean) => void) | null>(null);

  useIsomorphicEffect(() => {
    if (visible || inert) {
      restoreRef.current?.(inert);
    }
  }, [visible, inert]);

  useIsomorphicEffect(() => () => restoreRef.current?.(true), []);

  return (event: React.SyntheticEvent<HTMLDivElement>) => {
    const wrapper = event.currentTarget;
    const file = event.target as HTMLInputElement;
    const root = file.parentElement;
    if (
      visible ||
      inert ||
      restoreRef.current ||
      file.type !== 'file' ||
      root?.parentElement !== wrapper
    ) {
      return;
    }

    const wrapperVisibility = wrapper.style.visibility;
    const inputVisibility = file.style.visibility;
    const siblings = Array.from(root.children).filter(
      (child) => child !== file && !child.hasAttribute('inert')
    );
    siblings.forEach((child) => child.setAttribute('inert', ''));
    wrapper.style.visibility = 'hidden';
    file.style.visibility = 'visible';
    wrapper.removeAttribute('inert');
    file.getBoundingClientRect();

    const restore = () => restoreRef.current?.(true);
    const timeout = window.setTimeout(() => {
      if ((file.getRootNode() as Document | ShadowRoot).activeElement !== file) {
        restore();
      }
    }, 0);

    restoreRef.current = (restoreInert) => {
      window.clearTimeout(timeout);
      file.removeEventListener('blur', restore);
      wrapper.toggleAttribute('inert', restoreInert);
      wrapper.style.visibility = wrapperVisibility;
      file.style.visibility = inputVisibility;
      siblings.forEach((child) => child.removeAttribute('inert'));
      restoreRef.current = null;
    };
    file.addEventListener('blur', restore);
  };
}

export const DropzoneFullScreen = factory<DropzoneFullScreenFactory>((_props) => {
  const props = useProps('DropzoneFullScreen', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    active,
    onDrop,
    onReject,
    zIndex,
    withinPortal,
    portalProps,
    attributes,
    mod,
    ...others
  } = props;

  const getStyles = useStyles<DropzoneFullScreenFactory>({
    name: 'DropzoneFullScreen',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    rootSelector: 'fullScreen',
  });

  const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<DropzoneFullScreenFactory>({
    classNames,
    styles,
    props,
  });

  const [counter, setCounter] = useState(0);
  const visible = active && counter > 0;
  const handleInvalid = useFileValidation(visible, !!attributes?.fullScreen?.inert);

  const handleDragEnter = (event: DragEvent) => {
    if (event.dataTransfer?.types.includes('Files')) {
      setCounter((prev) => prev + 1);
    }
  };

  const handleDragLeave = (event: DragEvent) => {
    if (event.dataTransfer?.types.includes('Files')) {
      setCounter((prev) => Math.max(0, prev - 1));
    }
  };

  useEffect(() => {
    if (!active) {
      setCounter(0);
      return undefined;
    }

    document.addEventListener('dragenter', handleDragEnter, false);
    document.addEventListener('dragleave', handleDragLeave, false);

    return () => {
      document.removeEventListener('dragenter', handleDragEnter, false);
      document.removeEventListener('dragleave', handleDragLeave, false);
    };
  }, [active]);

  return (
    <OptionalPortal {...portalProps} withinPortal={withinPortal}>
      <Box
        {...getStyles('fullScreen', {
          style: { opacity: visible ? 1 : 0, pointerEvents: visible ? 'all' : 'none', zIndex },
        })}
        inert={!visible || attributes?.fullScreen?.inert}
        onInvalidCapture={(event) => {
          handleInvalid(event);
          attributes?.fullScreen?.onInvalidCapture?.(event);
        }}
      >
        <Dropzone
          activateOnClick={false}
          {...others}
          classNames={resolvedClassNames}
          styles={resolvedStyles}
          unstyled={unstyled}
          className={classes.dropzone}
          onDrop={(files: any) => {
            onDrop?.(files);
            setCounter(0);
          }}
          onReject={(files: any) => {
            onReject?.(files);
            setCounter(0);
          }}
        />
      </Box>
    </OptionalPortal>
  );
});

DropzoneFullScreen.classes = classes;
DropzoneFullScreen.displayName = '@mantine/dropzone/DropzoneFullScreen';

export type DropzoneFullScreenType = typeof DropzoneFullScreen;
