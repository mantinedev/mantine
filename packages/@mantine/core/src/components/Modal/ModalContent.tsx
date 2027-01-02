import { useEffect, useState } from 'react';
import cx from 'clsx';
import { useMergedRef } from '@mantine/hooks';
import { CompoundStylesApiProps, factory, Factory, rem, useProps } from '../../core';
import { OverlayStackEntryContentProps } from '../../core/OverlayStack';
import { FocusTrap } from '../FocusTrap';
import { ModalBaseContentProps, useModalBaseContext } from '../ModalBase';
import { Paper } from '../Paper';
import { Transition } from '../Transition';
import { getCenteredStackOffset, getModalStackTransform } from './get-modal-stack-transform';
import { useModalContext } from './Modal.context';
import baseClasses from '../ModalBase/ModalBase.module.css';
import classes from './Modal.module.css';

export type ModalContentStylesNames = 'content' | 'inner';

export interface ModalContentProps
  extends
    ModalBaseContentProps,
    OverlayStackEntryContentProps,
    CompoundStylesApiProps<ModalContentFactory> {}

export type ModalContentFactory = Factory<{
  props: ModalContentProps;
  ref: HTMLDivElement;
  stylesNames: ModalContentStylesNames;
  compound: true;
}>;

export const ModalContent = factory<ModalContentFactory>((_props) => {
  const props = useProps('ModalContent', null, _props);
  const {
    classNames,
    className,
    style,
    styles,
    vars,
    children,
    __defaultLabel,
    __depth,
    __visible,
    __dragProgress,
    __instant,
    __stackActive,
    __topRect,
    __reportTopRect,
    ref,
    transitionProps,
    ...others
  }: typeof props & { __defaultLabel?: string } = props;

  const [contentNode, setContentNode] = useState<HTMLElement | null>(null);
  const mergedContentRef = useMergedRef(ref, setContentNode);

  const ctx = useModalContext();
  const baseCtx = useModalBaseContext();
  const Scroll: React.FC<any> = ctx.scrollAreaComponent || NativeScrollArea;

  const [releasing, setReleasing] = useState(false);
  const [prevDepth, setPrevDepth] = useState(__depth);
  const [contentSize, setContentSize] = useState<{ width: number; height: number } | null>(null);

  if (prevDepth !== __depth) {
    setPrevDepth(__depth);

    if (prevDepth !== undefined && prevDepth > 0 && __depth === 0) {
      setReleasing(true);
    }
  }

  useEffect(() => {
    if (!releasing) {
      return undefined;
    }

    const id = setTimeout(() => setReleasing(false), 220);
    return () => clearTimeout(id);
  }, [releasing, __depth]);

  const frozen = __depth !== undefined && !ctx.fullScreen && (__depth > 0 || releasing);

  useEffect(() => {
    if (!__reportTopRect || __depth !== 0) {
      return undefined;
    }

    const node = contentNode;

    if (!node) {
      return undefined;
    }

    const measure = () => {
      const { width, height } = node.getBoundingClientRect();
      __reportTopRect({ width, height });

      if (!frozen) {
        const width = node.clientWidth;
        const height = node.offsetHeight;
        setContentSize((current) =>
          current && current.width === width && current.height === height
            ? current
            : { width, height }
        );
      }
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(node);

    return () => observer.disconnect();
  }, [__reportTopRect, __depth, contentNode, frozen]);

  const stackOffset =
    __depth !== undefined && __depth > 0 && ctx.centered && !ctx.fullScreen && __topRect
      ? getCenteredStackOffset({
          topHeight: __topRect.height,
          ownHeight: contentSize?.height ?? null,
          depth: __depth,
        })
      : 0;

  const stackTransform =
    __depth !== undefined
      ? getModalStackTransform({
          depth: __depth,
          dragProgress: __dragProgress,
          offset: stackOffset,
        })
      : null;

  const stackSizeStyle: React.CSSProperties =
    __depth !== undefined && !ctx.fullScreen
      ? {
          maxWidth:
            __depth > 0 && __topRect
              ? `${__topRect.width - __depth * 14}px`
              : 'min(var(--modal-size), 100%)',
          ...(__depth > 0 &&
            __topRect && {
              maxHeight: `${__topRect.height - __depth * 14}px`,
            }),
          ...(frozen && { overflow: 'hidden' }),
        }
      : {};

  const contentStyles: React.HTMLAttributes<HTMLElement> = ctx.getStyles('content', {
    className,
    style,
    styles,
    classNames,
  });
  const innerStyles = ctx.getStyles('inner', { className, style, styles, classNames });
  const contentProps = baseCtx.getContentProps();
  const ariaLabelledBy =
    others['aria-labelledby'] ??
    contentProps['aria-labelledby'] ??
    (__defaultLabel && !others['aria-label'] ? contentStyles['aria-labelledby'] : undefined);
  const defaultLabel =
    ariaLabelledBy || others.title || contentStyles.title ? undefined : __defaultLabel;

  return (
    <Transition
      mounted={baseCtx.opened}
      transition="pop"
      {...baseCtx.transitionProps}
      onExited={() => {
        baseCtx.onExitTransitionEnd?.();
        baseCtx.transitionProps?.onExited?.();
      }}
      onEntered={() => {
        baseCtx.onEnterTransitionEnd?.();
        baseCtx.transitionProps?.onEntered?.();
      }}
      {...transitionProps}
      {...(__instant ? { exitDuration: 0 } : null)}
    >
      {(transitionStyles) => {
        const sizeTransition: React.CSSProperties =
          __depth === undefined
            ? {}
            : transitionStyles.transitionProperty
              ? {
                  transitionProperty: `${transitionStyles.transitionProperty}, max-width, max-height`,
                  transitionDuration: transitionStyles.transitionDuration,
                  transitionTimingFunction: transitionStyles.transitionTimingFunction,
                }
              : {
                  transitionProperty: 'max-width, max-height',
                  transitionDuration: '200ms',
                  transitionTimingFunction: 'ease',
                };

        return (
          <div
            {...innerStyles}
            data-stack-hidden={__visible === false || undefined}
            style={{
              ...innerStyles.style,
              ...(stackTransform && { transform: stackTransform.transform }),
              ...(__visible === false && { display: 'none' }),
            }}
            className={cx({ [baseClasses.inner]: !baseCtx.unstyled }, innerStyles.className)}
          >
            <FocusTrap active={baseCtx.focusTrapActive} innerRef={mergedContentRef}>
              <Paper
                {...contentStyles}
                aria-label={contentStyles['aria-label'] ?? defaultLabel}
                data-full-screen={ctx.fullScreen || undefined}
                data-modal-content
                data-stacked={__depth !== undefined || undefined}
                {...others}
                component="section"
                {...contentProps}
                aria-labelledby={ariaLabelledBy}
                aria-describedby={others['aria-describedby'] ?? contentProps['aria-describedby']}
                inert={__stackActive === false || undefined}
                style={[
                  contentStyles.style,
                  transitionStyles,
                  stackSizeStyle,
                  sizeTransition,
                  __stackActive === false ? { pointerEvents: 'none' } : undefined,
                ]}
                className={cx(
                  { [baseClasses.content]: !baseCtx.unstyled },
                  contentStyles.className
                )}
                unstyled={baseCtx.unstyled}
              >
                {__depth !== undefined ? (
                  <div
                    style={
                      frozen
                        ? {
                            display: 'block',
                            width: contentSize?.width
                              ? `${contentSize.width}px`
                              : 'min(var(--modal-size), 100%)',
                            flex: '0 0 auto',
                          }
                        : { display: 'contents' }
                    }
                  >
                    <Scroll
                      style={{
                        maxHeight: ctx.fullScreen
                          ? '100dvh'
                          : `calc(100dvh - (${rem(ctx.yOffset)} * 2))`,
                      }}
                    >
                      {children}
                    </Scroll>
                  </div>
                ) : (
                  <Scroll
                    style={{
                      maxHeight: ctx.fullScreen
                        ? '100dvh'
                        : `calc(100dvh - (${rem(ctx.yOffset)} * 2))`,
                    }}
                  >
                    {children}
                  </Scroll>
                )}
              </Paper>
            </FocusTrap>
          </div>
        );
      }}
    </Transition>
  );
});

ModalContent.classes = classes;
ModalContent.displayName = '@mantine/core/ModalContent';

function NativeScrollArea({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
