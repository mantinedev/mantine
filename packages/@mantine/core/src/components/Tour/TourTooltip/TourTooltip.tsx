import { useEffect } from 'react';
import { flip, offset, shift, useFloating } from '@floating-ui/react';
import { useMergedRef, usePrevious } from '@mantine/hooks';
import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  useDirection,
  useProps,
} from '../../../core';
import { getFloatingPosition, FloatingPosition } from '../../../utils/Floating';
import { FocusTrap } from '../../FocusTrap';
import { Transition, type TransitionOverride } from '../../Transition';
import { pressAwareAutoUpdate } from '../press-aware-auto-update';
import { TourProgressContext, useTourContext, useTourOverlayContext } from '../Tour.context';
import { useTooltipAutoFocus } from '../use-tooltip-auto-focus';
import classes from '../Tour.module.css';

export type TourTooltipStylesNames = 'tooltip';

export interface TourTooltipProps
  extends BoxProps, CompoundStylesApiProps<TourTooltipFactory>, ElementProps<'div'> {
  /** Target element to position against */
  targetElement?: HTMLElement | null;

  /** Tooltip position @default 'bottom' */
  position?: FloatingPosition;

  /** Whether the tooltip is visible */
  mounted?: boolean;

  /** Transition props for the tooltip, merged with `transitionProps` of `Tour.Root` */
  transitionProps?: TransitionOverride;
}

export type TourTooltipFactory = Factory<{
  props: TourTooltipProps;
  ref: HTMLDivElement;
  stylesNames: TourTooltipStylesNames;
  compound: true;
}>;

const defaultProps: Partial<TourTooltipProps> = {
  position: 'bottom',
};

export const TourTooltip = factory<TourTooltipFactory>((_props) => {
  const props = useProps('TourTooltip', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    vars,
    targetElement,
    position,
    mounted,
    transitionProps,
    children,
    ref,
    role,
    tabIndex,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    ...others
  } = props;

  const ctx = useTourContext();
  const { dir } = useDirection();
  const { setTargetElement } = ctx;

  useEffect(() => {
    setTargetElement(targetElement ?? null);
    return () => setTargetElement(null);
  }, [targetElement, setTargetElement]);

  const { refs, floatingStyles } = useFloating({
    elements: { reference: targetElement },
    placement: getFloatingPosition(dir, position!),
    whileElementsMounted: pressAwareAutoUpdate,
    middleware: [offset(12), flip(), shift({ padding: 8, crossAxis: true })],
  });

  const tooltipStyles: React.HTMLAttributes<HTMLDivElement> = ctx.getStyles('tooltip', {
    className,
    classNames,
    style,
    styles,
  });
  const modal = { ...tooltipStyles, ...others }['aria-modal'];
  const interactive = useTourOverlayContext(ctx)?.interactive && modal !== true && modal !== 'true';
  const trapActive = !!mounted && ctx.withOverlay && !ctx.withOverlayInteraction && !interactive;
  const wasInteractive = usePrevious(mounted && interactive);
  const autoFocusRef = useTooltipAutoFocus({
    autoFocus: !!mounted && !trapActive,
    opened: !!mounted,
    step: ctx.step,
  });
  const transition = { ...ctx.transitionProps, ...transitionProps };
  const mergedRef = useMergedRef(refs.setFloating, autoFocusRef, ref);

  return (
    <Transition
      mounted={!!mounted}
      duration={transition.duration ?? 200}
      transition={transition.transition ?? 'fade'}
      timingFunction={transition.timingFunction}
    >
      {(transitionStyles) => (
        <FocusTrap active={trapActive} innerRef={mergedRef}>
          <Box
            role={role ?? 'dialog'}
            tabIndex={tabIndex ?? -1}
            aria-labelledby={ariaLabelledBy ?? (ctx.titleMounted ? ctx.titleId : undefined)}
            aria-label={
              ariaLabel ??
              (ctx.titleMounted ? undefined : ctx.labels.stepCounter(ctx.step + 1, ctx.stepsCount))
            }
            aria-describedby={ariaDescribedBy ?? (ctx.bodyMounted ? ctx.bodyId : undefined)}
            {...tooltipStyles}
            data-mantine-preserve-focus={(trapActive && wasInteractive) || undefined}
            data-centered={!targetElement || undefined}
            style={{
              ...tooltipStyles.style,
              ...(targetElement ? floatingStyles : {}),
              ...transitionStyles,
            }}
            {...others}
          >
            {trapActive && <FocusTrap.InitialFocus />}
            <TourProgressContext value={!!mounted}>{children}</TourProgressContext>
          </Box>
        </FocusTrap>
      )}
    </Transition>
  );
});

TourTooltip.classes = classes;
TourTooltip.displayName = '@mantine/core/TourTooltip';

export namespace TourTooltip {
  export type Props = TourTooltipProps;
}
