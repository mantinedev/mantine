import { isValidElement, useEffect, useId, useRef, useState } from 'react';
import { useMergedRef } from '@mantine/hooks';
import {
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  getShadow,
  getThemeColor,
  MantineColor,
  StylesApiProps,
  useProps,
  useStyles,
} from '../../core';
import { FocusTrap } from '../FocusTrap';
import { OptionalPortal, PortalProps } from '../Portal';
import { Transition, TransitionOverride } from '../Transition';
import { getOverlayHitPath } from './get-overlay-hit-path';
import { defaultLabels, TourLabels, TourProgressContext, TourProvider } from './Tour.context';
import { TourBeacon, TourBeaconProps } from './TourBeacon/TourBeacon';
import { TourBeaconPositioned } from './TourBeaconPositioned';
import { TourBody, TourBodyProps } from './TourBody/TourBody';
import { TourCloseButton, TourCloseButtonProps } from './TourCloseButton/TourCloseButton';
import { TourNavigation, TourNavigationProps } from './TourNavigation/TourNavigation';
import { TourOverlay, TourOverlayProps } from './TourOverlay/TourOverlay';
import { TourRoot, TourRootProps } from './TourRoot/TourRoot';
import { TourStep, TourStepProps } from './TourStep/TourStep';
import { TourTitle, TourTitleProps } from './TourTitle/TourTitle';
import { TourTooltip, TourTooltipProps } from './TourTooltip/TourTooltip';
import { useTooltipAutoFocus } from './use-tooltip-auto-focus';
import { useTour } from './use-tour';
import classes from './Tour.module.css';

export type TourStylesNames =
  | 'root'
  | 'overlay'
  | 'spotlight'
  | 'tooltip'
  | 'title'
  | 'body'
  | 'navigation'
  | 'closeButton'
  | 'stepCounter'
  | 'beacon'
  | 'beaconPulse'
  | 'navigationButton';

export type TourCssVariables = {
  root:
    | '--tour-z-index'
    | '--tour-overlay-color'
    | '--tour-tooltip-radius'
    | '--tour-tooltip-shadow'
    | '--tour-beacon-size'
    | '--tour-beacon-color'
    | '--tour-color';
};

export interface TourProps extends BoxProps, StylesApiProps<TourFactory>, ElementProps<'div'> {
  /** Whether the tour is active @default false @category state */
  active?: boolean;

  /** Called when the tour is closed @category state */
  onClose?: () => void;

  /** Controlled current step index @category state */
  step?: number;

  /** Uncontrolled default step index @default 0 @category state */
  defaultStep?: number;

  /** Called when step changes @category state */
  onStepChange?: (step: number) => void;

  /** Called when a step opens @category behavior */
  onStepOpen?: (step: number) => void;

  /** Called when a step closes @category behavior */
  onStepClose?: (step: number) => void;

  /** Tour mode @default "guided" @category behavior */
  mode?: 'guided' | 'beacon';

  /** Whether to display the overlay @default true @category appearance */
  withOverlay?: boolean;

  /** Whether pointer events pass through the spotlight cutout to the target element, the rest of the overlay keeps blocking clicks @default false @category behavior */
  withOverlayInteraction?: boolean;

  /** Whether to display the close button @default true @category appearance */
  withCloseButton?: boolean;

  /** Whether keyboard navigation is enabled in guided mode @default true @category behavior */
  withKeyboardNavigation?: boolean;

  /** Whether to scroll target elements into view @default true @category behavior */
  withScrollIntoView?: boolean;

  /** Custom scroll handler @category behavior */
  scrollToHandler?: (element: HTMLElement) => void;

  /** Padding around the spotlight cutout in px @default 8 @category appearance */
  spotlightPadding?: number;

  /** Border radius of the spotlight cutout in px @default 4 @category appearance */
  spotlightRadius?: number;

  /** Whether pressing Escape closes the tour @default true @category behavior */
  closeOnEscape?: boolean;

  /** Whether clicking the overlay closes the tour, with `withOverlayInteraction` only clicks outside the spotlight cutout close it @default false @category behavior */
  closeOnOverlayClick?: boolean;

  /** Labels for tour UI elements @category appearance */
  labels?: Partial<TourLabels>;

  /** Whether to render inside a portal @default true */
  withinPortal?: boolean;

  /** Props passed to the Portal component */
  portalProps?: Omit<PortalProps, 'children'>;

  /** z-index of the tour @default 10000 */
  zIndex?: string | number;

  /** Transition props for the tooltip @default { duration: 200, transition: 'pop' } @category appearance */
  transitionProps?: TransitionOverride;

  /** Duration of the tooltip position transition between steps in ms @default 300 @category appearance */
  stepTransitionDuration?: number;

  /** Max width of the tooltip, tooltip always takes this width if viewport allows @default 360 @category appearance */
  maxWidth?: number;

  /** Tour step overlay color @default "rgba(0, 0, 0, 0.5)" @category appearance */
  overlayColor?: string;

  /** Key of `theme.colors` or any valid CSS color, controls beacon color and `Tour.Navigation` next button color @default theme.primaryColor @category appearance */
  color?: MantineColor;

  /** Key of `theme.shadows` or any valid CSS box-shadow value, controls the tooltip shadow @default 'md' @category appearance */
  tooltipShadow?: string;

  /** Tour steps – `Tour.Step` elements must be direct children (arrays are supported, Fragments and wrapper components are not) @category appearance */
  children?: React.ReactNode;
}

export type TourFactory = Factory<{
  props: TourProps;
  ref: HTMLDivElement;
  stylesNames: TourStylesNames;
  vars: TourCssVariables;
  staticComponents: {
    Root: typeof TourRoot;
    Step: typeof TourStep;
    Overlay: typeof TourOverlay;
    Tooltip: typeof TourTooltip;
    Title: typeof TourTitle;
    Body: typeof TourBody;
    Navigation: typeof TourNavigation;
    Beacon: typeof TourBeacon;
    CloseButton: typeof TourCloseButton;
  };
}>;

const defaultProps = {
  active: false,
  mode: 'guided',
  withOverlay: true,
  withOverlayInteraction: false,
  withCloseButton: true,
  withKeyboardNavigation: true,
  withScrollIntoView: true,
  spotlightPadding: 8,
  closeOnEscape: true,
  closeOnOverlayClick: false,
  withinPortal: true,
  zIndex: 10000,
  transitionProps: { duration: 200, transition: 'pop' },
  maxWidth: 360,
  stepTransitionDuration: 300,
  overlayColor: 'rgba(0, 0, 0, 0.5)',
} satisfies Partial<TourProps>;

const varsResolver = createVarsResolver<TourFactory>(
  (theme, { zIndex, overlayColor, tooltipShadow, color }) => ({
    root: {
      '--tour-color': color ? getThemeColor(color, theme) : undefined,
      '--tour-z-index': zIndex?.toString(),
      '--tour-overlay-color': overlayColor,
      '--tour-tooltip-radius': undefined,
      '--tour-tooltip-shadow': getShadow(tooltipShadow),
      '--tour-beacon-size': undefined,
      '--tour-beacon-color': undefined,
    },
  })
);

const noop = () => {};

function getBeaconLabel(label: string, title: React.ReactNode) {
  return typeof title === 'string' || typeof title === 'number' ? `${label}: ${title}` : label;
}

function getBeaconDescription(
  title: React.ReactNode,
  attributes?: React.HTMLAttributes<HTMLElement>
) {
  if (
    isValidElement<{ children?: React.ReactNode }>(title) &&
    typeof title.type === 'string' &&
    ['strong', 'em', 'b', 'i', 'span'].includes(title.type) &&
    typeof title.props.children === 'string' &&
    Object.keys(title.props).length === 1 &&
    attributes?.['aria-label'] === undefined &&
    attributes?.['aria-labelledby'] === undefined &&
    attributes?.['aria-describedby'] === undefined &&
    attributes?.['aria-description'] === undefined &&
    attributes?.title === undefined &&
    attributes?.role === undefined
  ) {
    return title.props.children.trim().replace(/\s+/g, ' ') || undefined;
  }

  return undefined;
}

function isAvailablePanel(props?: Record<string, unknown>) {
  return (
    !props?.component &&
    !props?.renderRoot &&
    !props?.hidden &&
    !props?.inert &&
    props?.['aria-hidden'] !== true &&
    props?.['aria-hidden'] !== 'true'
  );
}

export const Tour = factory<TourFactory>((_props) => {
  const props = useProps('Tour', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    active,
    onClose,
    step: stepProp,
    defaultStep,
    onStepChange,
    onStepOpen,
    onStepClose,
    mode,
    withOverlay,
    withOverlayInteraction,
    withCloseButton,
    withKeyboardNavigation,
    withScrollIntoView,
    scrollToHandler,
    spotlightPadding,
    spotlightRadius,
    closeOnEscape,
    closeOnOverlayClick,
    labels: labelsProp,
    withinPortal,
    portalProps,
    zIndex,
    transitionProps,
    stepTransitionDuration,
    maxWidth,
    overlayColor,
    tooltipShadow,
    color,
    children,
    attributes,
    ...others
  } = props;

  const labels: TourLabels = { ...defaultLabels, ...labelsProp };
  const beacon = attributes?.beacon;
  const opensDialog =
    mode === 'beacon' &&
    isAvailablePanel({ ...attributes?.root, ...others }) &&
    isAvailablePanel(attributes?.tooltip) &&
    isAvailablePanel(beacon) &&
    (!beacon ||
      (!('onClick' in beacon) &&
        !('target' in beacon) &&
        !beacon.disabled &&
        beacon.role === undefined &&
        beacon['aria-disabled'] === undefined &&
        beacon['aria-haspopup'] === undefined &&
        beacon['aria-controls'] === undefined &&
        beacon['aria-expanded'] === undefined));
  const spotlightPaddingValue = spotlightPadding!;
  const id = useId();
  const maskId = `${id}-mask`;
  const [registeredTitleId, registerTitle] = useState<string | null>(null);
  const [registeredBodyId, registerBody] = useState<string | null>(null);
  const titleId = registeredTitleId ?? `${id}-title`;
  const bodyId = registeredBodyId ?? `${id}-body`;
  const titleMounted = registeredTitleId !== null;
  const bodyMounted = registeredBodyId !== null;
  const beaconToFocusRef = useRef<number | null>(null);

  const {
    steps,
    setStep,
    beaconOpenStep,
    openBeaconStep,
    close,
    displayStep,
    displayStepIndex,
    targetRect,
    floatingStyles,
    floatingRefs,
    isCentered,
    constrainedWidth,
    stepMoving,
    showTooltip,
    missingStep,
    clearExitedTarget,
  } = useTour({
    tourId: id,
    active,
    onClose,
    step: stepProp,
    defaultStep,
    onStepChange,
    onStepOpen,
    onStepClose,
    mode,
    withKeyboardNavigation,
    withScrollIntoView,
    scrollToHandler,
    closeOnEscape,
    maxWidth,
    stepTransitionDuration,
    children,
    stepComponent: TourStep,
  });

  useEffect(() => {
    if (!active || (missingStep && document.activeElement !== document.body)) {
      beaconToFocusRef.current = null;
    }
  }, [active, missingStep]);

  const resolvedSpotlightPadding = displayStep?.spotlightPadding ?? spotlightPaddingValue;
  const resolvedSpotlightRadius = displayStep?.spotlightRadius ?? spotlightRadius ?? 4;
  const resolvedWithOverlay = displayStep?.withOverlay ?? withOverlay;
  const focusTrapActive =
    showTooltip && mode === 'guided' && !!resolvedWithOverlay && !withOverlayInteraction;

  const autoFocusRef = useTooltipAutoFocus({
    autoFocus: showTooltip && !focusTrapActive,
    opened: showTooltip,
    step: displayStepIndex,
  });
  const tooltipMergedRef = useMergedRef(floatingRefs.setFloating, autoFocusRef);

  const getStyles = useStyles<TourFactory>({
    name: 'Tour',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    vars,
    varsResolver,
  });

  if (missingStep) {
    return null;
  }

  return (
    <TourProvider
      value={{
        getStyles,
        step: displayStepIndex,
        setStep,
        stepsCount: steps.length,
        close,
        withOverlay: !!resolvedWithOverlay,
        withOverlayInteraction: withOverlayInteraction!,
        withCloseButton: withCloseButton!,
        spotlightPadding: resolvedSpotlightPadding,
        spotlightRadius: resolvedSpotlightRadius,
        closeOnOverlayClick: closeOnOverlayClick!,
        transitionProps,
        color,
        labels,
        titleId,
        bodyId,
        titleMounted,
        bodyMounted,
        registerTitle,
        registerBody,
        setTargetElement: noop,
      }}
    >
      <OptionalPortal {...portalProps} withinPortal={withinPortal}>
        <Box {...getStyles('root')} {...others}>
          {resolvedWithOverlay && (
            <Transition
              mounted={showTooltip}
              duration={transitionProps?.duration ?? 200}
              transition="fade"
            >
              {(overlayStyles) => (
                <svg
                  {...getStyles('overlay')}
                  role="presentation"
                  width="100%"
                  height="100%"
                  style={overlayStyles}
                  data-with-overlay-interaction={withOverlayInteraction || undefined}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    if (closeOnOverlayClick) {
                      close();
                    }
                  }}
                >
                  <defs>
                    <mask id={maskId}>
                      <rect x="0" y="0" width="100%" height="100%" fill="white" />
                      {targetRect && (
                        <rect
                          x={targetRect.left - resolvedSpotlightPadding}
                          y={targetRect.top - resolvedSpotlightPadding}
                          width={targetRect.width + resolvedSpotlightPadding * 2}
                          height={targetRect.height + resolvedSpotlightPadding * 2}
                          rx={resolvedSpotlightRadius}
                          ry={resolvedSpotlightRadius}
                          fill="black"
                          {...getStyles('spotlight', {
                            style: stepMoving ? { transition: 'all 150ms ease' } : undefined,
                          })}
                        />
                      )}
                    </mask>
                  </defs>
                  <rect
                    x="0"
                    y="0"
                    width="100%"
                    height="100%"
                    style={{ fill: 'var(--tour-overlay-color)' }}
                    mask={`url(#${maskId})`}
                  />
                  {withOverlayInteraction && (
                    <path
                      d={getOverlayHitPath(
                        targetRect,
                        resolvedSpotlightPadding,
                        resolvedSpotlightRadius
                      )}
                      fillRule="evenodd"
                      fill="transparent"
                      style={{ pointerEvents: 'auto' }}
                    />
                  )}
                </svg>
              )}
            </Transition>
          )}

          {active &&
            mode === 'beacon' &&
            beaconOpenStep === null &&
            steps.map((stepData, index) => {
              if (stepData.withBeacon === false) {
                return null;
              }
              return (
                <TourBeaconPositioned
                  key={index}
                  target={stepData.target}
                  onClick={() => {
                    beaconToFocusRef.current = index;
                    openBeaconStep(index);
                  }}
                  ariaLabel={getBeaconLabel(labels.beacon, stepData.title)}
                  withInitialFocus={beaconToFocusRef.current === index}
                  onInitialFocus={() => {
                    beaconToFocusRef.current = null;
                  }}
                  pulseStyles={getStyles('beaconPulse')}
                  {...getStyles('beacon')}
                  opensDialog={opensDialog}
                  stepDescription={getBeaconDescription(stepData.title, attributes?.beacon)}
                />
              );
            })}

          <Transition
            mounted={showTooltip}
            duration={transitionProps?.duration ?? 200}
            transition={transitionProps?.transition ?? 'pop'}
            onExited={clearExitedTarget}
            timingFunction={transitionProps?.timingFunction}
          >
            {({
              transitionProperty,
              transitionDuration,
              transitionTimingFunction,
              ...transitionStyles
            }) => (
              <FocusTrap active={focusTrapActive} innerRef={tooltipMergedRef}>
                <Box
                  {...getStyles('tooltip')}
                  data-mantine-tour-tooltip={id}
                  role="dialog"
                  tabIndex={-1}
                  aria-labelledby={titleMounted ? titleId : undefined}
                  aria-label={
                    titleMounted
                      ? undefined
                      : labels.stepCounter(displayStepIndex + 1, steps.length)
                  }
                  aria-describedby={bodyMounted ? bodyId : undefined}
                  data-centered={isCentered || undefined}
                  style={{
                    ...getStyles('tooltip').style,
                    ...(isCentered ? {} : floatingStyles),
                    ...transitionStyles,
                    width: isCentered ? maxWidth : constrainedWidth,
                    transition: [
                      ...(transitionProperty
                        ? transitionProperty
                            .split(',')
                            .map(
                              (prop: string) =>
                                `${prop.trim()} ${transitionDuration} ${transitionTimingFunction || 'ease'}`
                            )
                        : []),
                      ...(stepMoving
                        ? ['top', 'left', 'translate'].map(
                            (prop) =>
                              `${prop} ${stepTransitionDuration}ms cubic-bezier(0.16, 1, 0.3, 1)`
                          )
                        : []),
                    ].join(', '),
                  }}
                >
                  {focusTrapActive && <FocusTrap.InitialFocus />}
                  {withCloseButton && <TourCloseButton />}
                  {displayStep?.title && <TourTitle>{displayStep.title}</TourTitle>}
                  {displayStep?.children && <TourBody>{displayStep.children}</TourBody>}
                  <TourProgressContext value={showTooltip}>
                    <TourNavigation />
                  </TourProgressContext>
                </Box>
              </FocusTrap>
            )}
          </Transition>
        </Box>
      </OptionalPortal>
    </TourProvider>
  );
});

Tour.classes = classes;
Tour.displayName = '@mantine/core/Tour';
Tour.Root = TourRoot;
Tour.Step = TourStep;
Tour.Overlay = TourOverlay;
Tour.Tooltip = TourTooltip;
Tour.Title = TourTitle;
Tour.Body = TourBody;
Tour.CloseButton = TourCloseButton;
Tour.Navigation = TourNavigation;
Tour.Beacon = TourBeacon;

export namespace Tour {
  export type Props = TourProps;
  export type StylesNames = TourStylesNames;
  export type CssVariables = TourCssVariables;
  export type Factory = TourFactory;

  export namespace Root {
    export type Props = TourRootProps;
  }

  export namespace Step {
    export type Props = TourStepProps;
  }

  export namespace Overlay {
    export type Props = TourOverlayProps;
  }

  export namespace Tooltip {
    export type Props = TourTooltipProps;
  }

  export namespace Title {
    export type Props = TourTitleProps;
  }

  export namespace Body {
    export type Props = TourBodyProps;
  }

  export namespace CloseButton {
    export type Props = TourCloseButtonProps;
  }

  export namespace Navigation {
    export type Props = TourNavigationProps;
  }

  export namespace Beacon {
    export type Props = TourBeaconProps;
  }
}
